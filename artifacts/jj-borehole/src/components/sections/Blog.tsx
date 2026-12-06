"use client";

import { ArrowRight, Clock } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const articles = [
  {
    category: "Testing",
    title: "Step-drawdown vs constant rate: which yield test does your borehole need?",
    excerpt:
      "A practical comparison of SABS-compliant tests, when each is appropriate, and how to read the Jacob straight-line method for transmissivity.",
    date: "15 Jun 2024",
    readTime: "12 min",
  },
  {
    category: "Solar",
    title: "Sizing a solar pump array: MPPT voltage windows and the pump curve",
    excerpt:
      "Why a 5 kW array might deliver only 3 kW to the pump, and how to find the real intersection of the solar I-V curve with your pump power curve.",
    date: "28 May 2024",
    readTime: "15 min",
  },
  {
    category: "Maintenance",
    title: "Borehole rehabilitation ROI: when to clean, re-drill or walk away",
    excerpt:
      "A decision framework from 200+ rehabilitation jobs, including specific-capacity recovery thresholds and the 60% rule for re-drilling.",
    date: "30 Jan 2024",
    readTime: "11 min",
  },
];

export function Blog() {
  return (
    <section id="blog" className="bg-background py-20 lg:py-28" aria-labelledby="blog-heading">
      <div className="section-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Technical journal"
            title={<span id="blog-heading">Notes from the field.</span>}
            description="What we learn on site, written up properly — for engineers, farmers, estate managers and anyone who owns a borehole."
          />
          <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
            New articles monthly
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article.title}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/25"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-primary/[0.07] px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-primary">
                  {article.category}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-muted-foreground">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {article.readTime}
                </span>
              </div>

              <h3 className="mt-5 font-display text-[1.15rem] font-bold leading-snug tracking-tight text-foreground">
                {article.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground">
                <span>J. Holmes, Pr.Eng</span>
                <span>{article.date}</span>
              </div>

              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-primary transition-colors hover:text-primary/70"
              >
                Read full article
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
