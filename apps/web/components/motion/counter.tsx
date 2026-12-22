'use client';

import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/** Counts up to a number when it scrolls into view. */
export function Counter({ to, locale, prefix = '', suffix = '' }: { to: number; locale: string; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? to : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, to, {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, reduced, to]);

  const formatted = new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).format(value);
  return (
    <span ref={ref} dir="ltr" className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
