import assert from 'node:assert/strict';
import test from 'node:test';
import handler, { buildHtml, escapeHtml, normalizeAttachments, validateContact } from './contact.js';

const ONE_PIXEL_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

test('escapeHtml neutralizes user-provided markup', () => {
  assert.equal(escapeHtml('<script>"x" & y</script>'), '&lt;script&gt;&quot;x&quot; &amp; y&lt;/script&gt;');
});

test('validateContact trims and validates contact fields', () => {
  assert.deepEqual(
    validateContact({ name: ' Ryan ', phone: ' +1 (647) 868-5188 ', email: 'RYAN@example.com ', message: ' Roof leak ' }),
    { name: 'Ryan', phone: '+1 (647) 868-5188', email: 'ryan@example.com', message: 'Roof leak' },
  );
  assert.throws(() => validateContact({ name: 'Ryan', phone: 'abc', message: 'Leak' }), /Invalid phone/);
  assert.throws(() => validateContact({ name: 'Ryan', phone: '6478685188', email: 'not-an-email', message: 'Leak' }), /Invalid email/);
});

test('normalizeAttachments accepts real images and rejects forged content', () => {
  const attachments = normalizeAttachments([{ filename: 'roof.png', contentType: 'image/png', content: ONE_PIXEL_PNG }]);
  assert.equal(attachments.length, 1);
  assert.equal(attachments[0].content_type, 'image/png');
  assert.throws(() => normalizeAttachments([{ filename: 'fake.png', contentType: 'image/png', content: Buffer.from('not an image').toString('base64') }]), /Invalid image/);
});

test('normalizeAttachments enforces the attachment count', () => {
  const image = { filename: 'roof.png', contentType: 'image/png', content: ONE_PIXEL_PNG };
  assert.throws(() => normalizeAttachments(Array.from({ length: 6 }, () => image)), /Invalid attachments/);
});

test('buildHtml escapes all contact content', () => {
  const html = buildHtml({ name: '<b>Ryan</b>', phone: '647-868-5188', email: 'r@example.com', message: '<img src=x>', attachments: [] });
  assert.ok(html.includes('&lt;b&gt;Ryan&lt;/b&gt;'));
  assert.ok(html.includes('&lt;img src=x&gt;'));
  assert.ok(!html.includes('<img src=x>'));
});

test('handler sends a validated Resend request without exposing its id', async () => {
  const originalFetch = globalThis.fetch;
  const originalEnv = {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
    CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
  };
  let sentPayload;

  process.env.RESEND_API_KEY = 'test-key';
  process.env.CONTACT_FROM_EMAIL = 'TrueTop Roofing <test@example.com>';
  process.env.CONTACT_TO_EMAIL = 'owner@example.com';
  globalThis.fetch = async (_url, options) => {
    sentPayload = JSON.parse(options.body);
    return new Response(JSON.stringify({ id: 'email-id' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const response = {
    statusCode: 0,
    headers: new Map(),
    setHeader(name, value) { this.headers.set(name, value); },
    end(value) { this.body = JSON.parse(value); },
  };

  try {
    await handler(
      {
        method: 'POST',
        headers: { host: 'localhost:5173' },
        socket: { remoteAddress: '127.0.0.20' },
        body: { name: 'Ryan', phone: '647-868-5188', email: 'ryan@example.com', message: 'Roof leak', attachments: [] },
      },
      response,
    );

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body, { success: true });
    assert.equal(sentPayload.to[0], 'owner@example.com');
    assert.equal(sentPayload.reply_to, 'ryan@example.com');
  } finally {
    globalThis.fetch = originalFetch;
    for (const [name, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});
