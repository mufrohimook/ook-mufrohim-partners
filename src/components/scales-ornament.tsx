"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

export function ScalesOrnament() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const translateY = useTransform(scrollY, [0, 700], [0, 72]);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <motion.div className="hero-ornament" aria-hidden="true" style={reduced || !desktop ? undefined : { y: translateY }}>
      <svg viewBox="0 0 380 420" fill="none" role="presentation">
        <path pathLength="1" d="M190 60v236M95 102h190M112 112 58 210m54-98 54 98M270 112l-54 98m54-98 54 98M42 210c8 28 72 28 80 0m84 0c8 28 72 28 80 0M190 296l-48 48h96l-48-48ZM142 344h96" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="190" cy="48" r="12" fill="currentColor" />
      </svg>
    </motion.div>
  );
}
