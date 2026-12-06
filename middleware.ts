import { NextRequest, NextResponse } from 'next/server';

const PREFIXED_LOCALES = new Set([
  'en',
  'hi',
  'ru',
  'fr',
  'de',
  'it',
  'pt',
  'bn',
  'ja',
  'ko',
  'ms',
  'pl',
  'id',
  'ar',
  'bg',
  'tr',
  'sv',
]);

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // 1. 301 redirect www -> non-www
  if (host.startsWith('www.')) {
    const cleanHost = host.slice(4);
    const url = new URL(`https://${cleanHost}${pathname}${search}`);
    return NextResponse.redirect(url, 301);
  }

  // 2. Skip static files, API routes, Next internals, and metadata endpoints
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt' ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname === '/llms.txt' ||
    pathname === '/llms-full.txt' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // 3. Trailing-slash normalization (301 redirect everywhere except root "/")
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const trimmed = pathname.slice(0, -1);
    const url = request.nextUrl.clone();
    url.pathname = trimmed;
    return NextResponse.redirect(url, 301);
  }

  // 4. Legacy /pt-br -> /pt 301 redirect
  if (pathname === '/pt-br' || pathname.startsWith('/pt-br/')) {
    const target = pathname === '/pt-br' ? '/pt' : `/pt${pathname.slice(6)}`;
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url, 301);
  }

  // 5. Prevent duplicate "/es" or "/es/..." URLs via 301 redirect to root-relative Spanish URLs
  if ((pathname === '/es' || pathname.startsWith('/es/')) && !pathname.endsWith('/opengraph-image')) {
    const target = pathname === '/es' ? '/' : pathname.slice(3);
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url, 301);
  }

  // 6. Explicit non-default locale prefixes pass straight through
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  if (firstSegment && PREFIXED_LOCALES.has(firstSegment)) {
    return NextResponse.next();
  }

  // 7. Rewrite default Spanish paths ("/", "/temporizador", etc.) internally to /es...
  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? '/es' : `/es${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
