'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

/**
 * A soft follower ring for mouse users on desktop. It grows over links and
 * buttons, and over anything marked data-cursor="view" it shows a label.
 * Never rendered on touch screens or for reduced motion.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<'idle' | 'link' | 'view'>('idle');
  const [label, setLabel] = useState('');
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);

    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target as HTMLElement | null;
      const view = target?.closest<HTMLElement>('[data-cursor="view"]');
      if (view) {
        setMode('view');
        setLabel(view.dataset.cursorLabel ?? '');
      } else if (target?.closest('a, button, [role="button"], select, label')) {
        setMode('link');
      } else {
        setMode('idle');
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  if (!enabled) return null;

  const size = mode === 'view' ? 92 : mode === 'link' ? 46 : 14;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] flex items-center justify-center rounded-full border-ivory mix-blend-difference"
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      animate={{
        width: size,
        height: size,
        backgroundColor: mode === 'idle' ? 'rgba(247,244,236,1)' : mode === 'view' ? 'rgba(247,244,236,1)' : 'rgba(247,244,236,0)',
        borderWidth: mode === 'link' ? 1.5 : 0,
      }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
    >
      {mode === 'view' ? (
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink">{label}</span>
      ) : null}
    </motion.div>
  );
}
