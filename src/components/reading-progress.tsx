"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 110, damping: 25, restDelta: 0.001 });
  const reduced = useReducedMotion();
  return <motion.div className="reading-progress" style={{ scaleX: reduced ? 0 : scaleX }} aria-hidden="true" />;
}
