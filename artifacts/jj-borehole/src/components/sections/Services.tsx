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

const base = import.meta.env.BASE_URL;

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
      "Geophysical siting, rotary and DTH drilling to 300 m, SABS casing and certified yield testing.",
    icon: Droplets,
    tags: ["60–300 m", "SABS casing", "Yield certified"],
  },
  {
    title: "Pump Installation",
    description:
      "Grundfos, Lorentz and DAB systems sized to your duty point, with VSD control and a clean install.",
    icon: Wrench,
    tags: ["Submersible & surface", "Constant pressure", "5-year warranty"],
  },
  {
    title: "Solar Pump Systems",
    description:
      "Off-grid water security with MPPT controllers and battery or tank storage sized to your demand.",
    icon: Sun,
    tags: ["Zero grid cost", "MPPT 98%+", "Hybrid ready"],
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
      "24/7 emergency response, motor rewinds, filtration upgrades and annual service contracts.",
    icon: Waves,
    tags: ["2-hour Gauteng", "All brands", "Priority SLA"],
    image: `${base}images/work/pump-retrieval.jpg`,
    imageAlt: "A-frame tripod and chain hoist rigged over a borehole wellhead",
    focal: "50% 42%",
  },
  {
    title: "Water Tank Supply",
    description:
      "JoJo, SBS and custom steel tanks with booster pumps, filtration and level monitoring.",
    icon: Layers,
    tags: ["5,000–500,000 L", "Booster sets", "Level monitoring"],
    image: `${base}images/work/tank-tower.jpg`,
    imageAlt: "Elevated steel tank stand carrying a green storage tank",
    focal: "50% 30%",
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
          <span className="badge badge-primary font-mono text-[0.6rem] uppercase tracking-[0.14em]">
            Core · Gauteng — 2-Hour Emergency
          </span>
          <span className="badge badge-secondary font-mono text-[0.6rem] uppercase tracking-[0.14em]">
            Extended · Surrounding Provinces
          </span>
          <span className="badge font-mono text-[0.6rem] uppercase tracking-[0.14em]">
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
              className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_36px_-24px_hsl(190_60%_22%_/_0.35)] ${
                bento && spans[i] ? spans[i] : ""
              }`}
            >
              {service.image && (
                <div className="relative -mx-2 mb-5 aspect-[16/9] overflow-hidden rounded-xl">
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    style={{ objectPosition: service.focal ?? "50% 50%" }}
                  />
                </div>
              )}
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/[0.07] text-primary">
                <service.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.description}</p>

              <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4">
                {service.tags.map((tag) => (
                  <li key={tag} className="flex items-center gap-1.5 font-mono text-[0.64rem] uppercase tracking-[0.1em] text-muted-foreground">
                    <span className="h-1 w-1 rounded-full bg-secondary/70" aria-hidden="true" />
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Where we work: core area vs. emergency coverage */}
        <div id="coverage" className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-secondary">
              Service coverage
            </h3>
            <p className="text-xs text-muted-foreground">
              Response times outside Gauteng are confirmed per site before dispatch.
            </p>
          </div>
          <div className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
            {[
              {
                tier: "01 · Core area",
                area: "Gauteng",
                title: "2-hour emergency response",
                detail: "Full drilling, pumps, solar and maintenance, with priority dispatch.",
                places: "Johannesburg · Sandton · Pretoria · Midrand · Ekurhuleni · Alberton",
                solid: true,
                accent: "bg-primary",
              },
              {
                tier: "02 · Extended",
                area: "Surrounding provinces",
                title: "Full project delivery",
                detail: "Drilling, installations and testing, scheduled with travel included in the quote.",
                places: "North West · Mpumalanga · Limpopo · Free State",
                solid: true,
                accent: "bg-secondary",
              },
              {
                tier: "03 · National",
                area: "South Africa",
                title: "Emergency callouts only",
                detail: "Breakdowns and critical water loss. Scope and arrival time agreed on the call.",
                places: "All provinces · on-call 24/7",
                solid: false,
                accent: "bg-muted-foreground",
              },
            ].map((tier) => (
              <div key={tier.tier} className="bg-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground">
                  <span>{tier.tier}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      tier.solid ? tier.accent : "border border-muted-foreground/60"
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3 font-display text-lg font-bold leading-tight text-foreground">
                  {tier.area}
                </div>
                <div className="mt-1 text-sm font-medium text-primary">{tier.title}</div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{tier.detail}</p>
                <p className="mt-4 border-t border-border pt-3 font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.08em] text-muted-foreground/70">
                  {tier.places}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
