# Vercel Deployment & Production Guide

This document outlines the deployment configuration, environment variables, security headers, and production readiness checks for the **Personal Portfolio** project on [Vercel](https://vercel.com).

---

## 1. Project Specifications

| Property | Value |
|---|---|
| **Framework Preset** | Next.js (App Router) |
| **Next.js Version** | `16.4.6` (Turbopack enabled) |
| **React Version** | `19.0.0` |
| **Build Command** | `next build` (`npm run build`) |
| **Typecheck Command** | `tsc --noEmit` (`npm run check`) |
| **Output Directory** | `.next` (Standard default) |
| **Package Manager** | `npm` (with `package-lock.json`) |
| **Node.js Runtime** | `20.x` or `22.x` (Recommended) |

---

## 2. Environment Variables

Configure the following environment variables in the **Vercel Project Dashboard** under **Settings → Environment Variables**:

| Variable Name | Required | Default / Placeholder | Description |
|---|:---:|---|---|
| `RESEND_API_KEY` | **Yes** (for contact form) | `re_123456789...` | API key from [Resend](https://resend.com) used to forward contact form inquiries. |
| `CONTACT_EMAIL` | Optional | `kartiknilekani568@gmail.com` | Target inbox where visitor inquiries are delivered. |
| `FROM_EMAIL` | Optional | `Portfolio Contact <onboarding@resend.dev>` | Verified sender address or default Resend sandbox address. |
| `NEXT_PUBLIC_SITE_URL` | Optional | `https://kartiknilekani.dev` | Canonical domain used for OpenGraph cards, Twitter preview cards, and sitemaps. |

> **Security Note:**  
> - `.env` and `.env.local` are strictly excluded from version control via `.gitignore`.
> - Never prefix secret keys like `RESEND_API_KEY` with `NEXT_PUBLIC_`.
> - If `RESEND_API_KEY` is omitted, `/api/contact` safely returns an informative HTTP 503 rather than throwing an unhandled runtime error.

---

## 3. Deployment Steps on Vercel

### Step 1: Import Repository
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New... → Project**.
3. Select your Git provider (GitHub / GitLab / Bitbucket) and import `Personal-Portfolio`.

### Step 2: Configure Project Settings
- **Framework Preset**: Vercel automatically detects `Next.js`.
- **Root Directory**: `./` (Default root directory).
- **Build Command**: `next build` (Default).
- **Output Directory**: `.next` (Default).
- **Install Command**: `npm install` (Default).

### Step 3: Add Environment Variables
Add `RESEND_API_KEY`, `CONTACT_EMAIL`, and `FROM_EMAIL` under **Environment Variables**.

### Step 4: Deploy
Click **Deploy**. The build will run `next build`, compile pages, generate static prerenders, and launch the edge/serverless function handlers.

---

## 4. Routing & Endpoints Architecture

| Route | Type | Description |
|---|:---:|---|
| `/` | `○ Static` | Main interactive portfolio homepage, prerendered at build time. |
| `/_not-found` | `○ Static` | Custom branded 404 page returning HTTP 404 on invalid paths. |
| `/icon.svg` | `○ Static` | Vector application icon. |
| `/api/contact` | `ƒ Dynamic` | Rate-limited serverless function for contact submissions with honeypot bot filtering and RFC 5322 validation. |
| `/sitemap.xml` | `Static Asset` | Search engine sitemap (`public/sitemap.xml`). |
| `/robots.txt` | `Static Asset` | Web crawler permissions and sitemap pointer (`public/robots.txt`). |

---

## 5. Security & HTTP Response Headers

The following production headers are enforced on all routes via `next.config.ts`:

- **Strict-Transport-Security**: `max-age=63072000; includeSubDomains; preload` (Forces modern HTTPS).
- **X-Frame-Options**: `SAMEORIGIN` (Clickjacking prevention).
- **X-Content-Type-Options**: `nosniff` (MIME sniffing prevention).
- **Referrer-Policy**: `origin-when-cross-origin`.
- **Permissions-Policy**: Restricts camera, microphone, geolocation, and browsing-topics.
- **X-DNS-Prefetch-Control**: `on`.
- **Powered-By Header**: Removed (`poweredByHeader: false` in `next.config.ts`) to avoid framework fingerprinting.

---

## 6. Pre-Flight Verification Checklist

- [x] Zero TypeScript compilation errors (`npm run check`).
- [x] Clean Next.js production build (`npm run build`).
- [x] Production server starts without errors (`next start`).
- [x] No hardcoded localhost or local absolute paths (`C:\...`) in production code.
- [x] No secrets committed in version control.
- [x] All static image assets, certificates, and video files load from valid `/` root-relative paths.
- [x] SSR safe: All browser APIs (`window`, `document`, `localStorage`) guarded inside `useEffect` or client handlers.
- [x] Responsive layout validated across mobile, tablet, laptop, desktop, and ultrawide viewports.
