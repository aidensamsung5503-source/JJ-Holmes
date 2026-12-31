"use client";

import { ArrowRight } from "lucide-react";
import { PartnerMarquee } from "./PartnerMarquee";
import { useSiteLayout } from "@/lib/theme-explorer";
import { heroBakkie } from "@/lib/work-photos";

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
  { number: "04", title: "Maintain", detail: "Annual service contracts" },
];

export function About() {
  const bento = useSiteLayout() === "bento";

  return (
    <section id="about" className="relative overflow-hidden bg-[hsl(var(--band))] py-20 text-[hsl(var(--band-fg))] lg:py-28">
      <div className="section-container relative">
        {bento ? (
          <div className="grid gap-4 lg:grid-cols-6">
            {/* intro — full width, horizontal rhythm */}
            <div className="lg:col-span-6">
            <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
              <div>
                <p className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-[hsl(var(--band-fg))]/85">
                  <span className="h-px w-8 bg-[hsl(28_55%_74%_/_0.5)]" aria-hidden="true" />
                  Our approach
                </p>
                <h2 className="mt-4 max-w-3xl font-display text-[1.9rem] font-bold leading-[1.1] tracking-tight sm:text-[2.3rem] lg:text-[2.7rem]">
                  Forty years of getting water right the first time.
                </h2>
                <p className="mt-5 max-w-3xl text-[1.02rem] leading-relaxed text-[hsl(var(--band-fg))]/90">
                  JJ Holmes has drilled and equipped more than 9,700 boreholes since 1984. Four
                  decades in the same
                  terrain taught us that reliable water is not about the biggest pump — it is about
                  reading the ground, specifying honest materials and matching every component to the
                  aquifer. We also work alongside Stewards and Ljoyds and Alberton Pumps and
                  Equipment — with ACDC systems — for the jobs that need specialist kit.
                </p>
              </div>
              <figure className="group relative overflow-hidden rounded-[20px] bg-gradient-to-br from-white/15 via-white/5 to-cyan-300/15 p-px shadow-[0_32px_64px_-32px_rgba(0,16,32,0.55)]">
                <img
                  src={heroBakkie.src}
                  alt={heroBakkie.alt}
                  width={heroBakkie.w}
                  height={heroBakkie.h}
                  loading="lazy"
                  decoding="async"
                  className="block h-full max-h-[320px] w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <figcaption className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-black/45 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white/85 backdrop-blur">
                  Service bakkie · insurance-approved provider
                </figcaption>
              </figure>
            </div>
          </div>

            {/* principles — three equal cards */}
            {principles.map((principle) => (
              <div
                key={principle.title}
                className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm lg:col-span-2"
              >
                <h3 className="font-display text-base font-bold">{principle.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-[hsl(var(--band-fg))]/85">{principle.body}</p>
              </div>
            ))}

            {/* field standard — full width, steps horizontal */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-8 lg:col-span-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-[hsl(var(--band-fg))]/85">
                  The field standard
                </span>
                <span className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-[hsl(var(--band-fg))]/85">
                  04 stages
                </span>
              </div>
              <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((step, index) => (
                  <li key={step.number} className={index !== 0 ? "lg:border-l lg:border-white/10 lg:pl-6" : ""}>
                    <span className="font-mono text-sm font-medium text-[hsl(var(--band-fg))]/85">{step.number}</span>
                    <div className="mt-1 font-display text-lg font-bold">{step.title}</div>
                    <div className="mt-1 text-sm text-[hsl(var(--band-fg))]/85">{step.detail}</div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 border-t border-white/10 pt-5 text-[0.9375rem] leading-relaxed text-[hsl(var(--band-fg))]/85">
                Every installation is handed over with a digital pack: borehole log, yield
                certificate, pump curve, wiring diagram and warranty.
              </p>
            </div>

            <a
              href="#projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-[hsl(var(--band-fg))] underline decoration-[hsl(var(--band-fg))]/40 underline-offset-4 transition-colors hover:decoration-[hsl(var(--band-fg))]/80"
            >
              See how it looks on site
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ) : (
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <p
              className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-[hsl(var(--band-fg))]/85"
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
              className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-[hsl(var(--band-fg))]/90"
            >
              JJ Holmes has drilled and equipped more than 9,700 boreholes since 1984. Four
              decades in the same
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
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-[hsl(var(--band-fg))]/85">{principle.body}</p>
                </div>
              ))}
            </div>

            <a
              href="#projects"
              className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-[hsl(var(--band-fg))] underline decoration-[hsl(var(--band-fg))]/40 underline-offset-4 transition-colors hover:decoration-[hsl(var(--band-fg))]/80"
            >
              See how it looks on site
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div
            className="self-start rounded-2xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-[hsl(var(--band-fg))]/85">
                The field standard
              </span>
              <span className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-[hsl(var(--band-fg))]/85">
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
                  <span className="font-mono text-sm font-medium text-[hsl(var(--band-fg))]/85">{step.number}</span>
                  <div>
                    <div className="font-display text-lg font-bold">{step.title}</div>
                    <div className="mt-1 text-sm text-[hsl(var(--band-fg))]/85">{step.detail}</div>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-4 border-t border-white/10 pt-5 text-[0.9375rem] leading-relaxed text-[hsl(var(--band-fg))]/85">
              Every installation is handed over with a digital pack: borehole log, yield
              certificate, pump curve, wiring diagram and warranty.
            </p>
          </div>
        </div>
        )}

        <PartnerMarquee variant="teal" label="Working alongside" />
      </div>
    </section>
  );
}
