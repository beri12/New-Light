'use client';

import { Check, Link2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations('common');
  const tb = useTranslations('blog');
  const [copied, setCopied] = useState(false);
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const networks = [
    { name: 'X', href: `https://x.com/intent/post?url=${encoded}&text=${text}` },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}` },
    { name: 'WhatsApp', href: `https://wa.me/?text=${text}%20${encoded}` },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="me-1 text-sm font-semibold text-ink">{t('share')}</span>
      {networks.map((network) => (
        <a
          key={network.name}
          href={network.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={tb('shareOn', { network: network.name })}
          className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm hover:border-ink"
        >
          {network.name}
        </a>
      ))}
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard?.writeText(url);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        }}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm hover:border-ink"
      >
        {copied ? <Check className="size-4 text-forest" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? t('copied') : t('copyLink')}</span>
      </button>
    </div>
  );
}
