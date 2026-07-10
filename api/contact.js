const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;
const MAX_BODY_BYTES = 5 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RESEND_TIMEOUT_MS = 8_000;
const TURNSTILE_TIMEOUT_MS = 4_000;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[\d+().\-\s]{7,40}$/;
const rateLimitStore = new Map();

export function json(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function requestSize(value) {
  return Buffer.byteLength(typeof value === 'string' ? value : JSON.stringify(value || {}));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    if (requestSize(req.body) > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large');
      error.statusCode = 413;
      throw error;
    }
    return req.body;
  }

  if (typeof req.body === 'string') {
    if (requestSize(req.body) > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large');
      error.statusCode = 413;
      throw error;
    }
    return req.body ? JSON.parse(req.body) : {};
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buffer.length;
      if (totalBytes > MAX_BODY_BYTES) {
        const error = new Error('Request body is too large');
        error.statusCode = 413;
        reject(error);
        req.destroy();
        return;
      }
      chunks.push(buffer);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function isImageBuffer(buffer, contentType) {
  if (contentType === 'image/jpeg') {
    return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (contentType === 'image/png') {
    return buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (contentType === 'image/webp') {
    return buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  }
  if (contentType === 'image/heic' || contentType === 'image/heif') {
    const brand = buffer.toString('ascii', 4, 12);
    return buffer.length > 12 && brand.startsWith('ftyp') && /(heic|heix|hevc|hevx|mif1|msf1)/.test(buffer.toString('ascii', 8, 16));
  }
  return false;
}

export function cleanAttachment(attachment) {
  if (!attachment || typeof attachment !== 'object') return null;

  const content = String(attachment.content || '').replace(/\s/g, '');
  const contentType = String(attachment.contentType || '').toLowerCase().slice(0, 100);
  if (!content || !ALLOWED_IMAGE_TYPES.has(contentType) || !/^[A-Za-z0-9+/]+={0,2}$/.test(content)) return null;

  const buffer = Buffer.from(content, 'base64');
  if (!buffer.length || !isImageBuffer(buffer, contentType)) return null;

  const filename = String(attachment.filename || 'roof-image')
    .replace(/[\r\n]/g, '')
    .replace(/[^\w.\- ()]/g, '_')
    .slice(0, 120);

  return { filename, content, content_type: contentType, size: buffer.length };
}

export function normalizeAttachments(input) {
  if (input == null) return [];
  if (!Array.isArray(input) || input.length > MAX_ATTACHMENTS) {
    const error = new Error('Invalid attachments');
    error.statusCode = 400;
    throw error;
  }

  const attachments = input.map(cleanAttachment);
  if (attachments.some((attachment) => !attachment)) {
    const error = new Error('Invalid image attachment');
    error.statusCode = 400;
    throw error;
  }

  const totalSize = attachments.reduce((sum, attachment) => sum + attachment.size, 0);
  if (totalSize > MAX_ATTACHMENT_BYTES) {
    const error = new Error('Attachments are too large');
    error.statusCode = 413;
    throw error;
  }

  return attachments.map(({ filename, content, content_type }) => ({ filename, content, content_type }));
}

function cleanText(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength);
}

export function validateContact(body) {
  const name = cleanText(body.name, 80);
  const phone = cleanText(body.phone, 40);
  const email = cleanText(body.email, 254).toLowerCase();
  const message = cleanText(body.message, 4000);

  if (!name || !phone || !message) {
    const error = new Error('Name, phone, and message are required');
    error.statusCode = 400;
    throw error;
  }
  if (!PHONE_PATTERN.test(phone)) {
    const error = new Error('Invalid phone number');
    error.statusCode = 400;
    throw error;
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    const error = new Error('Invalid email address');
    error.statusCode = 400;
    throw error;
  }

  return { name, phone, email, message };
}

export function buildHtml({ name, phone, email, message, attachments }) {
  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeEmail = escapeHtml(email || 'Not provided');
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const attachmentNames = attachments.map((attachment) => `<li>${escapeHtml(attachment.filename)}</li>`).join('');

  return `
    <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
      <h2 style="color: #0284c7; margin-bottom: 16px;">New TrueTop Roofing inquiry</h2>
      <p><strong>Name:</strong> ${safeName}</p>
      <p><strong>Phone:</strong> ${safePhone}</p>
      <p><strong>Email:</strong> ${safeEmail}</p>
      <p><strong>Submitted:</strong> ${new Date().toLocaleString('en-CA', { timeZone: 'America/Toronto' })}</p>
      <div style="margin-top: 20px;">
        <strong>Message:</strong>
        <div style="background: #f9fafb; border-left: 4px solid #0284c7; padding: 14px; margin-top: 8px;">${safeMessage}</div>
      </div>
      ${attachments.length ? `<p><strong>Attached images:</strong></p><ul>${attachmentNames}</ul>` : ''}
    </div>
  `;
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  return String(Array.isArray(forwarded) ? forwarded[0] : forwarded || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

function takeRateLimit(ip) {
  const now = Date.now();
  for (const [key, value] of rateLimitStore) {
    if (value.resetAt <= now) rateLimitStore.delete(key);
  }

  const current = rateLimitStore.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }
  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
  }
  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

function hasAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const forwardedHost = req.headers['x-forwarded-host'];
    const requestHost = String(Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost || req.headers.host || '').split(',')[0].trim();
    const configuredOrigins = String(process.env.CONTACT_ALLOWED_ORIGINS || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    return originUrl.host === requestHost || configuredOrigins.includes(originUrl.origin);
  } catch {
    return false;
  }
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TURNSTILE_TIMEOUT_MS);
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    return response.ok && result.success === true;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    json(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (!hasAllowedOrigin(req)) {
    json(res, 403, { error: 'Origin not allowed' });
    return;
  }

  const ip = getClientIp(req);
  const rateLimit = takeRateLimit(ip);
  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', String(rateLimit.retryAfter));
    json(res, 429, { error: 'Too many requests' });
    return;
  }

  try {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    const to = process.env.CONTACT_TO_EMAIL;
    if (!apiKey || !from || !to) {
      json(res, 500, { error: 'Email service is not configured' });
      return;
    }

    const body = await readJsonBody(req);
    if (String(body.website || '').trim()) {
      json(res, 200, { success: true });
      return;
    }

    if (!(await verifyTurnstile(String(body.turnstileToken || ''), ip))) {
      json(res, 400, { error: 'Human verification failed' });
      return;
    }

    const { name, phone, email, message } = validateContact(body);
    const attachments = normalizeAttachments(body.attachments);
    const safeSubjectName = name.replace(/[\r\n]/g, ' ').slice(0, 80);
    const payload = {
      from,
      to: [to],
      subject: `New TrueTop Roofing inquiry - ${safeSubjectName}`,
      html: buildHtml({ name, phone, email, message, attachments }),
      text: ['New TrueTop Roofing inquiry', `Name: ${name}`, `Phone: ${phone}`, `Email: ${email || 'Not provided'}`, '', message].join('\n'),
      attachments,
      ...(email ? { reply_to: email } : {}),
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);
    let response;
    try {
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Resend email failed', { status: response.status, requestId: result.id || null });
      json(res, 502, { error: 'Failed to send email' });
      return;
    }

    json(res, 200, { success: true });
  } catch (error) {
    console.error('Contact form error', { name: error.name, message: error.message });
    const statusCode = Number(error.statusCode) || 500;
    json(res, statusCode, {
      error: statusCode === 413 ? 'Uploaded images are too large' : statusCode === 400 ? error.message : 'Failed to process contact form',
    });
  }
}
