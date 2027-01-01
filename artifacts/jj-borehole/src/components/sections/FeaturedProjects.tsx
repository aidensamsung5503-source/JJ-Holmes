"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { scrollToId, gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { workPhotos } from "@/lib/work-photos";
import { useGSAP } from "@gsap/react";
import "@/styles/dossier.css";

const base = import.meta.env.BASE_URL;

/**
 * Our work — ONE editorial section in two registers:
 *  1. the lead transformation + field reports on a 12-col grid with
 *     varied spans (lead report wide, supporting reports narrow),
 *  2. the proof wall — a horizontal contact-sheet strip of every real
 *     job photo, lightbox on click (Esc closes, ←/→ browse, focus returns
 *     to the opening tile).
 * Photos come from the graded set in public/images/work (see
 * scripts/grade-photos.mjs). Captions and stats stay strictly within what
 * the photos actually show: no invented depths, yields or client names.
 */
type Metric = [label: string, value: string];

type Project = {
  type: string;
  title: string;
  summary: string;
  metrics: Metric[];
  outcome: string;
  date: string;
  footerRight: string;
  image: string;
  alt: string;
  focal?: string;
  /** editorial placement on the 12-col grid */
  span: string;
  /** photo crop for this slot — wide slots crop landscape, narrow stay tall */
  aspect: string;
  /** wide slots carry a 3-up metric grid; narrow slots stack label/value rows */
  metricsWide: boolean;
};

const projects: Project[] = [
  {
    // Report 01 — lead report slot (wide)
    type: "Pump installation",
    title: "Booster & pressure line",
    summary:
      "Tank-fed booster set with pressure control, inline filtration and a copper manifold feeding the property.",
    metrics: [
      ["Set", "Booster + filtration"],
      ["Control", "Pressure switch + gauge"],
      ["State", "Commissioned"],
    ],
    outcome: "Labelled valves, a gauge the owner can read at a glance, and no mess left behind.",
    date: "Dec 2026",
    footerRight: "Handover walkthrough done",
    image: `${base}images/work/booster-line.jpg`,
    alt: "Booster pump with pressure controller and gauge, blue filter housing and copper manifold feeding black distribution piping",
    focal: "50% 38%",
    span: "lg:col-span-7",
    aspect: "aspect-[4/3]",
    metricsWide: true,
  },
  {
    // Report 02 — narrow slot
    type: "Electrical protection",
    title: "iPROTECT + DB rebuild",
    summary:
      "Pump-protection controller and distribution board rebuilt on one wall — dry-run, surge and overload protection in a single glance.",
    metrics: [
      ["Protection", "Dry-run · surge"],
      ["Hardware", "iPROTECT X"],
      ["State", "Commissioned"],
    ],
    outcome: "The pump can no longer run itself dry — the controller handles that.",
    date: "Dec 2026",
    footerRight: "Protection-first install",
    image: `${base}images/work/iprotect-db.jpg`,
    alt: "Wall-mounted iPROTECT pump-protection controller and distribution board on one wall, above blue and grey pipework",
    focal: "50% 30%",
    span: "lg:col-span-5",
    aspect: "aspect-[5/6]",
    metricsWide: false,
  },
  {
    // Report 03 — narrow slot, row two opens mirrored
    type: "Repairs & maintenance",
    title: "Pump retrieval & refit",
    summary:
      "A-frame and chain hoist rigged over the wellhead — pump out, serviced and back down the hole without touching the casing.",
    metrics: [
      ["Rig", "A-frame + hoist"],
      ["Access", "Wellhead plinth"],
      ["State", "Back in service"],
    ],
    outcome: "Old pump out, refit done, site left clean.",
    date: "Dec 2026",
    footerRight: "Retrieval rig on site",
    image: `${base}images/work/pump-retrieval.jpg`,
    alt: "A-frame tripod with chain hoist rigged over a borehole wellhead on a concrete plinth",
    focal: "50% 42%",
    span: "lg:col-span-5",
    aspect: "aspect-[5/6]",
    metricsWide: false,
  },
  {
    // Report 04 — wide slot closes the grid
    type: "Water storage",
    title: "Elevated tank stand",
    summary:
      "Steel stand raising the tank for gravity pressure — pipework trenched, routed and connected in the same visit.",
    metrics: [
      ["Structure", "Steel stand"],
      ["Feed", "Gravity + booster"],
      ["State", "Commissioned"],
    ],
    outcome: "Pressure at the taps without a pump running every time.",
    date: "Dec 2026",
    footerRight: "Trench routed clean",
    image: `${base}images/work/tank-tower.jpg`,
    alt: "Elevated steel tank stand carrying a green storage tank, with a fresh pipework trench across the lawn",
    focal: "50% 32%",
    span: "lg:col-span-7",
    aspect: "aspect-[4/3]",
    metricsWide: true,
  },
];

/** Draggable before/after reveal — the section's lead feature. */
function BeforeAfter({ aspect = "aspect-[16/10]" }: { aspect?: string }) {
  const [pos, setPos] = useState(55);
  const before = {
    src: `${base}images/work/platform-formwork.jpg`,
    alt: "Slab formwork with rebar mesh and spacers prepared for the tank platform",
  };
  const after = {
    src: `${base}images/work/tanks-passage.jpg`,
    alt: "Two storage tanks and a bank of blue treatment vessels set on the finished platform, booster pump at the foreground",
    focal: "50% 55%",
  };
  return (
    <div className={`ba-slider relative ${aspect} overflow-hidden`}>
      {/* bottom layer: after */}
      <img
        src={after.src}
        alt={after.alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: after.focal ?? "50% 50%" }}
      />
      {/* top layer: before, revealed from the left */}
      <img
        src={before.src}
        alt={before.alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-y-0 w-0.5 bg-white/80"
        style={{ left: `${pos}%` }}
      />
      {/* Short labels on small screens so the two chips never overlap. */}
      <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
        <span className="sm:hidden">Before</span>
        <span className="hidden sm:inline">Before · slab + formwork</span>
      </span>
      <span className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
        <span className="sm:hidden">After</span>
        <span className="hidden sm:inline">After · tanks + treatment</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Reveal before and after"
        className="absolute inset-x-5 bottom-4 w-[calc(100%-2.5rem)]"
      />
    </div>
  );
}

export function FeaturedProjects() {
  const root = useRef<HTMLElement>(null);

  /* ---- proof-wall strip + lightbox state ---- */
  const railRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  /* Arrow buttons enable/disable at the rail's ends. setState bails out
     when the value is unchanged, so this stays cheap while scrolling. */
  const syncArrows = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    setCanPrev(rail.scrollLeft > 4);
    setCanNext(rail.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    syncArrows();
    rail.addEventListener("scroll", syncArrows, { passive: true });
    window.addEventListener("resize", syncArrows);
    return () => {
      rail.removeEventListener("scroll", syncArrows);
      window.removeEventListener("resize", syncArrows);
    };
  }, [syncArrows]);

  /* ---- darkroom develop (dossier.css) ----
     Field photos sit unexposed (grayscale + slight brightness dip) until
     ~20% of the frame enters the viewport; then they develop to full
     colour over 700ms — once, never re-triggered. The before/after
     slider is excluded (it must stay truthful) and the lightbox portal
     image is a separate element, so it always renders full colour. */
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const prints = Array.from(section.querySelectorAll<HTMLElement>("[data-develop]"));
    if (!prints.length) return;

    if (prefersReducedMotion()) {
      prints.forEach((el) => el.classList.add("is-developed"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-developed");
          io.unobserve(entry.target); // once: true — no re-trigger
        }
      },
      { threshold: 0.2 },
    );
    prints.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const scrollRail = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: dir * rail.clientWidth * 0.85,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  /* Lock page scroll (incl. Lenis) while the lightbox is open. */
  useEffect(() => {
    if (open === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = prev;
      openerRef.current?.focus();
    };
  }, [open]);

  /* Keyboard navigation while the lightbox is open. */
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % workPhotos.length));
      if (e.key === "ArrowLeft")
        setOpen((o) => (o === null ? o : (o - 1 + workPhotos.length) % workPhotos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = open === null ? null : workPhotos[open];

  /* Reports: cards rise in staggered, then drift at slightly different
     rates while scrolling — a quiet depth parallax across the grid. */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const grid = root.current?.querySelector("[data-projects-grid]");
      const cards = grid?.querySelectorAll("[data-card]");
      if (!cards?.length) return;

      gsap.set(cards, { opacity: 0, y: 20 });
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: grid, start: "top 82%", once: true },
      });

      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 0 },
          {
            y: (i % 2 === 0 ? -1 : 1) * -22,
            ease: "none",
            scrollTrigger: {
              trigger: grid,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });
    },
    { scope: root },
  );

  /* Proof band: header and tiles rise once as the band enters. */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const band = root.current?.querySelector("[data-proof-band]");
      if (!band) return;
      const head = band.querySelector("[data-strip-head]");
      const tiles = band.querySelectorAll("[data-strip-tile]");
      if (head) gsap.set(head, { opacity: 0, y: 14 });
      if (tiles.length) gsap.set(tiles, { opacity: 0, y: 18 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: band, start: "top 88%", once: true },
      });
      if (head)
        tl.to(head, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "expo.out",
          clearProps: "transform,opacity",
        });
      if (tiles.length)
        tl.to(
          tiles,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "expo.out",
            stagger: 0.05,
            clearProps: "transform,opacity",
          },
          "-=0.3",
        );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="projects"
      className="bg-background py-20 lg:py-28"
      aria-labelledby="projects-heading"
    >
      <div className="section-container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            numeral="03"
            eyebrow="Field reports"
            title={<span id="projects-heading">Our work, photographed on commissioning day.</span>}
            description="Real jobs from our own cameras — no stock photos, no renderings. What you see is what we handed over."
          />
          <p className="max-w-xs border-l-2 border-secondary/40 pl-4 text-[0.9375rem] leading-relaxed text-muted-foreground">
            Every install closes with a handover walkthrough: system settings, maintenance
            schedule and warranty.
          </p>
        </div>

        {/* ===== Lead: one site, two stages (drag to compare) ===== */}
        <div data-transformation className="mt-12">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <BeforeAfter aspect="aspect-[16/10] lg:aspect-[12/5]" />
            <div className="flex flex-col gap-2 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-sm font-medium text-foreground/85">
                One site, two stages — the platform is poured and cured, then the tanks,
                treatment line and booster go on top.
              </p>
              <p className="shrink-0 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
                Ground-up install · drag to compare
              </p>
            </div>
          </div>
        </div>

        {/* ===== Field reports: varied editorial spans, not uniform tiles ===== */}
        <div data-projects-grid className="mt-6 grid gap-5 lg:grid-cols-12">
          {projects.map((project) => (
            <article
              key={project.title}
              data-card
              className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card will-change-transform ${project.span}`}
            >
              <div data-develop className={`relative overflow-hidden ${project.aspect}`}>
                <img
                  src={project.image}
                  alt={project.alt}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  style={{ objectPosition: project.focal ?? "50% 50%" }}
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-secondary">
                  {project.type}
                </span>

                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground">
                  {project.title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground lg:pb-6">{project.summary}</p>

                {project.metricsWide ? (
                  <dl className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3 lg:mt-auto">
                    {project.metrics.map(([label, value]) => (
                      <div key={label}>
                        <dt className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
                          {label}
                        </dt>
                        <dd className="mt-1 font-display text-[0.95rem] font-bold leading-tight text-foreground">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <dl className="mt-6 flex flex-col gap-2 rounded-xl bg-muted/50 p-3 lg:mt-auto">
                    {project.metrics.map(([label, value]) => (
                      <div key={label} className="flex items-baseline justify-between gap-3">
                        <dt className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
                          {label}
                        </dt>
                        <dd className="text-right font-display text-[0.95rem] font-bold leading-tight text-foreground">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-5 flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
                  <p className="break-words text-sm font-medium leading-relaxed text-foreground/80">
                    {project.outcome}
                  </p>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-border px-6 py-3.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
                <span>
                  Report {String(projects.indexOf(project) + 1).padStart(2, "0")} · {project.date}
                </span>
                <span className="text-right">{project.footerRight}</span>
              </div>
            </article>
          ))}
        </div>

        {/* ===== Proof wall: every frame in one horizontal band ===== */}
        <div
          id="gallery"
          role="region"
          aria-label="Proof wall — every job photo"
          data-proof-band
          className="mt-16 border-t border-border pt-8 lg:mt-24"
        >
          <div data-strip-head className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-md">
              <p className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-secondary">
                <span className="h-px w-8 bg-secondary/50" aria-hidden="true" />
                Proof wall — straight from the field
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Real jobs, photographed on commissioning day. Click any photo for the full view.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground">
                {workPhotos.length} photographs
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  disabled={!canPrev}
                  aria-label="Scroll strip back"
                  className="rounded-lg border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  disabled={!canNext}
                  aria-label="Scroll strip forward"
                  className="rounded-lg border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Contact-sheet rail: each tile keeps its natural aspect, so the
              strip reads as varied widths, not uniform tiles. Lenis is kept
              out so native drag/trackpad panning works. */}
          <div
            ref={railRef}
            data-lenis-prevent
            tabIndex={0}
            aria-label="Photo strip, scrolls horizontally"
            className="mt-6 flex h-[11.5rem] snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [overscroll-behavior-x:contain] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary/60 sm:h-[17rem] lg:h-[19rem]"
            style={{
              scrollPaddingLeft: "1.75rem",
              scrollPaddingRight: "1.75rem",
              maskImage:
                "linear-gradient(to right, transparent 0, black 28px, black calc(100% - 28px), transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0, black 28px, black calc(100% - 28px), transparent 100%)",
            }}
          >
            {workPhotos.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                data-strip-tile
                data-develop
                onClick={(e) => {
                  openerRef.current = e.currentTarget;
                  setOpen(i);
                }}
                aria-label={`${photo.caption} — open full view`}
                className="group relative h-full w-auto shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
              >
                <picture>
                  {photo.webp && <source srcSet={photo.webp} type="image/webp" />}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    width={photo.w}
                    height={photo.h}
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    style={{ objectPosition: photo.focal ?? "50% 50%" }}
                  />
                </picture>
                <span
                  aria-hidden="true"
                  className="absolute left-2.5 top-2.5 z-[2] rounded-full bg-black/55 px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.12em] text-white/90 backdrop-blur-sm"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-10 text-left font-mono text-[0.72rem] uppercase tracking-[0.14em] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] opacity-0 transition duration-300 group-hover:opacity-100">
                  {photo.caption}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Want outcomes like these? Start with a site assessment.
          </p>
          <button
            type="button"
            onClick={() => scrollToId("quote")}
            className="btn-primary h-11 gap-2 px-5 text-sm"
          >
            Request a site assessment
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {current &&
        /* Portal to <body>: glass.css gives every section z-10 (a stacking
           context), which would trap the dialog under the fixed navbar —
           at body level z-[90] sits above it, like the app's radix dialogs. */
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={current.caption}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-background/95 p-4 backdrop-blur-sm lg:p-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(null);
            }}
          >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Close gallery view"
            className="absolute right-4 top-4 rounded-full border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40 lg:right-8 lg:top-8"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <picture>
            {current.webp && <source srcSet={current.webp} type="image/webp" />}
            <img
              src={current.src}
              alt={current.alt}
              className="max-h-[72svh] w-auto max-w-[94vw] rounded-xl border border-border object-contain shadow-2xl lg:max-h-[78svh]"
            />
          </picture>

          <div className="mt-5 flex w-full max-w-3xl items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setOpen((o) => (o === null ? o : (o - 1 + workPhotos.length) % workPhotos.length))}
              aria-label="Previous photo"
              className="rounded-full border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 text-center">
              <p className="text-sm font-medium leading-snug text-foreground">{current.caption}</p>
              <p className="mt-1 font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground">
                {String((open ?? 0) + 1).padStart(2, "0")} / {String(workPhotos.length).padStart(2, "0")} · Esc to close · ←/→ to browse
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => (o === null ? o : (o + 1) % workPhotos.length))}
              aria-label="Next photo"
              className="rounded-full border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
