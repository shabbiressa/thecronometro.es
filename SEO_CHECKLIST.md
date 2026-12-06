# SEO & AEO Launch Checklist — thecronometro.net

## 1. Domain & Canonical Hygiene
- [ ] Confirm `https://thecronometro.net` resolves with valid TLS certificate.
- [ ] Confirm `http://` and `https://www.thecronometro.net` return HTTP **301** to `https://thecronometro.net`.
- [ ] Confirm `/es`, `/es/*`, and legacy `/pt-br` return HTTP **301** to `/` (`/*`) and `/pt` respectively.
- [ ] Confirm trailing slashes (`/temporizador/`, `/pt/`, `/en/`) return HTTP **301** to non-trailing-slash canonicals.
- [ ] Confirm unknown URLs (e.g., `/pagina-inexistente`, `/en/temporizador`) return HTTP **404**.

## 2. Google Search Console
1. Add Domain Property `thecronometro.net` in Google Search Console via DNS TXT record.
2. Submit sitemap: `https://thecronometro.net/sitemap.xml` (all 198 URLs across 18 locales).
3. Inspect and request indexing for primary Spanish pages first:
   - `https://thecronometro.net/`
   - `https://thecronometro.net/temporizador`
   - `https://thecronometro.net/cronometro-pomodoro`
   - `https://thecronometro.net/cronometro-estudio`
   - `https://thecronometro.net/cronometro-grande`
   - `https://thecronometro.net/cronometro-digital`
   - `https://thecronometro.net/cuenta-regresiva`
4. Verify International Targeting / `hreflang` coverage across all 18 languages (`es`, `en`, `hi`, `ru`, `fr`, `de`, `it`, `pt`, `bn`, `ja`, `ko`, `ms`, `pl`, `id`, `ar`, `bg`, `tr`, `sv`) and `x-default`.

## 3. Bing Webmaster Tools & IndexNow
1. Import property from Google Search Console or verify via DNS in Bing Webmaster Tools.
2. Submit `https://thecronometro.net/sitemap.xml`.
3. Confirm IndexNow / Bingbot crawl access (`robots.txt` explicitly allows `Bingbot`).

## 4. Structured Data & Rich Snippets Validation
- [ ] Run Google Rich Results Test on `/`, `/temporizador`, `/cronometro-pomodoro`, `/pt`, `/en`, and `/ar` (RTL).
- [ ] Validate JSON-LD (`Organization`, `WebSite`, `WebApplication`, `HowTo`, `FAQPage`, `BreadcrumbList`) at https://validator.schema.org/.
- [ ] Confirm visible FAQ `<details>` questions/answers match `FAQPage` JSON-LD 1:1.

## 5. AI Answer Engine Readiness (AEO)
- [ ] Verify `/robots.txt` allows `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, and `Applebot-Extended`.
- [ ] Verify `https://thecronometro.net/llms.txt` and `https://thecronometro.net/llms-full.txt` return HTTP `200` with `text/plain; charset=utf-8`.
- [ ] Verify direct 40–60 word answer blocks appear immediately below the tool on every tool page in SSR HTML (`curl -s https://thecronometro.net/ | grep -i "cronómetro online"`).

## 6. Core Web Vitals & PWA Audit
- [ ] Run Lighthouse (Mobile & Desktop) targeting **95+** across Performance, Accessibility, Best Practices, and SEO.
- [ ] Confirm LCP < 1.8s, INP < 150ms, CLS = 0, and first-load JS < 100 KB gzipped.
- [ ] Verify `manifest.webmanifest` and offline Service Worker (`/sw.js`) installability on Chrome Android, Desktop, and iOS Safari.
