"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { scrollToId } from "@/lib/smooth-scroll";
import { currentHeroLayout, type HeroLayout } from "@/lib/theme-explorer";
import { heroBakkie } from "@/lib/work-photos";

const credentials = ["SABS 10299", "SANS 241", "DWS registered", "CIDB Grade 4"];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Kinetic headline — words rise out of a mask with 3D rotation       */
/* ------------------------------------------------------------------ */

const lineContainer: Variants = {
  hidden: {},
  show: (i: number) => ({
    transition: { staggerChildren: 0.085, delayChildren: 0.55 + i * 0.28 },
  }),
};

const wordUp: Variants = {
  hidden: { y: "118%", rotateX: -82, opacity: 0.15, filter: "blur(10px)" },
  show: {
    y: "0%",
    rotateX: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 1, ease: EASE_OUT_EXPO },
  },
};

function KineticLine({
  words,
  lineIndex,
  className,
  gradient = false,
}: {
  words: string[];
  lineIndex: number;
  className?: string;
  gradient?: boolean;
}) {
  return (
    <motion.span
      className={`block ${className ?? ""}`}
      style={{ perspective: 900 }}
      variants={lineContainer}
      initial="hidden"
      animate="show"
      custom={lineIndex}
      aria-hidden="true"
    >
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="inline-block overflow-hidden pb-[0.14em] align-bottom [margin-bottom:-0.14em]"
        >
          <motion.span
            className={`inline-block will-change-transform ${
              gradient
                ? "bg-[linear-gradient(100deg,hsl(var(--grad-a))_0%,hsl(var(--grad-b))_35%,hsl(var(--grad-c))_55%,hsl(var(--grad-a))_100%)] bg-[length:200%_auto] bg-clip-text text-transparent [animation:text-shimmer_6s_ease-in-out_infinite] motion-reduce:animate-none"
                : ""
            }`}
            style={{ transformOrigin: "50% 100%" }}
            variants={wordUp}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Rising particle field — canvas, GPU-cheap, reduced-motion safe     */
/* ------------------------------------------------------------------ */

function HeroParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type P = { x: number; y: number; r: number; s: number; a: number; ph: number };
    let parts: P[] = [];

    const seed = () => {
      const count = Math.min(85, Math.floor((w * h) / 26000));
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 1.5,
        s: 0.14 + Math.random() * 0.42,
        a: 0.08 + Math.random() * 0.3,
        ph: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    let t = 0;
    const tick = () => {
      t += 0.008;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.s;
        const wob = Math.sin(t * 2 + p.ph) * 0.3;
        if (p.y < -8) {
          p.y = h + 8;
          p.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(p.x + wob, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(168, 55%, 62%, ${p.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    tick();

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Hero — full-bleed cinematic (default) or split editorial (owner     */
/* theme-explorer toggle). Both share the same motion language.        */
/* ------------------------------------------------------------------ */

function useHeroLayout(): HeroLayout {
  const [layout, setLayout] = useState<HeroLayout>(() => currentHeroLayout());
  useEffect(() => {
    const on = (e: Event) => setLayout((e as CustomEvent<HeroLayout>).detail);
    window.addEventListener("jj-hero-change", on);
    return () => window.removeEventListener("jj-hero-change", on);
  }, []);
  return layout;
}

export function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const layout = useHeroLayout();

  const go = (id: string) => scrollToId(id);

  /* --- scroll dissolve: text lifts + fades, scene breathes outward --- */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const sceneOpacity = useTransform(scrollYProgress, [0, 0.92], [1, 0.2]);

  /* --- 3D camera rig: mouse tilts scene + text at different depths --- */
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 55, damping: 18, mass: 0.6 });
  const spy = useSpring(py, { stiffness: 55, damping: 18, mass: 0.6 });

  const sceneX = useTransform(spx, [-0.5, 0.5], [16, -16]);
  const sceneY = useTransform(spy, [-0.5, 0.5], [10, -10]);
  const sceneRotX = useTransform(spy, [-0.5, 0.5], [-2.2, 2.2]);
  const sceneRotY = useTransform(spx, [-0.5, 0.5], [-2.8, 2.8]);
  /* content drifts counter to the scene — parallax depth */
  const textX = useTransform(spx, [-0.5, 0.5], [-9, 9]);
  const textY = useTransform(spy, [-0.5, 0.5], [-6, 6]);
  /* glare sweep tracks the cursor */
  const glareX = useTransform(spx, [-0.5, 0.5], ["-30%", "130%"]);

  const fine =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches;

  const onMouseMove = (e: ReactMouseEvent) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onMouseLeave = () => {
    px.set(0);
    py.set(0);
  };

  /* --- magnetic CTA --- */
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  const bsx = useSpring(bx, { stiffness: 190, damping: 15 });
  const bsy = useSpring(by, { stiffness: 190, damping: 15 });

  const btnMove = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    bx.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    by.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const btnLeave = () => {
    bx.set(0);
    by.set(0);
  };

  /* --- entrance --- */
  const sceneEnter = reduce
    ? { initial: { scale: 1, opacity: 1 }, animate: { scale: 1, opacity: 1 } }
    : {
        initial: { scale: 1.16, opacity: 0.55 },
        animate: { scale: 1, opacity: 1 },
        transition: { duration: 2.4, ease: EASE_OUT_EXPO },
      };

  const fade = (delay: number) =>
    reduce
      ? { initial: { opacity: 1 }, animate: { opacity: 1 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: EASE_OUT_EXPO },
        };

  const content = (
    <>
      <motion.p
        {...fade(0.15)}
        className="inline-flex items-center gap-3 rounded-full border border-border bg-background/60 px-4 py-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground backdrop-blur sm:text-[0.75rem] sm:tracking-[0.15em]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
        Est. 1984 · Alberton, Gauteng &amp; surroundings
      </motion.p>

      <h1
        id="hero-heading"
        className="mt-7 font-display text-[2.9rem] font-bold leading-[1.05] tracking-tight text-foreground text-balance sm:text-[4rem] lg:text-[5.1rem]"
      >
        <KineticLine words={["Clean", "water,"]} lineIndex={0} />
        <KineticLine words={["engineered", "to", "last."]} lineIndex={1} gradient className="mt-1" />
      </h1>
      <span className="sr-only">Clean water, engineered to last.</span>

      <motion.p
        {...fade(1.35)}
        className="mt-7 max-w-xl text-[1.05rem] leading-relaxed text-muted-foreground"
      >
        Borehole drilling, premium pump installations and solar-powered water
        systems for homes, farms and businesses. One specialist team, from the
        first survey to lifelong maintenance. Based in Gauteng, we keep the
        whole water system — survey, drill, pump and solar — under one roof
        across Gauteng and surrounding areas.
      </motion.p>

      <motion.div {...fade(1.5)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
        <motion.button
          type="button"
          onClick={() => go("quote")}
          onMouseMove={btnMove}
          onMouseLeave={btnLeave}
          style={{ x: bsx, y: bsy }}
          className="btn-plate h-12 gap-3 px-5 text-[0.95rem] font-semibold will-change-transform"
        >
          Request a quote
          <span className="btn-chip" aria-hidden="true">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </motion.button>
        <p className="m-0 inline-flex h-12 items-center gap-2.5 rounded-lg border border-primary/25 bg-primary/[0.07] px-4 text-[0.9rem] font-medium text-foreground/85 backdrop-blur">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="jj-aqua-bg absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
            <span className="jj-aqua-bg relative inline-flex h-2.5 w-2.5 rounded-full" />
          </span>
          Available now
        </p>
      </motion.div>

      <motion.ul {...fade(1.65)} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2">
        {credentials.map((item) => (
          <li
            key={item}
            className="flex items-center gap-1.5 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-muted-foreground"
          >
            <Check className="jj-aqua-text h-3.5 w-3.5" aria-hidden="true" />
            {item}
          </li>
        ))}
      </motion.ul>
    </>
  );

  /* ============ SPLIT — editorial two-column variant ============ */
  if (layout === "split") {
    return (
      <section
        ref={sectionRef}
        id="home"
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className="relative overflow-hidden bg-background pb-20 pt-32 lg:pb-28 lg:pt-40"
        aria-labelledby="hero-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(60% 55% at 85% 8%, hsl(190 60% 22% / 0.07) 0%, transparent 70%), radial-gradient(45% 40% at 0% 60%, hsl(28 35% 42% / 0.05) 0%, transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(168 40% 50% / 0.05) 1px, transparent 1px), linear-gradient(90deg, hsl(168 40% 50% / 0.05) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 30% 45%, #000 20%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 60% at 30% 45%, #000 20%, transparent 78%)",
          }}
        />
        <HeroParticles />

        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] items-center gap-14 px-6 pb-10 sm:px-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:px-16">
          <motion.div
            className="max-w-2xl"
            style={{ x: reduce ? 0 : textX, y: reduce ? 0 : textY }}
          >
            {content}
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: EASE_OUT_EXPO }}
            className="relative will-change-transform"
            style={{
              rotateX: reduce ? 0 : sceneRotX,
              rotateY: reduce ? 0 : sceneRotY,
              transformPerspective: 1000,
            }}
          >
            <figure className="group relative rounded-[20px] bg-gradient-to-br from-white/15 via-white/5 to-cyan-300/15 p-xs shadow-[0_32px_64px_-32px_rgba(0,16,32,0.55)]">
              <div className="relative overflow-hidden rounded-[19px] bg-muted">
                <picture>
                  <source srcSet={heroBakkie.webp} type="image/webp" />
                  <img
                    src={heroBakkie.src}
                    alt={heroBakkie.alt}
                    width={heroBakkie.w}
                    height={heroBakkie.h}
                    fetchPriority="high"
                    decoding="async"
                    className="block w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </picture>
                <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-white/40" aria-hidden="true" />
                <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-white/40" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-white/40" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-white/40" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/5 to-transparent" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" aria-hidden="true" />
                {!reduce ? (
                  <motion.div
                    className="absolute inset-y-0 w-[30%] mix-blend-overlay"
                    style={{
                      x: glareX,
                      background:
                        "linear-gradient(100deg, transparent, hsl(180 60% 80% / 0.16) 50%, transparent)",
                    }}
                  />
                ) : null}
              </div>
            </figure>
            <p
              className="mt-3 text-center font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground/70"
              aria-hidden="true"
            >
              Service bakkie · insurance-approved provider
            </p>
          </motion.div>
        </div>

        <motion.button
          type="button"
          onClick={() => go("services")}
          {...fade(2.1)}
          className="group absolute bottom-7 left-1/2 z-10 -translate-x-1/2 rounded-full p-2 text-muted-foreground transition-colors hover:text-primary"
          aria-label="Scroll to services"
        >
          <ChevronDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" />
        </motion.button>
      </section>
    );
  }

  /* ============ CINEMA — full-bleed scene (default) ============ */
  return (
    <section
      ref={sectionRef}
      id="home"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="relative min-h-[100svh] overflow-hidden bg-background"
      aria-labelledby="hero-heading"
    >
      {/* ============ FULL-BLEED SCENE ============ */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 z-0"
        style={{ perspective: 1200 }}
      >
        <motion.div
          {...sceneEnter}
          className="absolute inset-0"
          style={{
            scale: sceneScale,
            opacity: sceneOpacity,
            x: reduce ? 0 : sceneX,
            y: reduce ? 0 : sceneY,
            rotateX: reduce ? 0 : sceneRotX,
            rotateY: reduce ? 0 : sceneRotY,
            transformStyle: "preserve-3d",
          }}
        >
          <picture>
            <source srcSet={heroBakkie.webp} type="image/webp" />
            <img
              src={heroBakkie.src}
              alt=""
              width={heroBakkie.w}
              height={heroBakkie.h}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[30%_center] lg:object-[48%_center] motion-reduce:object-[30%_center]"
            />
          </picture>

          {/* scrims: left text panel + bottom blend into the next section.
              The bakkie is a bright, high-contrast photo — the left panel
              scrim carries headline legibility, plus a soft global dim so
              the white bodywork never fights the type. */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(92deg, hsl(var(--hero-scrim)) 4%, hsl(var(--hero-scrim) / 0.88) 30%, hsl(var(--hero-scrim) / 0.5) 52%, hsl(var(--hero-scrim) / 0.08) 78%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{ background: "hsl(var(--background) / 0.08)" }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[46%]"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.4) 55%, hsl(var(--background)) 100%)",
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background:
                "linear-gradient(180deg, hsl(var(--background) / 0.65), transparent)",
            }}
          />

          {/* glare sweep — a light streak that follows the tilt */}
          {!reduce && (
            <motion.div
              className="absolute inset-y-0 w-[22%] mix-blend-overlay"
              style={{
                x: glareX,
                background:
                  "linear-gradient(100deg, transparent, hsl(180 60% 80% / 0.13) 50%, transparent)",
              }}
            />
          )}
        </motion.div>
      </motion.div>

      {/* blueprint grid whisper over everything */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(hsl(168 40% 50% / 0.05) 1px, transparent 1px), linear-gradient(90deg, hsl(168 40% 50% / 0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 30% 45%, #000 20%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 30% 45%, #000 20%, transparent 78%)",
        }}
      />

      {/* particles */}
      <HeroParticles />

      {/* ============ CONTENT ============ */}
      <motion.div
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col justify-center px-6 pb-28 pt-32 sm:px-10 lg:px-16 lg:pb-36"
        style={{ y: reduce ? 0 : contentY, opacity: reduce ? 1 : contentOpacity }}
      >
        <motion.div
          className="max-w-3xl"
          style={{ x: reduce ? 0 : textX, y: reduce ? 0 : textY }}
        >
          {content}
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.button
        type="button"
        onClick={() => go("services")}
        {...fade(2.1)}
        className="group absolute bottom-7 left-1/2 z-10 -translate-x-1/2 rounded-full p-2 text-muted-foreground transition-colors hover:text-primary"
        aria-label="Scroll to services"
      >
        <ChevronDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" />
      </motion.button>
    </section>
  );
}
