"use client";

/* ------------------------------------------------------------------ */
/* Descent — pinned full-bleed 3D chapter after the hero.              */
/*                                                                     */
/* Desktop (≥980px + WebGL): the borehole cutaway scene, scroll-scrub- */
/* bed through three beats — surface rig, strata, pump & aquifer.      */
/* Scroll progress lives in refs (no React re-render per frame); the   */
/* HUD is driven by a scrubbed GSAP timeline; the canvas frameloop     */
/* pauses whenever the chapter is off-screen.                          */
/*                                                                     */
/* Mobile / WebGL-less: the 2.5D twin — the real setup diagram with a  */
/* scroll-driven excavation wipe and travelling depth marker.          */
/*                                                                     */
/* Reduced motion: no pinning or scrub anywhere; a quiet static panel. */
/* ------------------------------------------------------------------ */

import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/smooth-scroll";

const BoreholeScene = lazy(() =>
  import("@/components/three/BoreholeScene").then((m) => ({ default: m.BoreholeScene })),
);

const BEATS = [
  {
    kicker: "CHAPTER 01 · LOCATE",
    word: "Locate",
    title: "The ground is read first.",
    line: "Geophysical survey fixes the collar — strata, depth and the water-bearing bands mapped before a metre is drilled.",
  },
  {
    kicker: "CHAPTER 02 · REACH",
    word: "Reach",
    title: "The drill path reaches the aquifer.",
    line: "Casing set through the logged bands — quartzite, dolomite — to the submersible pump at its duty depth.",
  },
  {
    kicker: "CHAPTER 03 · DELIVER",
    word: "Deliver",
    title: "Water rises to the surface.",
    line: "The pump lifts through the rising main to storage — yield tested and certified before anything is quoted.",
  },
];

/* --- depth rail maths — mirrors the in-scene ruler (scene-details:
   waterYFor / yToMetres) without pulling `three` into this bundle --- */
const WATER_HIGH = -0.55;
const WATER_LOW = -2.35;
const RULER_TOP_Y = -0.05;
const RULER_SPAN_Y = 2.4; // |RULER_START − RULER_END|
const RULER_MAX_M = 120;

const smooth01 = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const metresForProgress = (p: number) => {
  const d = 0.2 + smooth01(p) * 0.75; // same easing the scene's depthRef uses
  const y = WATER_HIGH + (WATER_LOW - WATER_HIGH) * d;
  return Math.max(0, Math.round(((RULER_TOP_Y - y) / RULER_SPAN_Y) * RULER_MAX_M));
};
const pad3 = (n: number) => String(Math.min(999, Math.max(0, n))).padStart(3, "0");

function canDescent3D() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 980px)").matches &&
    typeof WebGLRenderingContext !== "undefined"
  );
}

export function Descent() {
  const wrap = useRef<HTMLDivElement>(null);
  const hudRefs = useRef<Array<HTMLDivElement | null>>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const playheadRef = useRef<HTMLSpanElement>(null);
  const beatIndexRef = useRef<HTMLSpanElement>(null);
  const beatLabelRef = useRef<HTMLSpanElement>(null);
  const depthValRef = useRef<HTMLSpanElement>(null);
  const twinRef = useRef<HTMLDivElement>(null);
  const twinMarkerRef = useRef<HTMLSpanElement>(null);

  /* scrub state lives in refs — the scene reads them in useFrame */
  const progressRef = useRef(0.02);
  const depthRef = useRef(0.2);
  const hudBeat = useRef(0);

  /* depth rail writes — pure DOM from the scroll handler, no re-renders */
  const writeHud = (p: number) => {
    const c = Math.min(1, Math.max(0, p));
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${Math.max(0.02, c).toFixed(4)})`;
    }
    if (playheadRef.current) {
      playheadRef.current.style.left = `${(c * 100).toFixed(2)}%`;
    }
    if (depthValRef.current) {
      depthValRef.current.textContent = pad3(metresForProgress(c));
    }
    const idx = c < 0.39 ? 0 : c < 0.75 ? 1 : 2;
    if (idx !== hudBeat.current) {
      hudBeat.current = idx;
      if (beatIndexRef.current) beatIndexRef.current.textContent = `0${idx + 1}`;
      if (beatLabelRef.current) beatLabelRef.current.textContent = BEATS[idx].word;
    }
  };

  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  /* decided once, synchronously — no flash of the twin on desktop */
  const [use3D] = useState(canDescent3D);
  const staticReduce = prefersReducedMotion();

  /* ---------------------------------------------------------------- */
  /* Desktop 3D: arm the lazy chunk near the section, scrub the refs,  */
  /* drive the HUD with one scrubbed timeline, gate the frameloop.     */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    if (!use3D || !wrap.current || staticReduce) return;

    const arm = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top bottom+=400",
      once: true,
      onEnter: () => setNear(true),
    });

    const scrub = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;
        /* depth eases shallow -> deep across the chapter */
        const e = p * p * (3 - 2 * p);
        depthRef.current = 0.2 + e * 0.75;
        writeHud(p);
      },
      onToggle: (self) => setActive(self.isActive),
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrap.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.55,
      },
    });
    /* captions: in -> hold -> out across their beat windows
       (beat 1 lands as the hero glide completes at p ≈ 0.12; beat 3 sits
       earlier so it is fully readable before the release, then exits
       gently as the melt into BrandMoment begins) */
    const windows = [
      [0.05, 0.13, 0.3, 0.38],
      [0.41, 0.48, 0.66, 0.73],
      [0.7, 0.78, 0.94, 1.0],
    ];
    hudRefs.current.forEach((el, i) => {
      if (!el) return;
      const [a, b, c, d] = windows[i];
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: b - a, ease: "power2.out" },
        a,
      );
      if (d > c) {
        tl.to(el, { autoAlpha: 0, y: -18, duration: d - c, ease: "power2.in" }, c);
      }
    });

    return () => {
      arm.kill();
      scrub.kill();
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [use3D, staticReduce]);

  /* ---------------------------------------------------------------- */
  /* Mobile 2.5D twin: excavation wipe over the real setup diagram.    */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    if (use3D || !wrap.current || staticReduce) return;

    const scrub = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        /* the twin shares the scene's shallow -> deep water story so the
           depth rail reads the same metres on every device */
        depthRef.current = 0.2 + p * p * (3 - 2 * p) * 0.75;
        if (twinRef.current) {
          /* ground cover shrinks away as you descend — inset bottom grows
             from 0% (fully covered) to 100% (diagram fully revealed) */
          const cover = (p * 100).toFixed(2);
          twinRef.current.style.clipPath = `inset(0% 0% ${cover}% 0%)`;
        }
        if (twinMarkerRef.current) {
          twinMarkerRef.current.style.top = `${(12 + p * 74).toFixed(2)}%`;
        }
        writeHud(p);
      },
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrap.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.55,
      },
    });
    hudRefs.current.forEach((el, i) => {
      if (!el) return;
      const a = [0.05, 0.4, 0.75][i];
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.08, ease: "power2.out" },
        a,
      );
      if (i < 2) {
        tl.to(el, { autoAlpha: 0, y: -16, duration: 0.07, ease: "power2.in" }, a + 0.26);
      }
    });

    return () => {
      scrub.kill();
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [use3D, staticReduce]);

  /* Reduced motion: quiet static panel — scene held at the pump beat. */
  useEffect(() => {
    if (!staticReduce) return;
    progressRef.current = 0.8;
    depthRef.current = 0.85;
  }, [staticReduce]);

  const heightClass = staticReduce ? "min-h-[80vh]" : "h-[280vh]";
  const beatEls = (
    <>
      {BEATS.map((b, i) => (
        <div
          key={b.kicker}
          ref={(el) => {
            hudRefs.current[i] = el;
          }}
          className="pointer-events-none absolute bottom-20 left-6 max-w-sm sm:left-10 lg:left-16"
          style={{ visibility: staticReduce ? "visible" : undefined, opacity: staticReduce && i < BEATS.length - 1 ? 0 : undefined }}
        >
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] jj-aqua-text">
            {b.kicker}
          </p>
          <h3 className="mt-2 font-display text-[1.7rem] font-bold leading-tight text-foreground sm:text-[2.1rem]">
            {b.title}
          </h3>
          <p className="mt-2 text-[0.95rem] leading-relaxed text-foreground/85">{b.line}</p>
        </div>
      ))}
    </>
  );

  return (
    <section
      id="chapters"
      ref={wrap}
      aria-label="Borehole chapters: locate the site, reach the aquifer, deliver water to the surface"
      className={`relative ${heightClass}`}
    >
      <div className="sticky top-0 h-screen overflow-hidden bg-background">
        {/* corner ticks carry the engineering-drawing identity */}
        <span className="pointer-events-none absolute left-4 top-4 z-20 h-5 w-5 border-l border-t border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute right-4 top-4 z-20 h-5 w-5 border-r border-t border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-4 left-4 z-20 h-5 w-5 border-b border-l border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-4 right-4 z-20 h-5 w-5 border-b border-r border-white/40" aria-hidden="true" />
        <span className="pointer-events-none absolute left-1/2 top-5 z-20 -translate-x-1/2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-white/70">
          Borehole chapters · locate · reach · deliver
        </span>

        {use3D ? (
          <div className="absolute inset-0" aria-hidden="true">
            {near ? (
              <Suspense
                fallback={
                  <div className="absolute inset-0 grid place-items-center font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground/60">
                    Loading survey…
                  </div>
                }
              >
                <BoreholeScene
                  mode="descent"
                  progress={staticReduce ? 0.8 : undefined}
                  depthRef={depthRef}
                  progressRef={progressRef}
                  active={active}
                />
              </Suspense>
            ) : null}
          </div>
        ) : (
          /* ---- 2.5D twin: excavation wipe over the real setup diagram ---- */
          <div className="absolute inset-0" aria-hidden="true">
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/full-borehole-setup.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                ref={twinRef}
                className="absolute inset-0"
                style={{
                  clipPath: staticReduce ? "inset(0 0 0% 0)" : "inset(0 0 62% 0)",
                  backgroundImage:
                    "linear-gradient(180deg, hsl(240 20% 8%) 0%, hsl(240 22% 10%) 60%, hsl(240 24% 12%) 100%)",
                }}
              >
                {/* ground cover that wipes away — faint strata bands */}
                <div className="absolute inset-0 opacity-60">
                  {[16, 32, 48, 64, 80].map((top) => (
                    <div
                      key={top}
                      className="absolute left-0 right-0"
                      style={{
                        top: `${top}%`,
                        height: "1px",
                        background:
                          "linear-gradient(90deg, transparent, hsl(38 60% 55% / 0.25) 30%, hsl(187 85% 62% / 0.18) 70%, transparent)",
                      }}
                    />
                  ))}
                </div>
              </div>
              {/* travelling depth marker */}
              <span
                ref={twinMarkerRef}
                className="absolute left-[8%] z-10 flex items-center gap-2"
                style={{ top: "12%" }}
              >
                <span className="jj-aqua-text font-mono text-[0.7rem] tracking-[0.14em]">
                  ▼
                </span>
                <span className="h-px w-10 bg-[hsl(187_85%_62%/0.6)]" />
              </span>
            </div>
            {/* caption scrim — the diagram's lower half is bright; captions
                must read over it exactly as they do over the 3D stage */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
              style={{
                background:
                  "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.55) 55%, hsl(var(--background) / 0.92) 100%)",
              }}
              aria-hidden="true"
            />
          </div>
        )}

        {/* beat HUD */}
        {beatEls}

        {/* depth rail — a real instrument: live metres, beat label, ticks.
            It says "you are descending through something" while the stage
            is pinned. Decorative (aria-hidden): the sr-only beat copy
            below carries the same information for screen readers. */}
        {!staticReduce ? (
          <div
            aria-hidden="true"
            className="absolute bottom-5 left-10 right-10 z-20 lg:left-16 lg:right-16"
          >
            <div className="flex items-baseline justify-between gap-4 font-mono text-[0.64rem] uppercase tracking-[0.22em] text-white/70">
              <span className="flex items-baseline gap-2.5">
                <span ref={beatIndexRef} className="jj-aqua-text font-semibold">
                  01
                </span>
                <span ref={beatLabelRef} className="text-foreground/90">
                  {BEATS[0].word}
                </span>
              </span>
              <span className="whitespace-nowrap tabular-nums">
                <span ref={depthValRef} className="jj-aqua-text font-semibold">
                  {pad3(metresForProgress(0.02))}
                </span>
                <span className="text-white/50"> m · depth</span>
              </span>
            </div>
            <div className="relative mt-2 h-[3px] rounded-full bg-white/10">
              <span
                ref={barRef}
                className="jj-aqua-bg absolute inset-y-0 left-0 block w-full origin-left rounded-full"
                style={{ transform: "scaleX(0.02)" }}
              />
              {[0, 25, 50, 75, 100].map((t) => (
                <span
                  key={t}
                  className="absolute top-1/2 h-2 w-px -translate-x-1/2 -translate-y-1/2 bg-white/30"
                  style={{ left: `${t}%` }}
                />
              ))}
              <span
                ref={playheadRef}
                className="absolute top-1/2 z-10 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 bg-white"
                style={{ left: "2%" }}
              />
            </div>
          </div>
        ) : null}

        {/* exit melt — the stage's bottom dissolves fully into the page
            background before the section boundary (the old h-28 veil topped
            out at 0.85, which still read as a hard cut on the canvas), so
            the handoff into BrandMoment is the same continuous melt as the
            ticker seam. The depth rail + captions sit above it (z-20). */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 lg:h-64"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--background) / 0) 0%, hsl(var(--background) / 0.5) 40%, hsl(var(--background) / 0.9) 74%, hsl(var(--background)) 100%)",
          }}
          aria-hidden="true"
        />
      </div>
      {/* screen-reader copy of the three beats */}
      <div className="sr-only">
        {BEATS.map((b) => (
          <p key={b.kicker}>
            {b.kicker}. {b.title} {b.line}
          </p>
        ))}
      </div>
    </section>
  );
}
