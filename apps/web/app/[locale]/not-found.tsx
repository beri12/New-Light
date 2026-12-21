import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <section className="grain relative flex min-h-[80vh] items-center overflow-hidden bg-ink text-ivory">
      <div className="container-page pt-28 text-center">
        <p className="font-[family-name:var(--font-fraunces),Georgia,serif] text-[clamp(6rem,20vw,14rem)] leading-none text-gold/90">404</p>
        <h1 className="display-md mt-4">{t('title')}</h1>
        <p className="mx-auto mt-4 max-w-md text-ivory/75">{t('body')}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-gold">
            {t('cta')}
          </Link>
          <Link href="/destinations" className="btn btn-ghost-light">
            {t('browse')}
            <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
