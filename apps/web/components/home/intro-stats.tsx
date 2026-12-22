import { getLocale, getTranslations } from 'next-intl/server';
import { Counter } from '../motion/counter';
import { ClipReveal } from '../motion/clip-reveal';
import { Parallax } from '../motion/parallax';
import { Reveal, Stagger, StaggerItem } from '../motion/reveal';
import { SplitWords } from '../motion/split-words';
import { Img } from '../ui/img';
import { numberLocale } from '@/lib/format';

/** Factual figures only: nothing here is a marketing claim about the agency. */
export async function IntroStats({ images }: { images: [string | null, string | null] }) {
  const t = await getTranslations('home');
  const locale = await getLocale();
  const stats = [
    { value: 80, suffix: '+', label: t('statLanguages') },
    { value: 13, suffix: '', label: t('statMonths') },
    { value: 4550, suffix: '', label: t('statPeak') },
    { value: -125, suffix: '', label: t('statDepth') },
  ];

  return (
    <section className="relative overflow-hidden bg-ivory py-28 sm:py-36">
      <div className="container-page grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Reveal y={14}>
            <p className="eyebrow">{t('introEyebrow')}</p>
          </Reveal>
          <SplitWords text={t('introTitle')} className="display-lg mt-6 text-ink" />
          <Reveal delay={0.2}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">{t('introBody')}</p>
          </Reveal>
          <Stagger className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-10">
            {stats.map((stat) => (
              <StaggerItem key={stat.label}>
                <p className="font-[family-name:var(--font-fraunces),Georgia,serif] text-[clamp(2.4rem,4vw,3.4rem)] leading-none text-forest">
                  <Counter to={stat.value} locale={numberLocale(locale)} suffix={stat.suffix} />
                </p>
                <p className="mt-3 max-w-[14rem] text-sm text-muted">{stat.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <div className="relative h-[34rem] sm:h-[40rem]">
          <ClipReveal className="absolute end-0 top-0 h-[78%] w-[78%] overflow-hidden rounded-[var(--radius-card)]">
            <Parallax offset={40} className="h-[115%] -translate-y-[7%]">
              <Img src={images[0]} alt="" className="h-full w-full" sizes="(min-width: 1024px) 40vw, 80vw" />
            </Parallax>
          </ClipReveal>
          <ClipReveal
            delay={0.25}
            direction="side"
            className="absolute bottom-0 start-0 h-[46%] w-[52%] overflow-hidden rounded-[var(--radius-card)] border-8 border-ivory shadow-2xl"
          >
            <Img src={images[1]} alt="" className="h-full w-full" sizes="(min-width: 1024px) 25vw, 50vw" />
          </ClipReveal>
          <div aria-hidden="true" className="absolute -bottom-6 end-10 size-28 rounded-full border border-gold/60" />
        </div>
      </div>
    </section>
  );
}
