import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

/**
 * Locale negotiation: a visitor without a language in the URL is sent to the
 * one in their cookie, else the best match for Accept-Language, else English.
 */
const localize = createMiddleware(routing);

/**
 * Rate-limited API calls carry the visitor's address, so the API can limit each
 * visitor instead of the whole site. Only on Vercel, which sets x-real-ip
 * itself; elsewhere a visitor could forge it. The secret proves who sent it.
 */
function toApi(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete('x-web-client-ip');
  headers.delete('x-web-secret');
  const secret = process.env.REVALIDATE_SECRET;
  const ip = request.headers.get('x-real-ip');
  if (process.env.VERCEL && secret && ip) {
    headers.set('x-web-client-ip', ip);
    headers.set('x-web-secret', secret);
  }
  return NextResponse.next({ request: { headers } });
}

export default function proxy(request: NextRequest) {
  return request.nextUrl.pathname.startsWith('/api/') ? toApi(request) : localize(request);
}

export const config = {
  matcher: [
    // Everything except the admin dashboard, the API proxy, Next internals and files.
    '/((?!admin|api|_next|_vercel|media|.*\\..*).*)',
    // Only small form posts: a proxy buffers the body, which would break uploads.
    '/api/auth/:path*',
    '/api/enquiries',
    '/api/newsletter',
  ],
};
