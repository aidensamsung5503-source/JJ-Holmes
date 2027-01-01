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
import { motion, useReducedMotion } from "framer-motion";
import { SA_PROVINCES, SA_CITIES, SA_VIEW } from "@/lib/sa-map";

type Service = {
  title: string;
  description: string;
  icon: LucideIcon;
  tags: string[];
  image?: string;
  imageAlt?: string;
  focal?: string;
  wide?: boolean;
};

const base = import.meta.env.BASE_URL;

/* per-city label placement on the national map (px offsets from the
   hotspot dot). The Gauteng cluster is too tight for six labels — three
   anchors get offsets, the rest stay as dots. */
const MAP_LABEL_TWEAK: Record<string, { dx?: number; dy?: number; hide?: boolean }> = {
  Pretoria: { dx: 10, dy: -22 },
  Johannesburg: { dx: -66, dy: 20 },
  "Alberton HQ": { dx: -70, dy: 36 },
  Sandton: { hide: true },
  Midrand: { hide: true },
  Ekurhuleni: { hide: true },
  "North West": { dx: -6, dy: 22 },
  Mpumalanga: { dx: -8, dy: 28 },
  Limpopo: { dy: 16 },
  "Free State": { dy: -16 },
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
    image: `${base}images/work/pump-retrieval.jpg`,
    imageAlt:
      "A-frame and chain hoist rigged over a borehole wellhead during a pump installation",
    focal: "50% 42%",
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
    image: `${base}images/work/iprotect-db.jpg`,
    imageAlt:
      "iPROTECT pump-protection controller and rebuilt distribution board on a wall",
    focal: "50% 30%",
  },
  {
    title: "Water Tank Supply",
    description:
      "JoJo, SBS and custom steel tanks with booster pumps, filtration and level monitoring.",
    icon: Layers,
    tags: ["5,000–500,000 L", "Booster sets", "Level monitoring"],
    image: `${base}images/work/tank-tower.jpg`,
    imageAlt:
      "Elevated steel tank stand carrying a green storage tank with fresh pipework",
    focal: "50% 32%",
    wide: true,
  },
];

export function Services() {
  const root = useRef<HTMLElement>(null);
  const bento = useSiteLayout() === "bento";
  const reduce = useReducedMotion();

  /* bento spans: featured image cards get width, the rest standard */
  const spans = bento
    ? ["lg:col-span-2", "lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-6"]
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
            numeral="01"
            stamp="SABS 10299"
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
              className={`sheen-card group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_36px_-24px_hsl(190_60%_22%_/_0.35)] ${
                bento && spans[i] ? spans[i] : ""
              } ${service.wide && bento ? "sm:col-span-2 lg:flex-row" : ""}`}
            >
              {/* media: only where a real commissioned-job photo exists.
                  Non-wide cards: full-width band on top (landscape crop).
                  The wide bento card: left column at lg. */}
              {service.image ? (
                <div
                  className={`relative overflow-hidden border-b border-border/60 ${
                    service.wide && bento
                      ? "h-48 w-full sm:h-52 lg:h-auto lg:w-[42%] lg:shrink-0 lg:border-b-0 lg:border-l"
                      : "h-44 w-full sm:h-48"
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    style={{ objectPosition: service.focal ?? "50% 50%" }}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[hsl(240_40%_8%_/_0.6)] via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-2.5 left-3 rounded bg-black/45 px-2 py-0.5 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-white/85 backdrop-blur">
                    From a commissioned job
                  </span>
                </div>
              ) : null}

              <div className={`flex flex-1 flex-col p-6 ${service.wide && bento ? "lg:justify-center lg:p-8" : ""}`}>
                <div className="jj-aqua-tile flex h-11 w-11 items-center justify-center rounded-xl">
                  <service.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground">
                  {service.title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{service.description}</p>

                <ul className={`mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4 ${service.image ? "mt-auto" : ""}`}>
                  {service.tags.map((tag) => (
                    <li key={tag} className="flex items-center gap-1.5 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-muted-foreground">
                      <span className="jj-aqua-dot h-1 w-1 rounded-full" aria-hidden="true" />
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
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
            {/* --- service map: real provinces (geoBoundaries ZAF ADM1,
                    CC BY 3.0 IGO — generated by scripts/sa-map.mjs),
                    dot-matrix fill, graticule, scan sweep, projected
                    hotspots --- */}
            <div
              role="img"
              aria-label="Service map of South Africa by province. Core area Gauteng: Johannesburg, Sandton, Pretoria, Midrand, Ekurhuleni and Alberton. Extended: North West, Mpumalanga, Limpopo and Free State. National: emergency callouts by arrangement."
              className="relative aspect-[438/396] overflow-hidden rounded-2xl border border-border bg-[hsl(var(--card))]/70 backdrop-blur-md"
            >
              <svg
                viewBox={`0 0 ${SA_VIEW.w} ${SA_VIEW.h}`}
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="sa-dots" width="4.5" height="4.5" patternUnits="userSpaceOnUse">
                    <circle cx="1.4" cy="1.4" r="0.55" fill="hsl(210 40% 80%)" />
                  </pattern>
                  <pattern id="sa-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="hsl(240 60% 82%)"
                      strokeOpacity="0.08"
                      strokeWidth="0.5"
                    />
                  </pattern>
                  <linearGradient id="sa-ocean" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="hsl(215 45% 11%)" />
                    <stop offset="1" stopColor="hsl(222 55% 6%)" />
                  </linearGradient>
                  <filter id="sa-glow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.2" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* ocean + graticule */}
                <rect width={SA_VIEW.w} height={SA_VIEW.h} fill="url(#sa-ocean)" />
                <rect width={SA_VIEW.w} height={SA_VIEW.h} fill="url(#sa-grid)" />

                {/* provinces: dot-matrix fill, hairline borders; Gauteng in aqua */}
                {SA_PROVINCES.map((p) => (
                  <path
                    key={p.name}
                    d={p.d}
                    fill="url(#sa-dots)"
                    fillOpacity={p.name === "Gauteng" ? 0 : 0.55}
                    stroke={p.name === "Gauteng" ? "none" : "hsl(240 55% 80% / 0.38)"}
                    strokeWidth={0.5}
                  />
                ))}
                {SA_PROVINCES.filter((p) => p.name === "Gauteng").map((p) => (
                  <path
                    key="gauteng-glow"
                    d={p.d}
                    fill="hsl(187 85% 62% / 0.14)"
                    stroke="hsl(187 85% 62% / 0.9)"
                    strokeWidth={0.9}
                    filter="url(#sa-glow)"
                  />
                ))}

                {/* neighbouring countries for context */}
                {SA_CITIES.filter((c) => c.tier === "ctx").map((c) => (
                  <text
                    key={c.name}
                    x={(c.x / 100) * SA_VIEW.w}
                    y={(c.y / 100) * SA_VIEW.h}
                    textAnchor="middle"
                    fontSize="6.5"
                    letterSpacing="1.6"
                    fill="hsl(240 18% 72% / 0.5)"
                    style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }}
                  >
                    {c.name}
                  </text>
                ))}
              </svg>

              {/* scan sweep — the instrument is alive */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-10"
                style={{
                  background:
                    "linear-gradient(180deg, transparent, hsl(187 85% 62% / 0.05) 55%, hsl(187 85% 62% / 0.2) 96%, transparent)",
                }}
                animate={reduce ? undefined : { y: ["-12%", "440%"] }}
                transition={reduce ? undefined : { duration: 10, repeat: Infinity, ease: "linear" }}
              />

              {/* projected hotspots (HTML overlay, aligned by the fixed aspect).
                  Gauteng is small at national scale — three anchor labels get
                  per-city offsets; the rest stay dots (their names are listed
                  in the tier rows and in the aria-label). */}
              {SA_CITIES.filter((c) => c.tier !== "ctx").map((c) => {
                const tweak = MAP_LABEL_TWEAK[c.name] ?? {};
                if (tweak.hide) {
                  return (
                    <span
                      key={c.name}
                      className="absolute z-[1] flex -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${c.x}%`, top: `${c.y}%` }}
                    >
                      <span className="jj-aqua-bg relative inline-flex h-1.5 w-1.5 rounded-full" aria-hidden="true" />
                    </span>
                  );
                }
                return (
                  <span
                    key={c.name}
                    className="absolute z-[1] h-0 w-0"
                    style={{ left: `${c.x}%`, top: `${c.y}%` }}
                  >
                    {c.tier === "core" ? (
                      <span className="absolute flex -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                        <span className="relative flex h-2 w-2">
                          <span className="jj-aqua-bg absolute inline-flex h-full w-full animate-ping rounded-full opacity-40 motion-reduce:animate-none" />
                          <span className="jj-aqua-bg relative inline-flex h-2 w-2 rounded-full" />
                        </span>
                      </span>
                    ) : (
                      <span
                        className="absolute flex -translate-x-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      >
                        <span className="h-2 w-2 rounded-full border border-primary/80 bg-primary/10" />
                      </span>
                    )}
                    <span
                      className={`absolute flex items-center whitespace-nowrap font-mono text-[0.54rem] uppercase tracking-[0.14em] drop-shadow-[0_1px_2px_hsl(240_50%_4%_/_0.9)] ${
                        c.tier === "core" ? "text-foreground" : "text-primary"
                      }`}
                      style={{
                        left: 0,
                        top: 0,
                        transform: "translate(-50%, -50%)",
                        marginLeft: `${tweak.dx ?? 10}px`,
                        marginTop: `${tweak.dy ?? -6}px`,
                      }}
                    >
                      {c.name}
                    </span>
                  </span>
                );
              })}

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

              {/* compass + scale bar + national chip */}
              <span
                aria-hidden="true"
                className="absolute right-4 top-4 z-10 flex flex-col items-center gap-0.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground"
              >
                N
                <span className="block h-px w-4 bg-border" />
                <span className="text-[0.5rem]">↑</span>
              </span>
              <span className="absolute bottom-4 right-4 z-10 flex items-center gap-2 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-muted-foreground">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-px w-[50px] bg-border" />
                  <span className="h-1 w-px bg-border" />
                </span>
                ≈ 200 km
              </span>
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
