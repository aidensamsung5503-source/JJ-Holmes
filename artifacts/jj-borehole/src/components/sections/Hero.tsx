"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useMotionValue, useSpring, type Variants } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { scrollToId } from "@/lib/smooth-scroll";

/* The 3D cutaway ships as its own lazy chunk — the main bundle stays lean
   and the scene code only downloads when the hero actually renders. */
const BoreholeScene = lazy(() =>
  import("@/components/three/BoreholeScene").then((m) => ({ default: m.BoreholeScene })),
);

const base = import.meta.env.BASE_URL;

const credentials = ["SABS 10299", "SANS 241", "DWS registered", "CIDB Grade 4"];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Headline — words rise out of a mask with 3D rotation + focus        */
/* ------------------------------------------------------------------ */

const lineContainer: Variants = {
  hidden: {},
  show: (i: number) => ({
    transition: { staggerChildren: 0.085, delayChildren: 0.75 + i * 0.24 },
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
/* 3D cutaway panel — lazy scene, frameloop gated by visibility,        */
/* static diagram fallback on small screens / no WebGL / reduced motion */
/* ------------------------------------------------------------------ */

function canHero3D() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 760px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    typeof WebGLRenderingContext !== "undefined"
  );
}

function HeroScenePanel({ entered }: { entered: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ok3D] = useState(canHero3D);

  /* pause the frameloop whenever the panel leaves the viewport */
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "120px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!ok3D) {
    /* static fallback — the real system diagram, framed like the 3D panel.
        The labelled diagram must never be cropped: contain, centred. */
    return (
      <figure className="group relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-white/12 via-white/5 to-cyan-300/10 p-px shadow-[0_36px_80px_-36px_rgba(0,10,30,0.7)]">
        <img
          src={`${base}images/full-borehole-setup.jpg`}
          alt="Borehole cross-section: solar array, controller, wellhead, filtration and tank above ground; casing, submersible pump and aquifer below"
          width={1600}
          height={654}
          loading="lazy"
          decoding="async"
          className="max-h-full w-full object-contain"
        />
        <CornerTicks />
      </figure>
    );
  }

  return (
    <div
      ref={ref}
      className="relative h-full w-full overflow-hidden rounded-2xl bg-gradient-to-br from-white/12 via-white/5 to-cyan-300/10 p-px shadow-[0_36px_80px_-36px_rgba(0,10,30,0.7)]"
    >
      <div className="relative h-full w-full overflow-hidden rounded-[15px] bg-[hsl(240_34%_6%)]">
        <Suspense fallback={null}>
          <BoreholeScene mode="inspector" gold active={entered && visible} />
        </Suspense>
        {/* soft inner vignette so the canvas melts into the frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 40%, transparent 55%, hsl(240 34% 5% / 0.55) 100%)",
          }}
        />
        <CornerTicks />
      </div>
    </div>
  );
}

function CornerTicks() {
  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 z-10 h-5 w-5 border-l border-t border-white/35" />
      <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 z-10 h-5 w-5 border-r border-t border-white/35" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-10 h-5 w-5 border-b border-l border-white/35" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-10 h-5 w-5 border-b border-r border-white/35" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hero — asymmetric cinematic: text left, geological cutaway right     */
/* ------------------------------------------------------------------ */

export function Hero() {
  const reduce = useReducedMotion();

  const go = (id: string) => scrollToId(id);

  /* entrance choreography — scene builds first, then type, then actions */
  const fade = (delay: number) =>
    reduce
      ? { initial: { opacity: 1 }, animate: { opacity: 1 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: EASE_OUT_EXPO },
        };

  const sceneEnter = reduce
    ? { initial: { opacity: 1, scale: 1 }, animate: { opacity: 1, scale: 1 } }
    : {
        initial: { opacity: 0, scale: 0.97, y: 24 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 1.6, ease: EASE_OUT_EXPO },
      };

  /* --- magnetic primary CTA (pointer-fine only) --- */
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  const bsx = useSpring(bx, { stiffness: 190, damping: 15 });
  const bsy = useSpring(by, { stiffness: 190, damping: 15 });
  const fine =
    typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
  const btnMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    bx.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    by.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const btnLeave = () => {
    bx.set(0);
    by.set(0);
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-transparent pb-14 pt-32 lg:pb-16 lg:pt-36"
      aria-labelledby="hero-heading"
    >
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-12 px-6 sm:px-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:px-16">
        {/* ---------------- left: the promise ---------------- */}
        <div className="max-w-2xl">
          <motion.p
            {...fade(0.4)}
            className="inline-flex items-center gap-3 rounded-full border border-border bg-background/60 px-4 py-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground backdrop-blur sm:text-[0.75rem] sm:tracking-[0.15em]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
            Est. 1984 · Alberton, Gauteng &amp; surroundings
          </motion.p>

          <h1
            id="hero-heading"
            className="mt-7 font-display text-[3.1rem] font-bold leading-[0.98] tracking-tight text-foreground sm:text-[4.4rem] lg:text-[5.4rem]"
          >
            <KineticLine words={["Water."]} lineIndex={0} className="text-[3.4rem] sm:text-[4.9rem] lg:text-[6.2rem]" />
            <KineticLine words={["Engineered."]} lineIndex={1} className="text-[3.4rem] sm:text-[4.9rem] lg:text-[6.2rem]" />
            <span className={`mt-2 block ${reduce ? "" : "overflow-hidden pb-[0.12em] [margin-bottom:-0.12em]"}`}>
              <motion.span
                {...(reduce
                  ? { initial: { opacity: 1 }, animate: { opacity: 1 }, transition: { duration: 0 } }
                  : {
                      initial: { opacity: 0, y: "60%", rotateX: -60 },
                      animate: { opacity: 1, y: "0%", rotateX: 0 },
                      transition: { duration: 1.1, delay: 1.35, ease: EASE_OUT_EXPO },
                    })}
                className="font-serif-accent block bg-[linear-gradient(100deg,hsl(var(--grad-a))_0%,hsl(var(--grad-b))_35%,hsl(var(--grad-c))_55%,hsl(var(--grad-a))_100%)] bg-[length:200%_auto] bg-clip-text text-transparent will-change-transform [animation:text-shimmer_6s_ease-in-out_infinite] motion-reduce:animate-none"
                style={{ fontSize: "clamp(3.6rem, 7.2vw, 7rem)", transformOrigin: "50% 100%" }}
                aria-hidden="true"
              >
                to go deeper.
              </motion.span>
            </span>
          </h1>
          <span className="sr-only">Water. Engineered. To go deeper.</span>

          <motion.p
            {...fade(1.55)}
            className="mt-7 max-w-xl text-[1.05rem] leading-relaxed text-muted-foreground"
          >
            Complete borehole drilling, pump installations, solar water systems
            and specialist maintenance, engineered around your site.
          </motion.p>

          <motion.div {...fade(1.75)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <motion.button
              type="button"
              onClick={() => go("quote")}
              onMouseMove={btnMove}
              onMouseLeave={btnLeave}
              style={{ x: bsx, y: bsy }}
              className="btn-primary h-12 gap-3 px-6 text-[0.95rem] will-change-transform"
            >
              Get a borehole quote
              <span className="btn-chip" aria-hidden="true">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </motion.button>
            <button
              type="button"
              onClick={() => go("system")}
              className="btn-outline h-12 gap-2 px-5 text-[0.95rem]"
            >
              Explore our system
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </motion.div>

          <motion.ul {...fade(1.95)} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2">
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
        </div>

        {/* ---------------- right: the geological cutaway ---------------- */}
        <motion.div
          {...sceneEnter}
          className="relative h-[54vh] min-h-[380px] lg:h-[640px]"
        >
          <HeroScenePanel entered={!reduce} />
        </motion.div>
      </div>

      {/* ---------------- bottom information strip ---------------- */}
      <motion.div {...fade(2.2)} className="mx-auto mt-12 w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <dl className="grid grid-cols-1 gap-3 border-t border-border pt-5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground sm:grid-cols-3">
          {[
            { value: "1984", label: "Established", data: true },
            { value: "9,700+", label: "Boreholes completed", data: true },
            { value: "Alberton", label: "Gauteng & surrounding areas", data: false },
          ].map(({ value, label, data }) => (
            <div key={label} className="flex items-baseline gap-3">
              <dt
                className={`font-display text-lg font-bold tracking-tight text-foreground ${
                  data ? "jj-aqua-text" : ""
                }`}
              >
                {value}
              </dt>
              <dd>— {label}</dd>
            </div>
          ))}
        </dl>
      </motion.div>

      {/* ---------------- scroll invitation ---------------- */}
      {/* A right-edge depth rail that lives in the outer gutter — clear of
          the info strip and the scene panel. It is a real control (jumps to
          the chapters), not dead decoration, and freezes under reduced
          motion as a static filled rail. */}
      <button
        type="button"
        onClick={() => go("chapters")}
        aria-label="Scroll to descend into the borehole chapters"
        className="group absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-full py-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-secondary/60 lg:flex"
      >
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.34em] text-muted-foreground/70 transition-colors duration-300 group-hover:text-foreground [writing-mode:vertical-rl]">
          Scroll to descend
        </span>
        <span aria-hidden="true" className="relative block h-24 w-px bg-white/15">
          <span
            className="jj-aqua-bg absolute inset-0 origin-top"
            style={reduce ? undefined : { animation: "jj-cue-fill 2.4s cubic-bezier(0.16,1,0.3,1) infinite" }}
          />
          <svg
            viewBox="0 0 10 6"
            className="jj-aqua-text absolute left-1/2 top-0 h-[6px] w-[10px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            style={reduce ? { transform: "translate(-50%, 44px)" } : { animation: "jj-cue-drop 2.4s cubic-bezier(0.16,1,0.3,1) infinite" }}
          >
            <path d="M1 1l4 4 4-4" />
          </svg>
        </span>
      </button>
      <style>{`
        @keyframes jj-cue-fill {
          0% { transform: scaleY(0); opacity: 0; }
          16% { opacity: 1; }
          68% { transform: scaleY(1); opacity: 1; }
          100% { transform: scaleY(1); opacity: 0; }
        }
        @keyframes jj-cue-drop {
          0% { transform: translate(-50%, -8px); opacity: 0; }
          20% { opacity: 1; }
          66% { transform: translate(-50%, 90px); opacity: 1; }
          100% { transform: translate(-50%, 96px); opacity: 0; }
        }
      `}</style>
    </section>
  );
}
