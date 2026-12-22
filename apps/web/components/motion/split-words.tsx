'use client';

import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A heading that reveals word by word, each word rising out of a mask.
 * Splitting on spaces works for every site language, including Ethiopic and
 * Arabic, which keep their joined letters inside each word.
 */
export function SplitWords({
  text,
  as = 'h2',
  className,
  delay = 0,
  stagger = 0.07,
  immediate = false,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
  stagger?: number;
  /** Animate on mount rather than on scroll, for above-the-fold headings. */
  immediate?: boolean;
}) {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(/\s+/).filter(Boolean);
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } };

  return (
    <Tag className={className} initial={reduced ? false : 'hidden'} {...trigger} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '110%', rotate: 4 },
              show: { y: '0%', rotate: 0, transition: { duration: 1.1, ease: EASE, delay: delay + index * stagger } },
            }}
          >
            {word}
          </motion.span>
          {index < words.length - 1 ? '\u00a0' : null}
        </span>
      ))}
    </Tag>
  );
}
