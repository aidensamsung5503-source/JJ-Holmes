"use client";

import { Quote as QuoteIcon } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const testimonials = [
  {
    quote:
      "They arrived when they said they would, drilled through quartzite without drama, and handed over a system that has not missed a beat. You cannot tell it is running from inside the house.",
    name: "Estate manager",
    site: "Bryanston Manor Estate",
    result: "18 m³/h · 3.5 bar",
  },
  {
    quote:
      "We were running diesel generators for eight hours a day. The solar installation paid for itself faster than projected, and we now irrigate on sunshine alone.",
    name: "Farm owner",
    site: "Karoo Agricultural Holdings",
    result: "R2.3m saved per year",
  },
  {
    quote:
      "They rehabilitated the existing borehole instead of selling us a new one. Constant pressure on 22 floors, and the plant room is quieter than our lifts.",
    name: "Facilities director",
    site: "Pretoria CBD Tower",
    result: "25 m³/h · 6 bar",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-background py-20 lg:py-28" aria-labelledby="testimonials-heading">
      <div className="section-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Client outcomes"
            title={<span id="testimonials-heading">The work speaks for itself.</span>}
          />
          <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
            4.9 average · 120+ installations reviewed
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.site}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7"
            >
              <QuoteIcon className="h-6 w-6 text-secondary/50" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 text-[0.98rem] leading-relaxed text-foreground/85">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-5">
                <div className="text-sm font-semibold text-foreground">{item.name}</div>
                <div className="mt-0.5 text-sm text-muted-foreground">{item.site}</div>
                <div className="mt-3 inline-flex rounded-md bg-primary/[0.07] px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-primary">
                  {item.result}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
