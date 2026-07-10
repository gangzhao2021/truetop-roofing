# TrueTop Roofing website

Bilingual marketing site for TrueTop Roofing. The frontend is a Vite + React application deployed to Vercel. Contact requests are processed by a Vercel Function and delivered through Resend.

## Features

- Chinese homepage at `/` and independently indexable English page at `/en/`
- Responsive service, project gallery and contact sections
- Accessible contact form with image attachments
- Honeypot, same-origin checks, input validation, image signature validation and best-effort rate limiting
- Optional Cloudflare Turnstile verification
- Local-business structured data, Open Graph metadata, sitemap and robots file

## Local development

Requires Node.js 22.13 or newer and pnpm 11.7.

```bash
pnpm install
pnpm dev
```

Run all quality checks:

```bash
pnpm check
```

## Environment variables

Copy `.env.example` to `.env.local` for local Vercel development. Production values belong in Vercel project settings, not in Git.

- `RESEND_API_KEY`: Resend API key
- `CONTACT_TO_EMAIL`: inbox that receives requests
- `CONTACT_FROM_EMAIL`: verified sender identity
- `CONTACT_ALLOWED_ORIGINS`: comma-separated extra origins allowed to call the API
- `VITE_TURNSTILE_SITE_KEY`: optional public Cloudflare Turnstile site key
- `TURNSTILE_SECRET_KEY`: optional matching Turnstile secret

Both Turnstile variables must be configured together. Without them, the form still uses the built-in honeypot, validation, origin check and per-instance rate limiter.

## Deployment

Vercel builds the `dist` directory and automatically exposes `api/contact.js` as `/api/contact`. Static assets are cached with immutable fingerprints; HTML receives security headers from `vercel.json`.

Canonical site URL: <https://truetop-roofing.vercel.app>
