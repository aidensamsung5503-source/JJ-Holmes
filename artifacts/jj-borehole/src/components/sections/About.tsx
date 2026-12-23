"use client";

import { ArrowRight } from "lucide-react";
import { PartnerMarquee } from "./PartnerMarquee";

const principles = [
  {
    title: "Survey before steel",
    body: "Geophysical survey and hydrogeological modelling before a single metre is drilled.",
  },
  {
    title: "No substitutes",
    body: "SABS-certified casing, stainless screens and graded silica. No budget swaps, ever.",
  },
  {
    title: "Whole-system thinking",
    body: "Pump curve, VSD, solar and storage designed together for the aquifer you actually have.",
  },
];

const steps = [
  { number: "01", title: "Survey & site", detail: "Geophysics, access and demand profile" },
  { number: "02", title: "Drill & case", detail: "Casing, screening and development" },
  { number: "03", title: "Equip & commission", detail: "Pump, controls, solar and testing" },
  { number: "04", title: "Maintain", detail: "Annual service and 24/7 support" },
];

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-primary py-20 text-primary-foreground lg:py-28">
      <div className="section-container relative">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <p
              className="flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.24em] text-primary-foreground/85"
            >
              <span className="h-px w-8 bg-[hsl(28_55%_74%_/_0.5)]" aria-hidden="true" />
              Our approach
            </p>

            <h2
              className="mt-4 max-w-xl font-display text-[1.9rem] font-bold leading-[1.1] tracking-tight sm:text-[2.3rem] lg:text-[2.7rem]"
            >
              Forty years of getting water right the first time.
            </h2>

            <p
              className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-primary-foreground/90"
            >
              JJ Holmes has drilled and equipped boreholes since 1984. Four decades in the same
              terrain taught us that reliable water is not about the biggest pump — it is about
              reading the ground, specifying honest materials and matching every component to the
              aquifer.

              We also work alongside Stewards and Ljoyds and Alberton Pumps and Equipment — with
              ACDC systems — for the jobs that need specialist kit.
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {principles.map((principle) => (
                <div
                  key={principle.title}
                  className="border-t border-white/15 pt-4"
                >
                  <h3 className="font-display text-base font-bold">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">{principle.body}</p>
                </div>
              ))}
            </div>

            <a
              href="#projects"
              className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:decoration-primary-foreground/80"
            >
              See how it looks on site
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div
            className="self-start rounded-2xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.64rem] uppercase tracking-[0.22em] text-primary-foreground/85">
                The field standard
              </span>
              <span className="font-mono text-[0.64rem] uppercase tracking-[0.18em] text-primary-foreground/85">
                04 stages
              </span>
            </div>

            <ol className="mt-6 space-y-0">
              {steps.map((step, index) => (
                <li
                  key={step.number}
                  className={`grid grid-cols-[auto_1fr] gap-5 py-5 ${
                    index !== steps.length - 1 ? "border-b border-white/10" : ""
                  }`}
                >
                  <span className="font-mono text-sm font-medium text-primary-foreground/85">{step.number}</span>
                  <div>
                    <div className="font-display text-lg font-bold">{step.title}</div>
                    <div className="mt-1 text-sm text-primary-foreground/85">{step.detail}</div>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-4 border-t border-white/10 pt-5 text-sm leading-relaxed text-primary-foreground/85">
              Every installation is handed over with a digital pack: borehole log, yield
              certificate, pump curve, wiring diagram and warranty.
            </p>
          </div>
        </div>

        <PartnerMarquee variant="teal" label="Working alongside" />
      </div>
    </section>
  );
}
