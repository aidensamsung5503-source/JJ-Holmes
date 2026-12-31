"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const ITEMS = [
  "SABS 10299 compliant",
  "SANS 241 water quality",
  "DWS registered",
  "CIDB Grade 4",
  "BWA member",
  "Insurance approved service provider",
  "Grundfos · Lorentz · DAB",
  "Yield testing certified",
];

/**
 * Cantor8-style mono credentials ticker — hairline band, duplicated track,
 * CSS marquee, reduced-motion static.
 */
export function TickerBand() {
  const track = [...ITEMS, ...ITEMS];
  const reduce = useReducedMotion();

  return (
    <div
      aria-label="Credentials and equipment partners"
      className="relative overflow-hidden border-y border-border/70 bg-background/40 py-3 backdrop-blur-sm"
      role="marquee"
    >
      <div
        className={`flex w-max items-center gap-10 pr-10 ${reduce ? "" : "animate-[ticker_46s_linear_infinite]"}`}
      >
        {track.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center gap-10 font-mono text-[0.68rem] uppercase tracking-[0.22em] text-muted-foreground"
          >
            {item}
            <span aria-hidden="true" className="jj-aqua-bg h-1 w-1 rounded-full" />
          </span>
        ))}
      </div>
      {/* edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-24"
        style={{ background: "linear-gradient(90deg, hsl(var(--background)), transparent)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-24"
        style={{ background: "linear-gradient(270deg, hsl(var(--background)), transparent)" }}
      />
    </div>
  );
}

/**
 * Klím-move cinematic photo band — one real job photo at full bleed with a
 * subtle aqua grade, caption chip and scroll parallax.
 */
export function PhotoBand() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section
      ref={ref}
      aria-label="On site — a commissioned booster installation"
      className="relative h-[58vh] min-h-[420px] overflow-hidden lg:h-[70vh]"
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/work/booster-line.jpg`}
        alt=""
        aria-hidden="true"
        width={1600}
        height={1200}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-[118%] w-full object-cover"
        style={{ y: reduce ? 0 : y, top: "-9%" }}
      />
      {/* aqua duotone grade + bottom blend */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, hsl(240 40% 6% / 0.55) 0%, hsl(187 60% 30% / 0.35) 55%, hsl(240 40% 5% / 0.9) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 mix-blend-overlay opacity-60"
        style={{
          background:
            "linear-gradient(120deg, hsl(187 85% 40% / 0.25), transparent 45%, hsl(240 80% 60% / 0.2))",
        }}
      />

      <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-6 pb-10 sm:px-10 lg:px-16">
        <span className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/25 bg-black/40 px-4 py-2 font-mono text-[0.66rem] uppercase tracking-[0.18em] text-white/90 backdrop-blur">
          <span className="jj-aqua-bg h-1.5 w-1.5 rounded-full" aria-hidden="true" />
          On site · booster &amp; pressure line, commissioned
        </span>
        <p className="mt-4 max-w-xl font-serif-accent text-2xl leading-snug text-white/95 sm:text-3xl">
          The work speaks while we stay quiet — labelled valves, honest pipework, a site left clean.
        </p>
      </div>
    </section>
  );
}
