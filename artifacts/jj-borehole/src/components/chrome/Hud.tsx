"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Cantor8-style viewport micro-labels + hairline scroll traces.
 * All decorative, aria-hidden, pointer-transparent.
 */

/* fixed corner labels: depth ticks up as you descend, aquifer status */
export function HudLabels() {
  const depthRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (depthRef.current) depthRef.current.textContent = `${(p * 100).toFixed(1)}%`;
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 hidden md:block">
      <p className="absolute right-6 top-24 flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted-foreground/70">
        <span className="relative flex h-1.5 w-1.5">
          <span className="jj-aqua-bg absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
          <span className="jj-aqua-bg relative inline-flex h-1.5 w-1.5 rounded-full" />
        </span>
        Aquifer · online
      </p>
      <p className="absolute right-6 top-[8.25rem] flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted-foreground/70">
        <span className="inline-block animate-bounce motion-reduce:animate-none">▼</span>
        Depth <span ref={depthRef} className="jj-aqua-text tabular-nums">0.0%</span>
      </p>
    </div>
  );
}

/* hairline elbow trace that draws itself into view (framer pathLength) */
export function HairlineTrace({
  d,
  className,
  viewBox = "0 0 320 200",
  flip = false,
}: {
  d: string;
  className?: string;
  viewBox?: string;
  flip?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      fill="none"
      className={`pointer-events-none absolute ${flip ? "-scale-x-100" : ""} ${className ?? ""}`}
    >
      <motion.path
        d={d}
        stroke="hsl(var(--accent-aqua))"
        strokeWidth={1}
        strokeOpacity={0.5}
        initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.circle
        r="2.5"
        fill="hsl(var(--accent-aqua))"
        initial={reduce ? { opacity: 0.5 } : { opacity: 0 }}
        whileInView={{ opacity: 0.5 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ delay: 1.7, duration: 0.5 }}
        style={{
          offsetPath: `path("${d}")`,
          offsetDistance: "100%",
          offsetRotate: "0deg",
        }}
      />
    </svg>
  );
}
