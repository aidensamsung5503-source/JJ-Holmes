"use client";

import { ArrowRight, Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { SectionHeading } from "./SectionHeading";
import { HairlineTrace } from "@/components/chrome/Hud";
import { scrollToId } from "@/lib/smooth-scroll";

const surveyItems = [
  "Yield, static and dynamic water levels",
  "Power supply, pressure and daily demand",
  "Access, pipe runs and storage",
];

const systemParts = [
  {
    number: "01",
    title: "Solar array",
    detail: "Sized to daily demand, not a nameplate rating.",
  },
  {
    number: "02",
    title: "Wellhead & pressure",
    detail: "Non-return valve, isolation and pressure control.",
  },
  {
    number: "03",
    title: "Casing & screen",
    detail: "SABS-approved steel or Class 9 PVC, set to the strata.",
  },
  {
    number: "04",
    title: "Submersible pump",
    detail: "Matched to tested yield and head — never oversized.",
  },
  {
    number: "05",
    title: "Aquifer",
    detail: "Water strike, yield and recharge confirmed first.",
  },
];

/* interactive hotspots over the setup diagram — each maps to a systemParts
   entry (index order). Positions are percentages of the 1600x654 image. */
const HOTSPOTS: Array<{ x: number; y: number; label: string }> = [
  { x: 14, y: 24, label: "Solar array" },
  { x: 49.5, y: 18, label: "Wellhead & pressure" },
  { x: 50.5, y: 62, label: "Casing & screen" },
  { x: 50.5, y: 79, label: "Submersible pump" },
  { x: 47.5, y: 92, label: "Aquifer" },
];

function SiteVisual() {
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const part = systemParts[selected];

  return (
    <motion.figure
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group relative mx-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-gradient-to-br from-white/15 via-white/5 to-cyan-300/15 p-xs shadow-[0_32px_64px_-32px_rgba(0,16,32,0.55)]"
    >
      {/* window chrome — the diagram framed as a field instrument */}
      <div className="flex items-center justify-between border-b border-border/80 bg-[hsl(var(--card))]/80 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-[hsl(0_60%_55%)]/70" />
            <span className="h-2 w-2 rounded-full bg-[hsl(38_70%_60%)]/70" />
            <span className="jj-aqua-bg h-2 w-2 rounded-full" />
          </span>
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
            Field unit · Survey 001
          </span>
        </div>
        <span className="flex items-center gap-2 rounded-md border border-border/80 bg-background/60 px-2 py-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground">
          <span className="jj-aqua-bg h-1.5 w-1.5 animate-pulse rounded-full motion-reduce:animate-none" aria-hidden="true" />
          Yield: certified
        </span>
      </div>

      <div className="relative overflow-hidden bg-muted">
        <img
          src={`${import.meta.env.BASE_URL}images/full-borehole-setup.jpg`}
          alt="Full borehole setup: solar array, pump controller and inverter, borehole wellhead, filtration and storage tank on the surface, with casing, submersible pump and motor, screened intake and the water-bearing aquifer underground"
          width={1600}
          height={654}
          loading="lazy"
          decoding="async"
          className="block w-full transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {/* interactive hotspots — click or keyboard to inspect a component */}
        {HOTSPOTS.map((spot, i) => (
          <button
            key={spot.label}
            type="button"
            onClick={() => setSelected(i)}
            onMouseEnter={() => setSelected(i)}
            onFocus={() => setSelected(i)}
            aria-pressed={selected === i}
            aria-label={`Inspect: ${spot.label}`}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          >
            <span className="relative flex h-5 w-5 items-center justify-center" aria-hidden="true">
              <span
                className={`absolute inline-flex h-full w-full rounded-full ${
                  selected === i
                    ? "jj-aqua-bg/30 animate-ping motion-reduce:animate-none"
                    : ""
                }`}
              />
              <span
                className={`relative inline-flex h-3 w-3 items-center justify-center rounded-full border transition-all duration-300 ${
                  selected === i
                    ? "jj-aqua-bg scale-125 border-white/70 shadow-[0_0_12px_hsl(187_85%_62%_/_0.8)]"
                    : "border-[hsl(187_85%_62%_/_0.7)] bg-background/70"
                }`}
              />
            </span>
          </button>
        ))}
        {/* Blueprint corner ticks — subtle technical identity */}
        <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-white/40" aria-hidden="true" />
        {/* Soft top sheen for depth, keeps focus on the image */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/5 to-transparent" aria-hidden="true" />
        {/* Left edge: the source diagram's depth labels are clipped at the
            file edge — fade that sliver out so the crop never reads as broken */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-[10%]"
          style={{ background: "linear-gradient(90deg, hsl(215 30% 9%), transparent)" }}
          aria-hidden="true"
        />
      </div>

      {/* component readout — what the selected hotspot points at */}
      <div
        className="flex items-center justify-between gap-4 border-t border-border/80 bg-[hsl(var(--card))]/80 px-4 py-3 backdrop-blur-md"
        aria-live="polite"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={part.number}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="font-mono text-[0.66rem] tracking-[0.1em] text-secondary">{part.number}</span>
            <span className="font-display text-sm font-bold text-foreground">{part.title}</span>
            <span className="hidden truncate text-[0.8125rem] text-muted-foreground sm:block">
              {part.detail}
            </span>
          </motion.div>
        </AnimatePresence>
        <span className="hidden shrink-0 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground md:block">
          Component {selected + 1} / {HOTSPOTS.length}
        </span>
      </div>

      {/* status bar */}
      <div className="flex items-center justify-between border-t border-border/80 bg-[hsl(var(--card))]/80 px-4 py-2 backdrop-blur-md">
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
          SANS 10299 · SANS 241 · DWS registered
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
          Log complete
          <span className="jj-aqua-bg inline-block h-3 w-[7px] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
        </span>
      </div>
    </motion.figure>
  );
}

/**
 * The interactive 3D cross-section lives in the Descent chapter after the hero
 * (scroll-choreographed, one canvas for the whole page). This section keeps the
 * flat survey diagram + the five-part system breakdown.
 */

export function SystemDesign() {
  const go = (id: string) => scrollToId(id);

  return (
    <section
      id="system"
      className="relative overflow-hidden bg-card tech-grid py-20 lg:py-28"
      aria-labelledby="system-heading"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(55% 50% at 78% 42%, hsl(190 60% 22% / 0.06) 0%, transparent 70%), radial-gradient(40% 35% at 12% 8%, hsl(28 35% 42% / 0.04) 0%, transparent 70%)",
        }}
      />

      <div className="section-container relative">
        {/* hairline trace drawing into the instrument panel */}
        <HairlineTrace
          d="M320 0 H110 Q84 0 84 26 V150"
          className="-top-6 right-0 z-[1] hidden h-40 w-64 lg:block"
        />
        <div className="max-w-3xl">
          <SectionHeading
            numeral="02"
            stamp="DWS REGISTERED"
            eyebrow="System design"
            title={
              <span id="system-heading">
                Every quote starts with the ground.
              </span>
            }
            description="No shelf packages and no guessed numbers. We test the yield, log the strata and size every component to your water — then put the scope in writing."
          />

        </div>

        <div className="mt-10">
          <SiteVisual />
        </div>

        <div className="mt-10 grid items-start gap-8 border-t border-border pt-8 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground">
              The survey establishes
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {surveyItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => go("quote")}
            className="btn-primary h-12 gap-2 whitespace-nowrap px-6 text-[0.95rem]"
          >
            Request a site assessment
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-6 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-5">
          {systemParts.map((part) => (
            <li key={part.number} className="flex gap-3">
              <span className="mt-0.5 font-mono text-[0.72rem] tracking-[0.08em] text-secondary">
                {part.number}
              </span>
              <div>
                <div className="text-sm font-medium text-foreground">{part.title}</div>
                <div className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
                  {part.detail}
                </div>
              </div>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
