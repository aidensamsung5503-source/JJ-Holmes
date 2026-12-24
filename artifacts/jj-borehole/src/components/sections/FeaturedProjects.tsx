"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { scrollToId, gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useSiteLayout } from "@/lib/theme-explorer";
import { useGSAP } from "@gsap/react";

const base = import.meta.env.BASE_URL;

/**
 * Field reports — real jobs photographed on commissioning day.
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
  image?: string;
  alt?: string;
  focal?: string;
  /** before/after slider pair (overrides image) */
  before?: { src: string; alt: string };
  after?: { src: string; alt: string; focal?: string };
};

const projects: Project[] = [
  {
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
    alt: "Booster pump with pressure controller, blue filter housing and copper manifold",
    focal: "50% 38%",
  },
  {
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
    alt: "iPROTECT controller and distribution board mounted on a wall above blue pipework",
    focal: "50% 30%",
  },
  {
    type: "Ground-up install",
    title: "From slab to system",
    summary:
      "Platform first, then tanks, treatment and booster on top — one site, staged properly, no shortcuts.",
    metrics: [
      ["Stage 1", "Slab + formwork"],
      ["Stage 2", "Tanks + treatment"],
      ["State", "Commissioned"],
    ],
    outcome: "Two visits, one finished water system.",
    date: "Dec 2026",
    footerRight: "Same site, two stages",
    before: {
      src: `${base}images/work/platform-formwork.jpg`,
      alt: "Slab formwork with rebar mesh prepared for the tank platform",
    },
    after: {
      src: `${base}images/work/tanks-passage.jpg`,
      alt: "Tanks and treatment vessels set on the finished platform",
      focal: "50% 55%",
    },
  },
];

/** Draggable before/after reveal inside a card. */
function BeforeAfter({ before, after }: { before: Project["before"]; after: Project["after"] }) {
  const [pos, setPos] = useState(55);
  if (!before || !after) return null;
  return (
    <div className="ba-slider relative aspect-[16/10] overflow-hidden">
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
      <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-white">
        Before
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-white">
        After
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Reveal before and after"
        className="absolute inset-x-4 bottom-3 w-[calc(100%-2rem)]"
      />
    </div>
  );
}

export function FeaturedProjects() {
  const root = useRef<HTMLElement>(null);
  const bento = useSiteLayout() === "bento";

  // Cards rise in staggered, then drift at slightly different rates while
  // scrolling — a quiet depth parallax across the grid.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const grid = root.current?.querySelector("[data-projects-grid]");
      const cards = grid?.querySelectorAll("[data-card]");
      if (!cards?.length) return;

      gsap.set(cards, { opacity: 0, y: 40 });
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.11,
        ease: "expo.out",
        scrollTrigger: { trigger: grid, start: "top 82%", once: true },
      });

      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 0 },
          {
            y: (i - 1) * -34,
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
            eyebrow="Field reports"
            title={<span id="projects-heading">Recent work, photographed on commissioning day.</span>}
            description="Real jobs from our own cameras — no stock photos, no renderings. What you see is what we handed over."
          />
          <p className="max-w-xs border-l-2 border-secondary/40 pl-4 text-sm leading-relaxed text-muted-foreground">
            Every install closes with a handover walkthrough: system settings, maintenance
            schedule and warranty.
          </p>
        </div>

        <div
          data-projects-grid
          className={
            bento
              ? "mt-12 grid gap-5 lg:grid-cols-2 lg:grid-rows-2"
              : "mt-12 grid gap-5 lg:grid-cols-3"
          }
        >
          {projects.map((project, index) => (
            <article
              key={project.title}
              data-card
              className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-card will-change-transform ${
                bento && index === 0 ? "lg:row-span-2" : ""
              }`}
            >
              {/* Photo — fixed area on regular cards, flexible on the tall bento card */}
              {project.before && project.after ? (
                <BeforeAfter before={project.before} after={project.after} />
              ) : project.image ? (
                bento && index === 0 ? (
                  <div className="relative min-h-[280px] flex-1 overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.alt}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      style={{ objectPosition: project.focal ?? "50% 50%" }}
                    />
                  </div>
                ) : (
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.alt}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      style={{ objectPosition: project.focal ?? "50% 50%" }}
                    />
                  </div>
                )
              ) : null}

              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-secondary">
                  {project.type}
                </span>

                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

                <dl className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3">
                  {project.metrics.map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-muted-foreground">
                        {label}
                      </dt>
                      <dd className="mt-1 font-display text-[0.95rem] font-bold leading-tight text-foreground">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
                  <p className="break-words text-sm font-medium leading-relaxed text-foreground/80">
                    {project.outcome}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border px-6 py-3.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
                <span>
                  Report {String(index + 1).padStart(2, "0")} · {project.date}
                </span>
                <span className="text-right">{project.footerRight}</span>
              </div>
            </article>
          ))}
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
    </section>
  );
}
