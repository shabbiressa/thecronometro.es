# SEO & AEO Launch Checklist — thecronometro.es

## 1. Domain & Canonical Hygiene
- [ ] Confirm `https://thecronometro.es` resolves with valid TLS certificate.
- [ ] Confirm `http://` and `https://www.thecronometro.es` return HTTP **301** to `https://thecronometro.es`.
- [ ] Confirm `/es`, `/es/*`, and legacy `/pt-br` return HTTP **301** to `/` (`/*`) and `/pt` respectively.
- [ ] Confirm trailing slashes (`/temporizador/`, `/pt/`, `/en/`) return HTTP **301** to non-trailing-slash canonicals.
- [ ] Confirm unknown URLs (e.g., `/pagina-inexistente`, `/en/temporizador`) return HTTP **404**.

## 2. Google Search Console
1. Add Domain Property `thecronometro.es` in Google Search Console via DNS TXT record.
2. Submit sitemap: `https://thecronometro.es/sitemap.xml` (all 198 URLs across 18 locales).
3. Inspect and request indexing for primary Spanish pages first:
   - `https://thecronometro.es/`
   - `https://thecronometro.es/temporizador`
   - `https://thecronometro.es/cronometro-pomodoro`
   - `https://thecronometro.es/cronometro-estudio`
   - `https://thecronometro.es/cronometro-grande`
   - `https://thecronometro.es/cronometro-digital`
   - `https://thecronometro.es/cuenta-regresiva`
4. Verify International Targeting / `hreflang` coverage across all 18 languages (`es`, `en`, `hi`, `ru`, `fr`, `de`, `it`, `pt`, `bn`, `ja`, `ko`, `ms`, `pl`, `id`, `ar`, `bg`, `tr`, `sv`) and `x-default`.

## 3. Bing Webmaster Tools & IndexNow
1. Import property from Google Search Console or verify via DNS in Bing Webmaster Tools.
2. Submit `https://thecronometro.es/sitemap.xml`.
3. Confirm IndexNow / Bingbot crawl access (`robots.txt` explicitly allows `Bingbot`).

## 4. Structured Data & Rich Snippets Validation
- [ ] Run Google Rich Results Test on `/`, `/temporizador`, `/cronometro-pomodoro`, `/pt`, `/en`, and `/ar` (RTL).
- [ ] Validate JSON-LD (`Organization`, `WebSite`, `WebApplication`, `HowTo`, `FAQPage`, `BreadcrumbList`) at https://validator.schema.org/.
- [ ] Confirm visible FAQ `<details>` questions/answers match `FAQPage` JSON-LD 1:1.

## 5. AI Answer Engine Readiness (AEO)
- [ ] Verify `/robots.txt` allows `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, and `Applebot-Extended`.
- [ ] Verify `https://thecronometro.es/llms.txt` and `https://thecronometro.es/llms-full.txt` return HTTP `200` with `text/plain; charset=utf-8`.
- [ ] Verify direct 40–60 word answer blocks appear immediately below the tool on every tool page in SSR HTML (`curl -s https://thecronometro.es/ | grep -i "cronómetro online"`).

## 6. Core Web Vitals & PWA Audit
- [ ] Run Lighthouse (Mobile & Desktop) targeting **95+** across Performance, Accessibility, Best Practices, and SEO.
- [ ] Confirm LCP < 1.8s, INP < 150ms, CLS = 0, and first-load JS < 100 KB gzipped.
- [ ] Verify `manifest.webmanifest` and offline Service Worker (`/sw.js`) installability on Chrome Android, Desktop, and iOS Safari.
