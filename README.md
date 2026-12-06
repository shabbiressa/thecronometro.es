# thecronometro.net

Multi-language (18 languages), offline-ready online stopwatch, timer, countdown, Pomodoro, and study timer built with Next.js 15 App Router, TypeScript strict mode, and Tailwind CSS v4.

## Architecture Overview

- **Static Generation (SSG)**: Every localized page across all 18 languages (`es` at root without prefix, plus `en`, `hi`, `ru`, `fr`, `de`, `it`, `pt`, `bn`, `ja`, `ko`, `ms`, `pl`, `id`, `ar` RTL, `bg`, `tr`, `sv` = 198 static pages) is pre-rendered at build time via `generateStaticParams` with `dynamicParams = false`.
- **Mobile-First Navigation**: Includes a slide-over mobile drawer with 48px touch targets for all 7 tools, info pages, and a 2-column 18-language selector, plus a sticky thumb-zone bottom bar for the active clock.
- **Precision Engine**: Uses `performance.now()` + `requestAnimationFrame` for drift-free centisecond timing, survives tab backgrounding and page reloads via `localStorage`, and synthesizes alarms locally using the Web Audio API.
- **PWA & Offline**: Includes `app/manifest.ts`, `public/sw.js`, PNG/SVG icons, and an in-app install button (`PWAInstallButton`) with iOS Safari instructions.
- **Technical SEO & AEO**: Dynamic `generateMetadata` with canonical URLs and reciprocal `hreflang` across all 18 locales + `x-default`, dynamic per-page/per-locale `opengraph-image.tsx`, `app/sitemap.ts` with `xhtml:link`, `app/robots.ts` welcoming search & AI crawlers, `/llms.txt`, `/llms-full.txt`, and server-rendered JSON-LD (`Organization`, `WebSite`, `WebApplication`, `HowTo`, `FAQPage`, `BreadcrumbList`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Verification

```bash
npm run lint
npm run build
npm run start
```

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel (`Framework Preset: Next.js`).
3. Add the primary domain `thecronometro.net` and `www.thecronometro.net` in Vercel Project Settings → Domains (Vercel and `vercel.json` + `middleware.ts` enforce 301 `www` → `thecronometro.net` redirect).
4. Verify `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest`, and `/sw.js` after deployment.

## Manual Action Items Before Launch

1. **Brand Logo**: Replace the generated vector/PNG icons in `public/icon.svg`, `public/pwa-*.png`, and `public/apple-touch-icon.png` with final brand artwork if desired.
2. **Domain & DNS**: Point `thecronometro.net` and `www.thecronometro.net` to Vercel and verify HTTPS SSL provisioning.
3. **Analytics (Optional)**: If adding privacy-friendly analytics (e.g. Plausible or GA4), load via `next/script` with `strategy="lazyOnload"` in `app/[locale]/layout.tsx` and update the Privacy Policy if tracking cookies are introduced.
4. **Social Profiles**: Add verified social URLs to `sameAs` in `lib/schema/builders.ts` (`buildOrganizationSchema`).
5. **Contact Email**: Ensure `hola@thecronometro.net` inbox/forwarding is active.
