"use client";

import { useEffect, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import type { SiteStat } from "@/lib/types";

function AnimatedValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const parsed = value.match(/^(\D*)(\d+)(.*)$/);
  const target = parsed ? Number(parsed[2]) : null;
  const [current, setCurrent] = useState(reduced || !target ? target ?? 0 : 0);

  useEffect(() => {
    if (!visible || !target || reduced) return;
    let frame = 0;
    const start = performance.now();
    const duration = 800;
    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      setCurrent(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, target, reduced]);

  return <span ref={ref}>{parsed ? `${parsed[1]}${current}${parsed[3]}` : value}</span>;
}

export function StatStrip({ stats }: { stats: SiteStat[] }) {
  if (!stats.length) return null;
  return <section className="section section--cream" aria-label="Ringkasan firma"><div className="container stat-grid">{stats.map((stat) => <div key={stat.id} className="stat-card"><strong><AnimatedValue value={stat.value} /></strong><span>{stat.label}</span></div>)}</div></section>;
}
