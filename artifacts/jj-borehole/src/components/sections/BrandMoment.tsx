"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Brand moment — the full letterhead lockup, large, floating on the
 * WebGL water-field. The lockup carries the company's real credentials
 * (BWA membership · insurance-approved) straight from the letterhead.
 * Entrance + a gentle scroll parallax; the field behind does the rest.
 */
export function BrandMoment() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  /* the logo settles as the section crosses the viewport */
  const y = useTransform(scrollYProgress, [0, 1], [46, -46]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.965, 1.0, 0.975]);
  const glow = useTransform(scrollYProgress, [0, 0.5, 1], [0.25, 0.85, 0.25]);

  const enter = (delay: number) =>
    reduce
      ? { initial: { opacity: 1 }, animate: { opacity: 1 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      ref={ref}
      id="brand"
      className="relative overflow-hidden py-16 lg:py-24"
      aria-label="JJ Holmes Borehole Pumps — credentials"
    >
      {/* top melt — the Descent stage above hands off in the page background;
          this tall bridge eases the water-field in under the constellation
          instead of starting it at a hard cut. Sits UNDER all content. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 lg:h-72"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background) / 0.85) 26%, hsl(var(--background) / 0.45) 58%, hsl(var(--background) / 0) 100%)",
        }}
      />

      {/* aqua glow pool behind the lockup — blends it into the field */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[80vw] -translate-x-1/2 -translate-y-1/2"
        style={{
          opacity: reduce ? 0.5 : glow,
          background:
            "radial-gradient(ellipse 50% 38% at 50% 50%, hsl(187 85% 62% / 0.14) 0%, hsl(240 92% 78% / 0.08) 42%, transparent 72%)",
          filter: "blur(6px)",
        }}
      />

      <div className="relative mx-auto flex max-w-[1440px] flex-col items-center px-6 text-center sm:px-10">
        {/* silk halo — a slow conic of aqua/periwinkle light orbiting the plate,
            so the letterhead reads as suspended in water */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[150%] w-[min(120vw,1100px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, hsl(187 85% 62% / 0.10) 60deg, transparent 150deg, hsl(240 92% 78% / 0.09) 230deg, transparent 330deg)",
          }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={reduce ? undefined : { duration: 90, repeat: Infinity, ease: "linear" }}
        />
        {/* water-strike constellation — hairline spokes + tip dots radiating
            from behind the letterhead plate (deterministic, seeded) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(125vw,1150px)] -translate-x-1/2 -translate-y-1/2"
          initial={reduce ? { opacity: 0.5 } : { opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <svg
            viewBox="-100 -100 200 200"
            fill="none"
            className={`h-full w-full ${reduce ? "" : "animate-[spin_140s_linear_infinite]"}`}
          >
            {Array.from({ length: 110 }, (_, i) => {
              const h1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
              const h2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
              const theta = (i / 110) * Math.PI * 2 + (h1 - 0.5) * 0.07;
              const rTip = 58 + 37 * h2;
              const x = Math.cos(theta) * rTip;
              const y = Math.sin(theta) * rTip;
              return (
                <g key={i}>
                  <line
                    x1={Math.cos(theta) * 54}
                    y1={Math.sin(theta) * 54}
                    x2={x}
                    y2={y}
                    stroke="hsl(187 60% 86%)"
                    strokeOpacity={0.1 + 0.13 * h1}
                    strokeWidth={0.22}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={0.7 + 1.1 * h1}
                    fill="hsl(187 60% 86%)"
                    fillOpacity={0.22 + 0.3 * h2}
                  />
                </g>
              );
            })}
          </svg>
        </motion.div>

        {/* the letterhead card: original navy ink on a frosted light plate,
            floating on the water-field — the brand literally sits on the desk */}
        <motion.div
          {...enter(0)}
          data-tilt
          id="brand-plate"
          className="relative rounded-2xl px-[min(7vw,64px)] py-[min(6vw,52px)]"
          style={{
            y: reduce ? 0 : y,
            scale: reduce ? 1 : scale,
            backgroundColor: "hsl(0 0% 100% / 0.92)",
            background:
              "linear-gradient(160deg, hsl(0 0% 100% / 0.94) 0%, hsl(230 40% 96% / 0.9) 100%)",
            boxShadow:
              "0 40px 90px -30px hsl(240 60% 3% / 0.75), 0 0 0 1px hsl(0 0% 100% / 0.35), inset 0 1px 0 hsl(0 0% 100% / 0.9)",
            backdropFilter: "blur(8px)",
          }}
        >
          {/* aqua edge-light hugging the plate */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              background:
                "linear-gradient(140deg, hsl(187 85% 62% / 0.35) 0%, transparent 30%, transparent 70%, hsl(240 92% 78% / 0.3) 100%)",
              maskImage:
                "linear-gradient(#000, #000) content-box, linear-gradient(#000, #000)",
              maskComposite: "exclude",
              padding: "1px",
              WebkitMaskComposite: "xor",
            }}
          />
          <motion.img
            src={`${import.meta.env.BASE_URL}logo-full-navy.png`}
            alt="JJ Holmes Borehole Pumps (Pty) Ltd — Member of the Borehole Water Association of Southern Africa · Insurance Approved Service Providers"
            width={1448}
            height={682}
            loading="lazy"
            decoding="async"
            className="w-[min(70vw,620px)] will-change-transform"
            style={{
              filter: "drop-shadow(0 2px 6px hsl(240 40% 20% / 0.18))",
            }}
          />
          {/* mono stamp strip — Planes' card-label language, our facts */}
          <span className="mt-[min(4vw,30px)] block border-t border-white/15 pt-3 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground">
            Member since 1984 · Alberton HQ
          </span>
        </motion.div>

        <motion.p
          {...enter(0.25)}
          className="mt-9 font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted-foreground"
        >
          Est. 1984 · Alberton, Gauteng — 9,700+ boreholes
        </motion.p>

        <motion.span
          {...enter(0.4)}
          aria-hidden="true"
          className="mt-6 block h-px w-24 bg-gradient-to-r from-transparent via-[hsl(var(--accent-aqua))] to-transparent"
        />
      </div>

      {/* constellation ease — a short veil ABOVE the spokes (last child, so
          the radiating tips dissolve at the section's top edge instead of
          popping under the stage boundary). Ends exactly at the plate's
          top edge (py-16 / lg:py-24) so the letterhead stays crisp. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 lg:h-24"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background) / 0.45) 55%, hsl(var(--background) / 0) 100%)",
        }}
      />
    </section>
  );
}
