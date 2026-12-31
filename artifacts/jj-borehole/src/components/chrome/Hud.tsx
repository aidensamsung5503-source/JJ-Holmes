"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Cantor8-style viewport micro-labels + hairline scroll traces.
 * All decorative, aria-hidden, pointer-transparent.
 */

/* fixed corner chips: aquifer status + scroll depth. They sit bottom-left
   (the floating WhatsApp stack owns bottom-right) and fade out while the
   footer is on screen so they never cover the legal line. */
export function HudLabels() {
  const depthRef = useRef<HTMLSpanElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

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

    /* fade the chips out over the footer, the hero info strip and the
       descent chapters (the stage's own copy occupies the bottom-left,
       where these chips live) */
    let observer: IntersectionObserver | null = null;
    const targets = ["contact", "home", "chapters"].map((id) => document.getElementById(id)).filter(Boolean);
    /* coverage must be remembered per target: entries only carry targets
       whose state changed, so a [home:false] batch mid-chapter must not
       un-hide the chips while chapters is still on screen. */
    const coveredById = new Map<Element, boolean>();
    if (targets.length && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) coveredById.set(e.target, e.isIntersecting);
          const covered = [...coveredById.values()].some(Boolean);
          stackRef.current?.classList.toggle("opacity-0", covered);
        },
        { threshold: 0.12 },
      );
      targets.forEach((t) => observer!.observe(t!));
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, []);

  const chip =
    "flex items-center gap-2 rounded-full border border-border/80 bg-background/75 px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-md shadow-[0_10px_24px_-14px_hsl(240_50%_2%_/_0.9)] transition-opacity duration-500";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 hidden md:block">
      <div ref={stackRef} className="absolute bottom-6 left-6 flex flex-col items-start gap-2 transition-opacity duration-500">
        <span className={chip}>
          <span className="relative flex h-1.5 w-1.5">
            <span className="jj-aqua-bg absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
            <span className="jj-aqua-bg relative inline-flex h-1.5 w-1.5 rounded-full" />
          </span>
          Aquifer · online
        </span>
        <span className={chip}>
          <span className="jj-aqua-text inline-block animate-bounce motion-reduce:animate-none">▼</span>
          Depth <span ref={depthRef} className="jj-aqua-text tabular-nums">0.0%</span>
        </span>
      </div>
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
