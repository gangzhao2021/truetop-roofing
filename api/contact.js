const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;
const MAX_BODY_BYTES = 5 * 1024 * 1024;

function json(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }

  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {};
  }

  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', (chunk) => {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
        const error = new Error('Request body is too large');
        error.statusCode = 413;
        reject(error);
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function cleanAttachment(attachment) {
  if (!attachment || typeof attachment !== 'object') {
    return null;
  }

  const content = String(attachment.content || '').replace(/\s/g, '');
  if (!content) {
    return null;
  }

  const filename = String(attachment.filename || 'roof-image.jpg')
    .replace(/[^\w.\- ()]/g, '_')
    .slice(0, 120);

  const contentType = String(attachment.contentType || 'application/octet-stream').slice(0, 100);
  const size = Buffer.byteLength(content, 'base64');

  return {
    filename,
    content,
    content_type: contentType,
    size,
  };
}

function normalizeAttachments(input) {
  if (!Array.isArray(input)) {
    return [];
  }

  const attachments = input.slice(0, MAX_ATTACHMENTS).map(cleanAttachment).filter(Boolean);
  const totalSize = attachments.reduce((sum, attachment) => sum + attachment.size, 0);

  if (totalSize > MAX_ATTACHMENT_BYTES) {
    const error = new Error('Attachments are too large');
    error.statusCode = 413;
    throw error;
  }

  return attachments.map(({ filename, content, content_type }) => ({
    filename,
    content,
    content_type,
  }));
}

function buildHtml({ name, phone, email, message, attachments }) {
  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeEmail = escapeHtml(email || 'Not provided');
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const attachmentNames = attachments.map((attachment) => `<li>${escapeHtml(attachment.filename)}</li>`).join('');

  return `
    <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
      <h2 style="color: #0284c7; margin-bottom: 16px;">New TrueTop Roofing inquiry</h2>
      <p><strong>Name:</strong> ${safeName}</p>
      <p><strong>Phone:</strong> <a href="tel:${safePhone}">${safePhone}</a></p>
      <p><strong>Email:</strong> ${safeEmail}</p>
      <p><strong>Submitted:</strong> ${new Date().toLocaleString('en-CA', { timeZone: 'America/Toronto' })}</p>
      <div style="margin-top: 20px;">
        <strong>Message:</strong>
        <div style="background: #f9fafb; border-left: 4px solid #0284c7; padding: 14px; margin-top: 8px;">
          ${safeMessage}
        </div>
      </div>
      ${attachments.length ? `<p><strong>Attached images:</strong></p><ul>${attachmentNames}</ul>` : ''}
    </div>
  `;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    json(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      json(res, 500, { error: 'Email service is not configured' });
      return;
    }

    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();
    const attachments = normalizeAttachments(body.attachments);

    if (!name || !phone || !message) {
      json(res, 400, { error: 'Name, phone, and message are required' });
      return;
    }

    const payload = {
      from: process.env.CONTACT_FROM_EMAIL || 'TrueTop Roofing <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO_EMAIL || 'gangzhao2021@gmail.com'],
      subject: `New TrueTop Roofing inquiry - ${name}`,
      html: buildHtml({ name, phone, email, message, attachments }),
      text: [
        'New TrueTop Roofing inquiry',
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Email: ${email || 'Not provided'}`,
        '',
        message,
      ].join('\n'),
      attachments,
    };

    if (email) {
      payload.reply_to = email;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Resend email failed', response.status, result);
      json(res, 502, { error: 'Failed to send email' });
      return;
    }

    json(res, 200, { success: true, id: result.id });
  } catch (error) {
    console.error('Contact form error', error);
    json(res, error.statusCode || 500, {
      error: error.statusCode === 413 ? 'Uploaded images are too large' : 'Failed to process contact form',
    });
  }
}
