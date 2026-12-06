import { LOCALES, LOCALE_META } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getLocalizedPath } from '@/lib/i18n/routes';

export default function NotFoundPage() {
  const esDict = getDictionary('es');
  const enDict = getDictionary('en');
  const ptDict = getDictionary('pt');

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <p className="font-mono text-sm font-semibold text-sky-600 tabular-nums dark:text-sky-400">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
        {esDict.site.notFoundTitle}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {esDict.site.notFoundDescription}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <a
          href={getLocalizedPath('home', 'es')}
          className="inline-flex min-h-[48px] items-center rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950"
        >
          {esDict.site.notFoundBackHome}
        </a>
        <a
          href={getLocalizedPath('home', 'en')}
          className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {enDict.site.notFoundBackHome}
        </a>
        <a
          href={getLocalizedPath('home', 'pt')}
          className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {ptDict.site.notFoundBackHome}
        </a>
      </div>

      <nav aria-label="Languages" className="mt-10 max-w-lg">
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {LOCALES.map((loc) => (
            <li key={loc}>
              <a
                href={getLocalizedPath('home', loc)}
                hrefLang={LOCALE_META[loc].hreflang}
                lang={LOCALE_META[loc].htmlLang}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-sky-500 hover:text-sky-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-400"
              >
                {LOCALE_META[loc].label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
