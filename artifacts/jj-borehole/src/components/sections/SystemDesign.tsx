"use client";

import { ArrowRight, Check } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const surveyItems = [
  "Yield, static and dynamic water levels",
  "Power supply, pressure and daily demand",
  "Access, pipe runs and storage",
];

const systemParts = [
  {
    number: "01",
    title: "Solar array",
    detail: "Sized to daily demand, not a nameplate rating.",
  },
  {
    number: "02",
    title: "Wellhead & pressure",
    detail: "Non-return valve, isolation and pressure control.",
  },
  {
    number: "03",
    title: "Casing & screen",
    detail: "SABS-approved steel or Class 9 PVC, set to the strata.",
  },
  {
    number: "04",
    title: "Submersible pump",
    detail: "Matched to tested yield and head — never oversized.",
  },
  {
    number: "05",
    title: "Aquifer",
    detail: "Water strike, yield and recharge confirmed first.",
  },
];

function SiteVisual() {
  return (
    <figure className="relative mx-auto w-full max-w-[680px]">
      <div
        className="pointer-events-none absolute inset-[10%] rounded-full bg-primary/[0.14] blur-3xl"
        aria-hidden="true"
      />
      <img
        src={`${import.meta.env.BASE_URL}images/full-borehole-setup.jpg`}
        alt="Full borehole setup: solar array, pump controller and inverter, borehole wellhead, filtration and storage tank on the surface, with casing, submersible pump and motor, screened intake and the water-bearing aquifer underground"
        width={1600}
        height={654}
        loading="lazy"
        className="relative w-full rounded-2xl border border-border shadow-[0_24px_48px_-24px_rgba(0,0,0,0.5)]"
      />
      <figcaption className="mt-3 text-center font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
        Full borehole setup — from solar array to aquifer
      </figcaption>
    </figure>
  );
}

export function SystemDesign() {
  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="system"
      className="relative overflow-hidden bg-card tech-grid py-20 lg:py-28"
      aria-labelledby="system-heading"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(55% 50% at 78% 42%, hsl(190 60% 22% / 0.06) 0%, transparent 70%), radial-gradient(40% 35% at 12% 8%, hsl(28 35% 42% / 0.04) 0%, transparent 70%)",
        }}
      />

      <div className="section-container relative">
        <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="System design"
              title={
                <span id="system-heading">
                  Every quote starts with the ground.
                </span>
              }
              description="No shelf packages and no guessed numbers. We test the yield, log the strata and size every component to your water — then put the scope in writing."
            />

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="badge badge-primary font-mono text-[0.6rem] uppercase tracking-[0.14em]">
                SITE: JHB-001
              </span>
              <span className="badge badge-primary font-mono text-[0.6rem] uppercase tracking-[0.14em]">
                CASING: 165mm PVC
              </span>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
                The survey establishes
              </p>
              <ul className="mt-4 space-y-3">
                {surveyItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <button
                type="button"
                onClick={() => go("quote")}
                className="btn-primary h-12 gap-2 whitespace-nowrap px-6 text-[0.95rem]"
              >
                Request a site assessment
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <SiteVisual />
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-6 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-5">
          {systemParts.map((part) => (
            <li key={part.number} className="flex gap-3">
              <span className="mt-0.5 font-mono text-[0.62rem] tracking-[0.08em] text-secondary">
                {part.number}
              </span>
              <div>
                <div className="text-sm font-medium text-foreground">{part.title}</div>
                <div className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {part.detail}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
          Illustrative system · final specification follows the survey
        </p>
      </div>
    </section>
  );
}
