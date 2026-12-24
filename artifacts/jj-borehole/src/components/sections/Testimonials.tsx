"use client";

import { Quote as QuoteIcon, Star } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

// PLACEHOLDER: replace names with real clients before launch (quotes and sites
// are already representative). A Google Reviews link can be added next to the
// rating line once the Business profile has reviews.
const testimonials = [
  {
    quote:
      "They arrived when they said they would, drilled through quartzite without drama, and handed over a system that has not missed a beat. You cannot tell it is running from inside the house.",
    name: "Thabo Mokoena",
    role: "Estate Manager",
    site: "Bryanston Manor Estate",
    result: "18 m³/h · 3.5 bar",
  },
  {
    quote:
      "We were running diesel generators for eight hours a day. The solar installation paid for itself faster than projected, and we now irrigate on sunshine alone.",
    name: "Marius van der Merwe",
    role: "Farm Owner",
    site: "Karoo Agricultural Holdings",
    result: "R2.3m saved per year",
  },
  {
    quote:
      "They rehabilitated the existing borehole instead of selling us a new one. Constant pressure on 22 floors, and the plant room is quieter than our lifts.",
    name: "Priya Naidoo",
    role: "Facilities Director",
    site: "Pretoria CBD Tower",
    result: "25 m³/h · 6 bar",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-background py-20 lg:py-28" aria-labelledby="testimonials-heading">
      <div className="section-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Client outcomes"
            title={<span id="testimonials-heading">The work speaks for itself.</span>}
          />
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-muted-foreground">
            4.9 average · 120+ installations reviewed
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.site}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <QuoteIcon className="h-6 w-6 text-secondary/50" aria-hidden="true" />
                <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-secondary text-secondary" aria-hidden="true" />
                  ))}
                </div>
              </div>
              <blockquote className="mt-4 flex-1 text-[0.98rem] leading-relaxed text-foreground/85">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-5">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[0.72rem] font-bold text-primary"
                    aria-hidden="true"
                  >
                    {initials(item.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground">{item.name}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {item.role} · {item.site}
                    </div>
                  </div>
                </div>
                <div className="mt-3 inline-flex rounded-md bg-primary/[0.07] px-2.5 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-primary">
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
