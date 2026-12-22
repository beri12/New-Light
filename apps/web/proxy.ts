import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/**
 * Locale negotiation: a visitor without a language in the URL is sent to the
 * one in their cookie, else the best match for Accept-Language, else English.
 */
export default createMiddleware(routing);

export const config = {
  // Everything except the admin dashboard, the API proxy, Next internals and files.
  matcher: ['/((?!admin|api|_next|_vercel|media|.*\\..*).*)'],
};
