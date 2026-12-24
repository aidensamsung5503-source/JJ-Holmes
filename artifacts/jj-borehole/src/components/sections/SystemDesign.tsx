"use client";

import { Suspense, lazy, useRef, useState, useEffect } from "react";
import { ArrowRight, Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";
import { scrollToId, gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/smooth-scroll";

/* 3D scene is code-split — three.js only downloads when this section nears view. */
const BoreholeScene = lazy(() =>
  import("@/components/three/BoreholeScene").then((m) => ({ default: m.BoreholeScene })),
);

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

function SiteVisual() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.figure
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group relative mx-auto w-full max-w-5xl rounded-[20px] bg-gradient-to-br from-white/15 via-white/5 to-cyan-300/15 p-xs shadow-[0_32px_64px_-32px_rgba(0,16,32,0.55)]"
    >
      <div className="relative overflow-hidden rounded-[19px] bg-muted">
        <img
          src={`${import.meta.env.BASE_URL}images/full-borehole-setup.jpg`}
          alt="Full borehole setup: solar array, pump controller and inverter, borehole wellhead, filtration and storage tank on the surface, with casing, submersible pump and motor, screened intake and the water-bearing aquifer underground"
          width={1600}
          height={654}
          loading="lazy"
          decoding="async"
          className="block w-full transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {/* Blueprint corner ticks — subtle technical identity */}
        <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-white/40" aria-hidden="true" />
        {/* Soft top sheen for depth, keeps focus on the image */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/5 to-transparent" aria-hidden="true" />
        {/* Bottom scrim ensures caption/grid remain readable over the image */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" aria-hidden="true" />
        {/* Left edge: the source diagram's depth labels are clipped at the
            file edge — fade that sliver out so the crop never reads as broken */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-[10%]"
          style={{ background: "linear-gradient(90deg, hsl(215 30% 9%), transparent)" }}
          aria-hidden="true"
        />
      </div>
    </motion.figure>
  );
}

/**
 * Interactive 3D cross-section — replaces the flat image on desktop,
 * scroll-scrubbed: descending scrubs the water table deeper into the shaft.
 * Mobile (or WebGL-less) keeps the 2D diagram. Loaded on approach only.
 */
function Scene3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const [nearView, setNearView] = useState(false);
  const [depth, setDepth] = useState(0.45);
  const reduce = useReducedMotion();

  const can3D =
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 980px)").matches &&
    typeof WebGLRenderingContext !== "undefined";

  useEffect(() => {
    if (!can3D || !wrap.current) return;
    // arm the lazy chunk just before the section scrolls into range
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top bottom+=300",
      once: true,
      onEnter: () => setNearView(true),
    });
    return () => st.kill();
  }, [can3D]);

  useEffect(() => {
    if (!can3D || reduce) return;
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => setDepth(self.progress),
    });
    return () => st.kill();
  }, [can3D, reduce]);

  if (!can3D) return null;

  return (
    <div
      ref={wrap}
      data-scene3d
      className="relative mx-auto mt-6 h-[480px] w-full max-w-5xl overflow-hidden rounded-[20px] border border-border bg-gradient-to-b from-[hsl(215_30%_9%)] to-[hsl(215_32%_6%)] shadow-[0_32px_64px_-32px_rgba(0,16,32,0.6)]"
    >
      {nearView ? (
        <Suspense
          fallback={
            <div className="absolute inset-0 grid place-items-center font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground/60">
              Loading 3D survey…
            </div>
          }
        >
          <BoreholeScene depth={reduce ? 0.7 : depth} />
        </Suspense>
      ) : null}
      {/* corner ticks + HUD labels keep the engineering-drawing identity */}
      <span className="pointer-events-none absolute left-3 top-3 z-10 h-5 w-5 border-l border-t border-white/40" aria-hidden="true" />
      <span className="pointer-events-none absolute right-3 top-3 z-10 h-5 w-5 border-r border-t border-white/40" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-3 left-3 z-10 h-5 w-5 border-b border-l border-white/40" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-3 right-3 z-10 h-5 w-5 border-b border-r border-white/40" aria-hidden="true" />
      <span className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-white/75">
        Live section · drag to inspect
      </span>
    </div>
  );
}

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
        <div className="max-w-3xl">
          <SectionHeading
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

        <Scene3D />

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
