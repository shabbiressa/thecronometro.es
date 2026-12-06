'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import { ThemeToggle } from './ThemeToggle';

export interface NavItemLink {
  id: string;
  label: string;
  href: string;
  isCurrent: boolean;
}

export interface LocaleLinkItem {
  code: Locale;
  href: string;
  hreflang: string;
  htmlLang: string;
  label: string;
  shortLabel: string;
  active: boolean;
}

interface HeaderNavControlsProps {
  currentLocale: Locale;
  brand: string;
  homeHref: string;
  languageLabel: string;
  menuLabel: string;
  closeLabel: string;
  allToolsLabel: string;
  aboutSectionLabel: string;
  themeToLight: string;
  themeToDark: string;
  toolLinks: NavItemLink[];
  infoLinks: NavItemLink[];
  localeLinks: LocaleLinkItem[];
}

export function HeaderNavControls({
  currentLocale,
  brand,
  homeHref,
  languageLabel,
  menuLabel,
  closeLabel,
  allToolsLabel,
  aboutSectionLabel,
  themeToLight,
  themeToDark,
  toolLinks,
  infoLinks,
  localeLinks,
}: HeaderNavControlsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langContainerRef = useRef<HTMLDivElement | null>(null);
  const currentMeta = LOCALE_META[currentLocale];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setLangOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        langContainerRef.current &&
        !langContainerRef.current.contains(e.target as Node)
      ) {
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  return (
    <>
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Language Switcher Dropdown (real <a> tags stay in DOM for crawlers) */}
        <div ref={langContainerRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setLangOpen((prev) => !prev);
              setDrawerOpen(false);
            }}
            aria-expanded={langOpen}
            aria-haspopup="true"
            aria-label={`${languageLabel}: ${currentMeta.label}`}
            className="inline-flex min-h-[42px] sm:min-h-[44px] items-center gap-1 sm:gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 sm:px-2.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Globe className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>{currentMeta.shortLabel}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-500 transition-transform ${
                langOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <nav
            aria-label={languageLabel}
            aria-hidden={!langOpen}
            className={`fixed inset-x-3 top-16 z-50 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-[#0f1623] md:absolute md:inset-x-auto md:end-0 md:top-full md:mt-2 md:w-[324px] ${
              langOpen ? 'block' : 'hidden'
            }`}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {languageLabel} · {currentMeta.label}
              </span>
              <button
                type="button"
                onClick={() => setLangOpen(false)}
                aria-label={closeLabel}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="grid max-h-[65vh] grid-cols-4 min-[360px]:grid-cols-6 gap-1.5 overflow-y-auto">
              {localeLinks.map((item) => (
                <li key={item.code}>
                  <a
                    href={item.href}
                    hrefLang={item.hreflang}
                    lang={item.htmlLang}
                    title={item.label}
                    aria-label={`${item.label} (${item.shortLabel})`}
                    aria-current={item.active ? 'true' : undefined}
                    onClick={() => setLangOpen(false)}
                    className={`flex min-h-[44px] items-center justify-center rounded-lg border px-2 py-2 font-mono text-xs font-semibold tracking-wide transition-colors ${
                      item.active
                        ? 'border-sky-500/70 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                        : 'border-slate-200/80 text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {item.shortLabel}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Theme Switcher */}
        <ThemeToggle toLightLabel={themeToLight} toDarkLabel={themeToDark} />

        {/* Mobile Hamburger Drawer Button */}
        <button
          type="button"
          onClick={() => {
            setDrawerOpen((prev) => !prev);
            setLangOpen(false);
          }}
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={drawerOpen ? closeLabel : menuLabel}
          className="inline-flex md:hidden min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          {drawerOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Full-Height Slide-Over Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={menuLabel}
        className={`fixed inset-0 z-50 md:hidden ${drawerOpen ? 'block' : 'hidden'}`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          aria-hidden="true"
        />

        {/* Drawer Panel */}
        <div className="relative ms-auto flex h-full w-full max-w-sm flex-col overflow-y-auto border-s border-slate-200 bg-white pb-24 shadow-2xl dark:border-slate-800 dark:bg-[#090d16]">
          <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
            <a
              href={homeHref}
              onClick={() => setDrawerOpen(false)}
              className="text-base font-bold tracking-tight text-slate-950 dark:text-white"
            >
              {brand}
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label={closeLabel}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-6 p-4">
            {/* All 7 Tool Links */}
            <nav aria-label={allToolsLabel}>
              <p className="mb-2 px-1 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                {allToolsLabel}
              </p>
              <ul className="space-y-1.5">
                {toolLinks.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={item.isCurrent ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex min-h-[48px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        item.isCurrent
                          ? 'bg-sky-500/15 font-semibold text-sky-700 dark:text-sky-300'
                          : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.isCurrent && (
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* All 18 Languages (compact responsive short-code grid) */}
            <nav aria-label={languageLabel} className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  {languageLabel}
                </p>
                <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
                  {currentMeta.label}
                </span>
              </div>
              <ul className="grid grid-cols-4 min-[360px]:grid-cols-6 gap-1.5">
                {localeLinks.map((item) => (
                  <li key={item.code}>
                    <a
                      href={item.href}
                      hrefLang={item.hreflang}
                      lang={item.htmlLang}
                      title={item.label}
                      aria-label={`${item.label} (${item.shortLabel})`}
                      aria-current={item.active ? 'true' : undefined}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex min-h-[44px] items-center justify-center rounded-xl border px-2 py-2 font-mono text-xs font-semibold tracking-wide transition-colors ${
                        item.active
                          ? 'border-sky-500/70 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {item.shortLabel}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Info & Legal Links */}
            <nav aria-label={aboutSectionLabel} className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <p className="mb-2 px-1 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                {aboutSectionLabel}
              </p>
              <ul className="grid grid-cols-2 gap-1.5">
                {infoLinks.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={item.isCurrent ? 'page' : undefined}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex min-h-[44px] items-center rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                        item.isCurrent
                          ? 'bg-sky-500/15 font-semibold text-sky-700 dark:text-sky-300'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
