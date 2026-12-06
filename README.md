# Lecsebo Kft. – Company Website

Production website for **Lecsebo Kft.** (`2870 Kisbér, Deák Ferenc utca 40.`), live at **[https://lecsebo-kft.vercel.app](https://lecsebo-kft.vercel.app)**.

## Tech Stack

- **Frontend:** React 19 + Vite 6 + TypeScript (vendor-split build chunks for React, Framer Motion, and Lucide icons)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Contact Form Email:** Resend (`api/contact.ts` on Vercel, `functions/api/contact.ts` on Cloudflare Pages, with 16 KB body limit, header sanitization, honeypot spam protection, and HTML + plain-text email templates)
- **Hosting & Serverless API:** Vercel (primary production host) with full Cloudflare Pages + Pages Functions compatibility

## Project Structure

```text
├── api/
│   └── contact.ts             # Vercel Serverless Function (POST /api/contact)
├── functions/
│   ├── api/contact.ts         # Cloudflare Pages Function (POST /api/contact)
│   └── tsconfig.json          # Strict Worker types (@cloudflare/workers-types)
├── public/
│   ├── _headers               # Security & asset cache headers for Cloudflare Pages
│   ├── favicon.svg            # Brand mark SVG icon
│   ├── robots.txt             # Crawler directives & sitemap reference
│   ├── site.webmanifest       # Web app manifest (name, theme, icon)
│   └── sitemap.xml            # XML sitemap for search engines
├── shared/
│   ├── contact.ts             # Shared form types & client/server validation
│   └── contact-handler.ts     # Body-limit reader, Resend delivery & HTML/text templates
├── src/
│   ├── components/            # Navbar, Hero, Intro, Services, PriceCalculator, Statement, Process, Contact, Footer, LegalModal
│   ├── config/
│   │   ├── company.ts         # Company details, siteUrl, services, process steps & photo URLs
│   │   └── pricing.ts         # m² price calculator base Ft/m² ranges & labor-only multiplier
│   ├── App.tsx
│   ├── index.css              # Tailwind v4 @theme palette & typography
│   └── main.tsx
├── index.html                 # Canonical, Open Graph, Twitter Card & Schema.org JSON-LD
├── .dev.vars.example          # Template for local Resend secrets (`.env.local` or `.dev.vars`)
├── vercel.json                # Vercel build, security/HSTS headers, cache headers & safe SPA rewrite
├── vite.config.ts             # Vite config, vendor manualChunks & local /api/contact dev mirror
└── wrangler.toml              # Cloudflare Pages configuration
```

---

## Production Launch Checklist (For Lecsebo Kft.)

Use this checklist before sharing the site publicly with clients or connecting a custom `.hu` domain:

### 1. Enter Real Ft/m² Prices (`src/config/pricing.ts`)
The interactive **Árkalkulátor** (`#kalkulator`) uses a single **1× standard** price base (no finish tiers) modulated only by **Anyaggal együtt (1.0×)** vs. **Csak munkadíj**. All sample figures live in one file:
- Open [`src/config/pricing.ts`](src/config/pricing.ts).
- Update `minUnitPrice` and `maxUnitPrice` (Ft/m², material + labor) for each of the 6 entries in `PRICING_SERVICES` (`hazepites`, `felujitas`, `mellekepulet`, `kerites`, `terkovezes`, `szigeteles`).
- Adjust `LABOR_ONLY_MULTIPLIER` (currently `0.55` = 55% of full price for labor-only quotes) to match real workshop pricing.
- Optionally refine `defaultArea`, `minArea`, `maxArea`, `step`, and the 4 `presets` per service.

### 2. Add Verified Company Info & Real Project Photos (`src/config/company.ts`)
- Open [`src/config/company.ts`](src/config/company.ts) and confirm `email` (`lecsebokft@gmail.com`) and `address` (`2870 Kisbér, Deák Ferenc utca 40.`).
- Fill in optional fields once ready: `phone`, `taxNumber`, `registrationNumber`, and `registryCourt`. Empty fields stay hidden; populated fields automatically appear in the Contact section and the Impresszum modal.
- Replace stock architectural photos with Lecsebo Kft.'s real completed work:
  1. Place optimized JPG/WebP photos in `public/images/` (e.g., `hero.jpg`, `statement.jpg`, and a `1200×630` `og-cover.jpg`).
  2. Update `COMPANY.media.heroImage` and `COMPANY.media.statementImage` in `src/config/company.ts`.
  3. Update `og:image`, `twitter:image`, and the JSON-LD `"image"` URL in `index.html` to point to `https://<your-domain>/images/og-cover.jpg`.

### 3. Activate Live Contact Form Emails (Vercel + Resend)
Until `RESEND_API_KEY` is configured, `/api/contact` safely returns HTTP `503` and shows a direct `mailto:lecsebokft@gmail.com` fallback button.
1. Create a free account at [resend.com](https://resend.com) and generate an API key under **API Keys**.
2. In **Vercel Dashboard → Project Settings → Environment Variables**, add:
   - `RESEND_API_KEY` *(Secret, Production + Preview)* — your `re_...` key.
   - `CONTACT_TO_EMAIL` *(optional)* — defaults to `lecsebokft@gmail.com`.
   - `CONTACT_FROM_EMAIL` *(optional)* — defaults to `Lecsebo Kft. Weboldal <onboarding@resend.dev>`.
   - `SEND_AUTO_REPLY` *(optional)* — leave `"false"` while using `onboarding@resend.dev`; set to `"true"` **only after** verifying your own domain in Resend so visitors also receive an automatic Hungarian confirmation email.
3. Trigger a fresh Vercel deployment so the environment variables take effect, then send one real test inquiry from `#kapcsolat` and confirm it arrives in `lecsebokft@gmail.com`.

> **Important Resend note:** With the default `onboarding@resend.dev` sender, Resend only delivers to the email address that owns your Resend account. Once your custom `.hu` domain is verified in Resend (SPF + DKIM DNS records), set `CONTACT_FROM_EMAIL` to e.g. `Lecsebo Kft. <ajanlat@lecsebo.hu>`.

### 4. Connect a Custom `.hu` Domain & Update Canonical URLs
1. Add your domain (e.g. `lecsebo.hu` / `www.lecsebo.hu`) under **Vercel Dashboard → Project Settings → Domains** and configure the DNS records at your registrar.
2. Verify the same domain in **Resend → Domains** (SPF/DKIM records) and update `CONTACT_FROM_EMAIL` in Vercel.
3. Replace `https://lecsebo-kft.vercel.app` with your final `https://...` domain in **all 4 files**:
   - `src/config/company.ts` → `COMPANY.siteUrl`
   - `index.html` → `<link rel="canonical">`, `og:url`, and JSON-LD `"url"`
   - `public/sitemap.xml` → `<loc>`
   - `public/robots.txt` → `Sitemap:`
4. Register the domain in **Google Search Console**, submit `/sitemap.xml`, and verify social link previews (Facebook Sharing Debugger / Messenger) and HSTS/security headers.

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` (for Vercel / Vite) or `.dev.vars` (for Wrangler / Vite) from `.dev.vars.example` and add your Resend API key:
   ```bash
   cp .dev.vars.example .env.local
   ```

3. Start the Vite dev server (includes a local `/api/contact` middleware reading `.env.local` and `.dev.vars` with the same 16 KB body limit and headers as production):
   ```bash
   npm run dev
   ```

4. Optional — test with Vercel CLI or Cloudflare Wrangler locally:
   ```bash
   npm run vercel:dev
   # or
   npm run cf:dev
   ```

## Deploying to Vercel

### Option A: Git-connected deployment (recommended)
1. Push this repository to GitHub.
2. In **Vercel Dashboard → Add New… → Project**, import the GitHub repository.
   - `vercel.json` automatically configures **Framework Preset** (`vite`), **Build Command** (`npm run build`), **Output Directory** (`dist`), security/HSTS/cache headers, a safe SPA rewrite (excluding `/api/*`, `/assets/*`, `/images/*`, and root SEO/manifest files), and the serverless function at `api/contact.ts` (`POST /api/contact`).
3. Add `RESEND_API_KEY` (and optional `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `SEND_AUTO_REPLY`) under **Project Settings → Environment Variables**.

### Option B: Direct CLI deployment via Vercel CLI
```bash
vercel login
vercel link
vercel env add RESEND_API_KEY production
npm run vercel:deploy
```

## Deploying to Cloudflare Pages

Cloudflare Pages compatibility is preserved via `functions/api/contact.ts`, `public/_headers`, and `wrangler.toml`.

### Option A: Git-connected deployment
1. Push this repository to GitHub or GitLab.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Add `RESEND_API_KEY` (and optional `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `SEND_AUTO_REPLY`) under **Settings → Environment variables**.

### Option B: Direct CLI deployment via Wrangler
```bash
npx wrangler login
npx wrangler pages project create lecsebo-kft --production-branch=main
npx wrangler pages secret put RESEND_API_KEY --project-name=lecsebo-kft
npm run cf:deploy
```
