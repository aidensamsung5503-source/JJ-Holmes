"use client";

import { useRef } from "react";
import {
  ArrowRight,
  Droplets,
  Gauge,
  Layers,
  Sun,
  Waves,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { scrollToId, gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useSiteLayout } from "@/lib/theme-explorer";
import { useGSAP } from "@gsap/react";

type Service = {
  title: string;
  description: string;
  icon: LucideIcon;
  tags: string[];
  image?: string;
  imageAlt?: string;
  focal?: string;
};

const services: Service[] = [
  {
    title: "Borehole Drilling",
    description:
      "Geophysical siting, rotary and DTH drilling, SABS casing and certified yield testing.",
    icon: Droplets,
    tags: ["Rotary & DTH", "SABS casing", "Yield certified"],
  },
  {
    title: "Pump Installation",
    description:
      "Grundfos, Lorentz and DAB systems sized to your duty point, with VSD control and a clean install.",
    icon: Wrench,
    tags: ["Submersible & surface", "Constant pressure", "Manufacturer warranties"],
  },
  {
    title: "Solar Pump Systems",
    description:
      "Off-grid water security with MPPT controllers and battery or tank storage sized to your demand.",
    icon: Sun,
    tags: ["Zero grid cost", "High-efficiency MPPT", "Hybrid ready"],
  },
  {
    title: "Borehole Testing",
    description:
      "Step-drawdown, constant-rate and recovery testing with certificates accepted by banks and insurers.",
    icon: Gauge,
    tags: ["SANS 10299", "48-hour report", "5-year validity"],
  },
  {
    title: "Repairs & Maintenance",
    description:
      "Emergency response, motor rewinds, filtration upgrades and annual service contracts.",
    icon: Waves,
    tags: ["Emergency callouts", "All brands"],
  },
  {
    title: "Water Tank Supply",
    description:
      "JoJo, SBS and custom steel tanks with booster pumps, filtration and level monitoring.",
    icon: Layers,
    tags: ["5,000–500,000 L", "Booster sets", "Level monitoring"],
  },
];

export function Services() {
  const root = useRef<HTMLElement>(null);
  const bento = useSiteLayout() === "bento";

  /* bento spans: wide feature cards first, then a mixed row, full-width closer */
  const spans = bento
    ? ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-6"]
    : ["", "", "", "", "", ""];

  // Cards flip up out of the grid in sequence as the section enters view.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = root.current?.querySelectorAll("#services [data-card]");
      const grid = root.current?.querySelector(".grid.gap-5");
      if (!cards?.length || !grid) return;

      gsap.set(cards, { opacity: 0, y: 34, rotateX: -14, transformPerspective: 900 });
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: { trigger: grid, start: "top 82%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="services"
      className="bg-background py-20 lg:py-28"
      aria-labelledby="services-heading"
    >
      <div className="section-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Core disciplines"
            title={
              <span id="services-heading">
                One team for the whole water system.
              </span>
            }
            description="Six specialised disciplines, delivered end to end. No subcontractors, no handovers — just one accountable team from survey to service."
          />
          <button
            type="button"
            onClick={() => scrollToId("quote")}
            className="btn-outline h-11 shrink-0 gap-2 px-5 text-sm"
          >
            Request an assessment
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <span className="badge badge-primary font-mono text-[0.72rem] uppercase tracking-[0.14em]">
            Core · Gauteng — Full Service
          </span>
          <span className="badge badge-secondary font-mono text-[0.72rem] uppercase tracking-[0.14em]">
            Extended · Surrounding Provinces
          </span>
          <span className="badge font-mono text-[0.72rem] uppercase tracking-[0.14em]">
            National · Emergency Callouts
          </span>
        </div>

        <div
          className={
            bento
              ? "mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
              : "mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {services.map((service, i) => (
            <article
              key={service.title}
              data-card
              data-tilt
              className={`group flex flex-col rounded-2xl border border-border bg-card p-6 transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_36px_-24px_hsl(190_60%_22%_/_0.35)] ${
                bento && spans[i] ? spans[i] : ""
              }`}
            >
              <div className="jj-aqua-tile flex h-11 w-11 items-center justify-center rounded-xl">
                <service.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground">
                {service.title}
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{service.description}</p>

              <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4">
                {service.tags.map((tag) => (
                  <li key={tag} className="flex items-center gap-1.5 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-muted-foreground">
                    <span className="jj-aqua-dot h-1 w-1 rounded-full" aria-hidden="true" />
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Where we work: a dotted schematic of the coverage tiers */}
        <div id="coverage" className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-mono text-[0.75rem] uppercase tracking-[0.15em] text-secondary">
              Service coverage
            </h3>
            <p className="text-xs text-muted-foreground">
              Response times outside Gauteng are confirmed per site before dispatch.
            </p>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
            {/* --- schematic map: dot grid + hotspots, our stated tiers only --- */}
            <div
              role="img"
              aria-label="Schematic service map. Core area Gauteng: Johannesburg, Sandton, Pretoria, Midrand, Ekurhuleni and Alberton. Extended: North West, Mpumalanga, Limpopo and Free State. National: emergency callouts by arrangement."
              className="relative min-h-[380px] overflow-hidden rounded-2xl border border-border bg-[hsl(var(--card))]/70 backdrop-blur-md sm:min-h-[440px]"
              style={{
                backgroundImage:
                  "radial-gradient(hsl(240 60% 70% / 0.10) 1px, transparent 1.3px)",
                backgroundSize: "16px 16px",
              }}
            >
              {/* legend */}
              <div className="absolute left-4 top-4 z-10 flex flex-col gap-1.5 rounded-lg border border-border/70 bg-background/70 px-3 py-2 backdrop-blur">
                <span className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
                  <span className="jj-aqua-bg h-1.5 w-1.5 rounded-full" aria-hidden="true" />
                  Core · full service
                </span>
                <span className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full border border-primary" aria-hidden="true" />
                  Extended · scheduled
                </span>
              </div>

              {/* hotspots: [x%, y%, label, tier] */}
              {[
                ["62", "56", "Johannesburg", "core"],
                ["64", "47", "Sandton", "core"],
                ["74", "35", "Pretoria", "core"],
                ["69", "43", "Midrand", "core"],
                ["76", "56", "Ekurhuleni", "core"],
                ["81", "63", "Alberton HQ", "core"],
                ["16", "40", "North West", "ext"],
                ["84", "50", "Mpumalanga", "ext"],
                ["52", "13", "Limpopo", "ext"],
                ["32", "76", "Free State", "ext"],
              ].map(([x, y, label, tier]) => (
                <span
                  key={label}
                  className="group absolute z-[1] flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  {tier === "core" ? (
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="jj-aqua-bg absolute inline-flex h-full w-full animate-ping rounded-full opacity-40 motion-reduce:animate-none" />
                      <span className="jj-aqua-bg relative inline-flex h-2 w-2 rounded-full" />
                    </span>
                  ) : (
                    <span
                      className="h-2 w-2 rounded-full border border-primary/80 bg-primary/10"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`font-mono text-[0.56rem] uppercase tracking-[0.14em] ${
                      tier === "core" ? "text-foreground" : "text-primary"
                    }`}
                  >
                    {label}
                  </span>
                </span>
              ))}

              {/* national chip */}
              <span className="absolute bottom-4 left-4 z-10 rounded-lg border border-border/70 bg-background/70 px-3 py-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur">
                SA · Emergency callouts by arrangement
              </span>
              {/* corner ticks — the diagram identity */}
              <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-white/25" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-white/25" aria-hidden="true" />
            </div>

            {/* --- tier rows --- */}
            <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-[hsl(var(--card))]/70 backdrop-blur-md">
              {[
                {
                  tier: "01 · Core",
                  area: "Gauteng",
                  title: "Full service",
                  detail: "Full drilling, pumps, solar and maintenance.",
                  places: "Johannesburg · Sandton · Pretoria · Midrand · Ekurhuleni · Alberton",
                },
                {
                  tier: "02 · Extended",
                  area: "Surrounding provinces",
                  title: "Full project delivery",
                  detail: "Drilling, installations and testing, scheduled with travel included in the quote.",
                  places: "North West · Mpumalanga · Limpopo · Free State",
                },
                {
                  tier: "03 · National",
                  area: "South Africa",
                  title: "Emergency callouts only",
                  detail: "Breakdowns and critical water loss. Scope and arrival time agreed on the call.",
                  places: "All provinces · arranged per call",
                },
              ].map((tier) => (
                <div key={tier.tier} className="flex-1 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground">
                    <span>{tier.tier}</span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        tier.tier.startsWith("01")
                          ? "jj-aqua-bg"
                          : tier.tier.startsWith("02")
                            ? "bg-primary/80"
                            : "border border-muted-foreground/60"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-2 font-display text-lg font-bold leading-tight text-foreground">
                    {tier.area}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-primary">{tier.title}</div>
                  <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{tier.detail}</p>
                  <p className="mt-3 font-mono text-[0.66rem] uppercase leading-relaxed tracking-[0.08em] text-muted-foreground/70">
                    {tier.places}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
