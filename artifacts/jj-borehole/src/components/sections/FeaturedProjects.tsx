"use client";

import { useRef } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { scrollToId, gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useSiteLayout } from "@/lib/theme-explorer";
import { useGSAP } from "@gsap/react";

const projects = [
  {
    type: "Luxury residential",
    location: "Sandton, Gauteng",
    title: "Sandton Estate",
    summary: "Deep water table, collapsing formations, and a client who wanted silence and no grid reliance.",
    depth: "280 m",
    yield: "18 m³/h",
    power: "Solar · 8 kW",
    outcome: "Silent, off-grid supply at 3.5 bar with zero municipal dependency.",
    duration: "4 days",
    date: "Jan 2024",
    accent: "hsl(190 60% 22%)",
  },
  {
    type: "Agricultural",
    location: "Beaufort West, Western Cape",
    title: "Karoo Farm",
    summary: "No grid access, a saline aquifer, and a centre-pivot that could not afford downtime.",
    depth: "180 m",
    yield: "45 m³/h",
    power: "Solar · 22 kW",
    outcome: "45 m³/h sustained through 10-hour irrigation cycles, 100% solar.",
    duration: "6 days",
    date: "Mar 2024",
    accent: "hsl(28 45% 42%)",
  },
  {
    type: "Commercial",
    location: "Pretoria Central, Gauteng",
    title: "Pretoria CBD Tower",
    summary: "A constrained urban site, a basement plant room and strict noise limits on an existing borehole.",
    depth: "150 m",
    yield: "25 m³/h",
    power: "Grid · VSD",
    outcome: "25 m³/h at 6 bar constant pressure across 22 floors, below 35 dB(A).",
    duration: "3 days",
    date: "Nov 2023",
    accent: "hsl(190 45% 35%)",
  },
];

export function FeaturedProjects() {
  const root = useRef<HTMLElement>(null);
  const bento = useSiteLayout() === "bento";

  // Cards rise in staggered, then drift at slightly different rates while
  // scrolling — a quiet depth parallax across the three columns.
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
            title={<span id="projects-heading">Commissioned systems, documented outcomes.</span>}
            description="Three representative installations. Real depths, tested yields and clients who can vouch for them."
          />
          <p className="max-w-xs border-l-2 border-secondary/40 pl-4 text-sm leading-relaxed text-muted-foreground">
            Every project closes with a digital handover pack: borehole log, yield certificate,
            pump curve and warranty.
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
              className={`flex flex-col overflow-hidden rounded-2xl border border-border bg-card will-change-transform ${
                bento && index === 0 ? "lg:row-span-2" : ""
              }`}
              style={{ borderTopColor: project.accent, borderTopWidth: 3 }}
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-secondary">
                    {project.type}
                  </span>
                  <span className="flex min-w-0 items-center gap-1 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="break-words">{project.location}</span>
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>

                <dl className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3">
                  {[
                    { label: "Depth", value: project.depth },
                    { label: "Yield", value: project.yield },
                    { label: "Power", value: project.power },
                  ].map((metric) => (
                    <div key={metric.label}>
                      <dt className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-muted-foreground">
                        {metric.label}
                      </dt>
                      <dd className="mt-1 font-display text-[0.95rem] font-bold leading-tight text-foreground">
                        {metric.value}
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
                <span>{project.duration} on site</span>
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
