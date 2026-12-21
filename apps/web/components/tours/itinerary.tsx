'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

/** Day-by-day timeline whose gold line draws itself as you read down it. */
export function Itinerary({
  days,
  names,
}: {
  days: Array<{ day: number; title: string; description: string; destination: string | null }>;
  names: Record<string, string>;
}) {
  const t = useTranslations('tours');
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative mt-10 space-y-2 ps-14">
      <span aria-hidden="true" className="absolute bottom-3 start-[1.15rem] top-3 w-px bg-line" />
      <motion.span
        aria-hidden="true"
        className="absolute bottom-3 start-[1.15rem] top-3 w-px origin-top bg-gold"
        style={{ scaleY: reduced ? 1 : scaleY }}
      />
      {days.map((day, index) => (
        <motion.li
          key={day.day}
          className="relative pb-8"
          initial={reduced ? false : { opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.03 }}
        >
          <span className="absolute -start-14 top-0 inline-flex size-[2.35rem] items-center justify-center rounded-full border border-gold bg-ivory font-[family-name:var(--font-fraunces),Georgia,serif] text-sm font-semibold text-ink">
            {day.day}
          </span>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-ink">
            {t('day', { day: day.day })}
            {day.destination && names[day.destination] ? <span className="text-muted"> · {names[day.destination]}</span> : null}
          </p>
          <h3 className="mt-1.5 text-xl text-ink">{day.title}</h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted">{day.description}</p>
        </motion.li>
      ))}
    </ol>
  );
}
