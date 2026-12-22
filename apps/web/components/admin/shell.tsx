'use client';

import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  Images,
  Languages,
  LayoutDashboard,
  LogOut,
  Map,
  MessageSquareQuote,
  Route,
  ScrollText,
  Settings,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { adminApi } from '@/lib/admin-api';
import { clearTokens, getAccessToken } from '@/lib/session';
import { cx, Loading } from './ui';

interface Me {
  email: string;
  profile: { firstName: string } | null;
  roles: Array<{ key: string }>;
}

const STAFF = ['SUPER_ADMIN', 'ADMIN', 'BOOKING_MANAGER', 'CONTENT_MANAGER'];

const NAV: Array<{ href: string; label: string; icon: typeof Map; roles?: string[] }> = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/enquiries', label: 'Enquiries', icon: ClipboardList, roles: ['ADMIN', 'BOOKING_MANAGER'] },
  { href: '/admin/customers', label: 'Customers', icon: Users, roles: ['ADMIN', 'BOOKING_MANAGER'] },
  { href: '/admin/destinations', label: 'Destinations', icon: Map, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/tours', label: 'Tours & itineraries', icon: Route, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/posts', label: 'Blog', icon: BookOpen, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/gallery', label: 'Gallery', icon: Images, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/faqs', label: 'FAQ', icon: HelpCircle, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/media', label: 'Media library', icon: ImageIcon, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/translations', label: 'Translations', icon: Languages, roles: ['ADMIN', 'CONTENT_MANAGER'] },
  { href: '/admin/settings', label: 'Settings', icon: Settings, roles: ['ADMIN'] },
  { href: '/admin/audit', label: 'Audit log', icon: ScrollText, roles: ['ADMIN'] },
];

const RoleContext = createContext<string[]>([]);
export const useRoles = () => useContext(RoleContext);
export const can = (roles: string[], allowed: string[]) => roles.includes('SUPER_ADMIN') || roles.some((role) => allowed.includes(role));

/** Signed-in staff only. Everything here talks to the API with the user's token; the API enforces roles. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    adminApi
      .get<Me>('/auth/me')
      .then((user) => {
        if (!user.roles.some((role) => STAFF.includes(role.key))) setDenied(true);
        setMe(user);
      })
      .catch(() => undefined);
  }, [pathname, router]);

  if (!me) return <div className="p-10"><Loading /></div>;
  if (denied) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <h1 className="font-display text-2xl">No dashboard access</h1>
        <p className="mt-3 text-sm text-muted">This account is not a staff account. Ask an administrator to grant a role.</p>
        <button type="button" className="mt-6 text-sm text-forest underline" onClick={() => { clearTokens(); router.replace('/admin/login'); }}>
          Sign in with another account
        </button>
      </div>
    );
  }

  const roles = me.roles.map((role) => role.key);
  const items = NAV.filter((item) => !item.roles || can(roles, item.roles));

  return (
    <RoleContext.Provider value={roles}>
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink text-ivory lg:flex">
          <Link href="/admin" className="flex items-center gap-3 px-6 py-6">
            <svg viewBox="0 0 64 64" className="size-8" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#174d35" /><path d="M12 44 L26 24 L34 34 L40 27 L52 44 Z" fill="#d7a84b" /></svg>
            <span className="font-display text-lg">New Light admin</span>
          </Link>
          <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3">
            {items.map((item) => {
              const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cx('mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors', active ? 'bg-white/12 text-white' : 'text-ivory/70 hover:bg-white/6 hover:text-white')}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-white/10 p-4 text-sm">
            <a href="/en" target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-2 text-ivory/70 hover:text-white">
              <ExternalLink className="size-4" aria-hidden="true" /> View site
            </a>
            <p className="truncate text-ivory/60" title={me.email}>{me.email}</p>
            <button type="button" onClick={() => { void adminApi.post('/auth/logout', {}).catch(() => undefined); clearTokens(); router.replace('/admin/login'); }} className="mt-2 flex items-center gap-2 text-ivory/80 hover:text-white">
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </button>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center gap-2 overflow-x-auto border-b border-line bg-white/90 px-4 py-2 backdrop-blur lg:hidden">
            {items.map((item) => (
              <Link key={item.href} href={item.href} className={cx('shrink-0 rounded-lg px-3 py-1.5 text-sm', pathname === item.href ? 'bg-forest text-ivory' : 'text-muted')}>
                {item.label}
              </Link>
            ))}
          </header>
          <main id="admin-main" className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</main>
        </div>
      </div>
    </RoleContext.Provider>
  );
}
