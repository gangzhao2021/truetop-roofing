import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-fc884719/health", (c) => {
  return c.json({ status: "ok" });
});

// Contact form submission endpoint
app.post("/make-server-fc884719/contact", async (c) => {
  try {
    const formData = await c.req.formData();
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    // Validate required fields
    if (!name || !phone || !message) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Generate unique ID for this submission
    const timestamp = Date.now();
    const id = `contact_${timestamp}`;

    // Handle image uploads
    const imageUrls: string[] = [];
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const bucketName = 'make-fc884719-contact-images';

    // Create bucket if it doesn't exist
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, { public: false });
      console.log(`Created bucket: ${bucketName}`);
    }

    // Upload images
    for (let i = 0; i < 5; i++) {
      const image = formData.get(`image${i}`) as File;
      if (image) {
        const fileExt = image.name.split('.').pop();
        const fileName = `${id}_${i}.${fileExt}`;
        const filePath = `${id}/${fileName}`;

        const arrayBuffer = await image.arrayBuffer();
        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(filePath, arrayBuffer, {
            contentType: image.type,
          });

        if (uploadError) {
          console.error(`Error uploading image ${i}:`, uploadError);
        } else {
          // Generate signed URL valid for 7 days
          const { data: signedUrlData } = await supabase.storage
            .from(bucketName)
            .createSignedUrl(filePath, 604800);

          if (signedUrlData?.signedUrl) {
            imageUrls.push(signedUrlData.signedUrl);
            console.log(`Uploaded image ${i}: ${fileName}`);
          }
        }
      }
    }

    // Store in database
    const contactData = {
      id,
      name,
      phone,
      email: email || '',
      message,
      imageUrls,
      submittedAt: new Date().toISOString(),
    };

    await kv.set(id, contactData);
    console.log(`Contact form submitted: ${id}`, contactData);

    // Send email notification using Resend API
    const resendApiKey = Deno.env.get('RESEND_API_KEY') || 're_4uK14bDc_CVPRXjUGBLNijJFPHQqrBRsA';

    if (resendApiKey) {
      try {
        console.log('Attempting to send email via Resend...');
        const emailPayload = {
            from: 'onboarding@resend.dev',
            to: 'gangzhao2021@gmail.com',
            subject: `🏠 新客户咨询 - ${name}`,
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="utf-8">
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                  .header { background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; }
                  .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                  .info-row { margin: 15px 0; padding: 15px; background: white; border-radius: 8px; border-left: 4px solid #0ea5e9; }
                  .label { font-weight: bold; color: #0ea5e9; display: block; margin-bottom: 5px; }
                  .value { color: #1f2937; }
                  .message-box { background: white; padding: 20px; border-radius: 8px; margin-top: 15px; border: 1px solid #e5e7eb; }
                  .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1 style="margin: 0; font-size: 24px;">🏠 新的客户咨询</h1>
                    <p style="margin: 10px 0 0 0; opacity: 0.9;">TrueTop Roofing 官网表单</p>
                  </div>
                  <div class="content">
                    <div class="info-row">
                      <span class="label">👤 客户姓名</span>
                      <span class="value">${name}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">📱 联系电话</span>
                      <span class="value"><a href="tel:${phone}" style="color: #0ea5e9; text-decoration: none;">${phone}</a></span>
                    </div>
                    ${email ? `<div class="info-row">
                      <span class="label">📧 电子邮箱</span>
                      <span class="value"><a href="mailto:${email}" style="color: #0ea5e9; text-decoration: none;">${email}</a></span>
                    </div>` : ''}
                    <div class="info-row">
                      <span class="label">🕐 提交时间</span>
                      <span class="value">${new Date().toLocaleString('zh-CN', { timeZone: 'America/Toronto' })}</span>
                    </div>
                    <div class="message-box">
                      <span class="label">💬 客户留言</span>
                      <p style="margin: 10px 0 0 0; white-space: pre-wrap;">${message}</p>
                    </div>
                    ${imageUrls.length > 0 ? `
                    <div class="info-row">
                      <span class="label">📷 客户上传的图片 (${imageUrls.length}张)</span>
                      <div style="margin-top: 10px;">
                        ${imageUrls.map((url, idx) => `
                          <div style="margin-bottom: 10px;">
                            <a href="${url}" style="color: #0ea5e9; text-decoration: none;" target="_blank">
                              📎 查看图片 ${idx + 1}
                            </a>
                          </div>
                        `).join('')}
                      </div>
                    </div>
                    ` : ''}
                    <div class="footer">
                      <p>此邮件由 TrueTop Roofing 官网自动发送</p>
                    </div>
                  </div>
                </div>
              </body>
              </html>
            `,
        };

        console.log('Email payload:', JSON.stringify(emailPayload, null, 2));

        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailPayload),
        });

        const responseText = await emailResponse.text();
        console.log('Resend API response status:', emailResponse.status);
        console.log('Resend API response:', responseText);

        if (!emailResponse.ok) {
          console.error('Failed to send email notification. Status:', emailResponse.status, 'Response:', responseText);
        } else {
          console.log('Email notification sent successfully!');
        }
      } catch (emailError) {
        console.error('Error sending email:', emailError);
      }
    } else {
      console.log('RESEND_API_KEY not configured, email notification skipped');
    }

    return c.json({
      success: true,
      message: 'Contact form submitted successfully',
      id
    });

  } catch (error) {
    console.error('Error processing contact form:', error);
    return c.json({
      error: 'Failed to process contact form',
      details: error.message
    }, 500);
  }
});

Deno.serve(app.fetch);