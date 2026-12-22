'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/** A thin gold bar at the top of the window showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-[0%] bg-gold rtl:origin-[100%]"
      style={{ scaleX }}
    />
  );
}
