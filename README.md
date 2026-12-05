# Lecsebo Kft. – Company Website

Production website for **Lecsebo Kft.** (Kisbér, Hungary), built on the provided editorial architectural frontend template.

## Tech Stack

- **Frontend:** React 19 + Vite 6 + TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Contact Form Email:** Resend (`api/contact.ts` on Vercel, `functions/api/contact.ts` on Cloudflare Pages)
- **Hosting & Serverless API:** Vercel (Vite + Vercel Functions) & Cloudflare Pages + Pages Functions

## Project Structure

```text
├── api/
│   └── contact.ts           # Vercel Serverless Function (POST /api/contact)
├── functions/
│   ├── api/contact.ts       # Cloudflare Pages Function (POST /api/contact)
│   └── tsconfig.json        # Strict Worker types (@cloudflare/workers-types)
├── public/
│   ├── _headers             # Security & asset cache headers for Cloudflare Pages
│   ├── favicon.svg
│   └── robots.txt
├── shared/
│   ├── contact.ts           # Shared form types & client/server validation
│   └── contact-handler.ts   # Resend email delivery & branded HTML templates
├── src/
│   ├── components/          # Modular sections (Navbar, Hero, Intro, Services, Statement, Process, Contact, Footer, LegalModal)
│   ├── config/company.ts    # Centralized company details, services, process steps & photo URLs
│   ├── App.tsx
│   ├── index.css            # Tailwind v4 @theme palette & typography
│   └── main.tsx
├── .dev.vars.example        # Template for local Resend secrets (`.env.local` or `.dev.vars`)
├── vercel.json              # Vercel build, output, and security/cache header configuration
├── vite.config.ts           # Vite config + local /api/contact dev mirror
└── wrangler.toml            # Cloudflare Pages configuration
```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` (for Vercel / Vite) or `.dev.vars` (for Wrangler / Vite) file from `.dev.vars.example` and add your Resend API key:
   ```bash
   cp .dev.vars.example .env.local
   ```

3. Start the Vite dev server (includes a local `/api/contact` middleware reading `.env.local` and `.dev.vars`):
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
2. In the **Vercel Dashboard → Add New… → Project**, import the GitHub repository.
   - `vercel.json` automatically configures **Framework Preset** (`vite`), **Build Command** (`npm run build`), **Output Directory** (`dist`), security/cache headers, and the serverless function at `api/contact.ts` (`POST /api/contact`).
3. Under **Project Settings → Environment Variables**, add:
   - `RESEND_API_KEY` *(Secret)* — your Resend API key from [resend.com/api-keys](https://resend.com/api-keys)
   - `CONTACT_TO_EMAIL` *(optional)* — defaults to `lecsebokft@gmail.com`
   - `CONTACT_FROM_EMAIL` *(optional)* — defaults to `Lecsebo Kft. Weboldal <onboarding@resend.dev>`. Once your custom domain is verified in Resend, set e.g. `Lecsebo Kft. <ajanlat@lecsebo.hu>`.
   - `SEND_AUTO_REPLY` *(optional)* — set to `"true"` after verifying your custom domain in Resend to also email a Hungarian confirmation receipt to the visitor.

### Option B: Direct CLI deployment via Vercel CLI
```bash
vercel login
vercel link
vercel env add RESEND_API_KEY production
npm run vercel:deploy
```

Or deploy a temporary live preview without an account:
```bash
vercel deploy --temporary
```

## Deploying to Cloudflare Pages

### Option A: Git-connected deployment (recommended)
1. Push this repository to GitHub or GitLab.
2. In the **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Under **Settings → Environment variables**, add:
   - `RESEND_API_KEY` *(Secret)* — your Resend API key from [resend.com/api-keys](https://resend.com/api-keys)
   - `CONTACT_TO_EMAIL` *(optional)* — defaults to `lecsebokft@gmail.com`
   - `CONTACT_FROM_EMAIL` *(optional)* — defaults to `Lecsebo Kft. Weboldal <onboarding@resend.dev>`. Once your custom domain is verified in Resend, set e.g. `Lecsebo Kft. <ajanlat@lecsebo.hu>`.
   - `SEND_AUTO_REPLY` *(optional)* — set to `"true"` after verifying your custom domain in Resend to also email a Hungarian confirmation receipt to the visitor.

### Option B: Direct CLI deployment via Wrangler
```bash
npx wrangler login
npx wrangler pages project create lecsebo-kft --production-branch=main
npx wrangler pages secret put RESEND_API_KEY --project-name=lecsebo-kft
npm run cf:deploy
```

## Before Going Live

1. **Company details (`src/config/company.ts`)**: Verify `email`, `address`, and optionally fill in `phone`, `taxNumber`, `registrationNumber`, and `registryCourt` (they automatically appear in the Contact section & Impresszum modal once populated).
2. **Project photography (`src/config/company.ts`)**: Place Lecsebo Kft.'s own photos in `public/images/` and update `COMPANY.media.heroImage` and `COMPANY.media.statementImage`.
3. **Custom domain in Resend**: Verify your domain in Resend (SPF/DKIM DNS records in Cloudflare DNS) so inquiries send from your own domain rather than `onboarding@resend.dev`.
4. **Open Graph URL**: Add `<meta property="og:url" content="https://yourdomain.hu/" />` and a custom `og:image` in `index.html` once the final domain is live.
