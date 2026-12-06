import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { getLocalizedPath, type PageId } from '@/lib/i18n/routes';
import type { Dictionary } from '@/lib/i18n/types';

interface SiteFooterProps {
  locale: Locale;
  pageId: PageId;
  dict: Dictionary;
}

export function SiteFooter({ locale, pageId, dict }: SiteFooterProps) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50/70 pb-24 md:pb-12 dark:border-slate-800/80 dark:bg-slate-950/60">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <a
              href={getLocalizedPath('home', locale)}
              className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
            >
              {dict.site.brand}
            </a>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {dict.site.tagline}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              {dict.site.footerNote}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-200">
              {dict.site.relatedToolsTitle}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {dict.footerToolLinks.map((toolId) => (
                <li key={toolId}>
                  <a
                    href={getLocalizedPath(toolId, locale)}
                    className="inline-block py-0.5 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
                  >
                    {dict.tools[toolId].breadcrumbLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-200">
              {dict.info.about.navLabel}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {dict.footerInfoLinks.map((infoId) => (
                <li key={infoId}>
                  <a
                    href={getLocalizedPath(infoId, locale)}
                    className="inline-block py-0.5 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100"
                  >
                    {dict.info[infoId].breadcrumbLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-200">
              {dict.site.languageLabel}
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-400 sm:grid-cols-3">
              {LOCALES.map((loc) => (
                <li key={loc}>
                  <a
                    href={getLocalizedPath(pageId, loc)}
                    hrefLang={LOCALE_META[loc].hreflang}
                    lang={LOCALE_META[loc].htmlLang}
                    className={`inline-block py-0.5 transition-colors hover:text-slate-950 hover:underline dark:hover:text-slate-100 ${
                      loc === locale ? 'font-semibold text-sky-600 dark:text-sky-400' : ''
                    }`}
                  >
                    {LOCALE_META[loc].label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>{dict.site.footerCopyright}</p>
        </div>
      </div>
    </footer>
  );
}
