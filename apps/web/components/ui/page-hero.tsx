import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Img } from './img';
import { SplitWords } from '../motion/split-words';
import { Reveal } from '../motion/reveal';

/** The dark, image-led banner at the top of every inner page. The header sits transparent over it. */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  imageAlt = '',
  crumbs,
  children,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: string | null;
  imageAlt?: string;
  crumbs: Array<{ href?: string; label: string }>;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className={`grain relative isolate flex items-end overflow-hidden bg-ink text-ivory ${compact ? 'min-h-[52vh]' : 'min-h-[72vh]'}`}>
      {image ? (
        <Img src={image} alt={imageAlt} priority sizes="100vw" className="animate-kenburns absolute inset-0 -z-10" />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 via-ink/35 to-ink/95" />
      <div className="container-page w-full pb-14 pt-40">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ivory/70">
            {crumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                {crumb.href ? (
                  <Link href={crumb.href} className="link-underline hover:text-ivory">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ivory">
                    {crumb.label}
                  </span>
                )}
                {index < crumbs.length - 1 ? <ChevronRight className="rtl-flip size-3.5" aria-hidden="true" /> : null}
              </li>
            ))}
          </ol>
        </nav>
        <Reveal y={16}>
          <p className="eyebrow text-gold">{eyebrow}</p>
        </Reveal>
        <SplitWords as="h1" immediate text={title} className="display-lg mt-5 max-w-4xl" delay={0.15} />
        {intro ? (
          <Reveal delay={0.35} y={20}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/80">{intro}</p>
          </Reveal>
        ) : null}
        {children}
      </div>
    </section>
  );
}
