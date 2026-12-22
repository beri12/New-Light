import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { adminFonts } from '@/lib/fonts';
import '../globals.css';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · New Light Tour and Travel admin' },
  robots: { index: false, follow: false },
  icons: { icon: '/icon.svg' },
};

/** The staff dashboard has its own root layout: English UI, no public chrome. */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={adminFonts.className} style={adminFonts.style}>
      <body className="min-h-screen bg-[#f4f1ea] font-[family-name:var(--font-body)] text-ink antialiased">{children}</body>
    </html>
  );
}
