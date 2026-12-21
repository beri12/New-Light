import { Languages } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

/** Shown when the requested language is missing for some of a page's content. */
export async function FallbackNotice({ show }: { show: boolean }) {
  if (!show) return null;
  const t = await getTranslations('common');
  return (
    <div role="note" className="container-page mt-6">
      <p className="flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-3 text-sm text-gold-ink">
        <Languages className="size-4 shrink-0" aria-hidden="true" />
        {t('fallbackNotice')}
      </p>
    </div>
  );
}
