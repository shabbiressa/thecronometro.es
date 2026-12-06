import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { getLocalizedPath, TOOL_PAGE_IDS, type PageId } from '@/lib/i18n/routes';
import type { Dictionary } from '@/lib/i18n/types';
import { HeaderNavControls } from './MobileNavMenu';

interface SiteHeaderProps {
  locale: Locale;
  pageId: PageId;
  dict: Dictionary;
}

export function SiteHeader({ locale, pageId, dict }: SiteHeaderProps) {
  const homeHref = getLocalizedPath('home', locale);

  const toolLinks = TOOL_PAGE_IDS.map((toolId) => ({
    id: toolId,
    label: dict.tools[toolId].breadcrumbLabel,
    href: getLocalizedPath(toolId, locale),
    isCurrent: toolId === pageId,
  }));

  const infoLinks = dict.footerInfoLinks.map((infoId) => ({
    id: infoId,
    label: dict.info[infoId].breadcrumbLabel,
    href: getLocalizedPath(infoId, locale),
    isCurrent: infoId === pageId,
  }));

  const localeLinks = LOCALES.map((targetLocale) => ({
    code: targetLocale,
    href: getLocalizedPath(pageId, targetLocale),
    hreflang: LOCALE_META[targetLocale].hreflang,
    htmlLang: LOCALE_META[targetLocale].htmlLang,
    label: LOCALE_META[targetLocale].label,
    shortLabel: LOCALE_META[targetLocale].shortLabel,
    active: targetLocale === locale,
  }));

  return (
    <header className="border-b border-slate-200/80 bg-white/90 dark:border-slate-800/80 dark:bg-[#090d16]/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href={homeHref}
          className="min-w-0 truncate text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-slate-50 sm:text-lg"
        >
          {dict.site.brand}
        </a>

        {/* Zone 2: 5 concise single-line nav links on desktop */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {dict.navLinks.map((item) => {
            const href = getLocalizedPath(item.pageId, locale);
            const isCurrent = item.pageId === pageId;
            return (
              <a
                key={item.pageId}
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                  isCurrent
                    ? 'text-sky-600 underline decoration-sky-500 decoration-2 underline-offset-8 dark:text-sky-400'
                    : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 18-language dropdown, Theme toggle, and Mobile Drawer button */}
        <HeaderNavControls
          currentLocale={locale}
          brand={dict.site.brand}
          homeHref={homeHref}
          languageLabel={dict.site.languageLabel}
          menuLabel={dict.site.menuLabel}
          closeLabel={dict.site.close}
          allToolsLabel={dict.site.allToolsLabel}
          aboutSectionLabel={dict.info.about.navLabel}
          themeToLight={dict.site.themeToLight}
          themeToDark={dict.site.themeToDark}
          toolLinks={toolLinks}
          infoLinks={infoLinks}
          localeLinks={localeLinks}
        />
      </div>
    </header>
  );
}
