"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { scrollToId, gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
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
  image: string;
  alt: string;
  focal?: string;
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
    alt: "Elevated steel tank stand carrying a green storage tank with a fresh pipework trench",
    focal: "50% 32%",
  },
  {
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
  },
];

/** Draggable before/after reveal — shared by the full-width feature. */
function BeforeAfter({ aspect = "aspect-[16/10]" }: { aspect?: string }) {
  const [pos, setPos] = useState(55);
  const before = {
    src: `${base}images/work/platform-formwork.jpg`,
    alt: "Slab formwork with rebar mesh prepared for the tank platform",
  };
  const after = {
    src: `${base}images/work/tanks-passage.jpg`,
    alt: "Tanks and treatment vessels set on the finished platform",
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
      <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
        Before · slab + formwork
      </span>
      <span className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
        After · tanks + treatment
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
            y: (i % 2 === 0 ? -1 : 1) * -26,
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
            numeral="04"
            eyebrow="Field reports"
            title={<span id="projects-heading">Recent work, photographed on commissioning day.</span>}
            description="Real jobs from our own cameras — no stock photos, no renderings. What you see is what we handed over."
          />
          <p className="max-w-xs border-l-2 border-secondary/40 pl-4 text-[0.9375rem] leading-relaxed text-muted-foreground">
            Every install closes with a handover walkthrough: system settings, maintenance
            schedule and warranty.
          </p>
        </div>

        {/* ===== Full-width transformation feature ===== */}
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

        {/* ===== Four commissioned jobs ===== */}
        <div
          data-projects-grid
          className="mt-5 grid gap-5 lg:grid-cols-2"
        >
          {projects.map((project) => (
            <article
              key={project.title}
              data-card
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card will-change-transform"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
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
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{project.summary}</p>

                <dl className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3">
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

                <div className="mt-5 flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
                  <p className="break-words text-sm font-medium leading-relaxed text-foreground/80">
                    {project.outcome}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border px-6 py-3.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
                <span>
                  Report {String(projects.indexOf(project) + 1).padStart(2, "0")} · {project.date}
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
