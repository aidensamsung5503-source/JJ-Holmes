"use client";

import { Link } from "wouter";
import { ArrowRight, Clock } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { journalArticles } from "@/lib/journal";

/**
 * Field notes — cards now link to the real, indexable article pages
 * under /journal/ (content lives in src/lib/journal.ts).
 */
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
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-muted-foreground">
            New articles monthly
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {journalArticles.map((article) => (
            <article
              key={article.slug}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/25"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-primary/[0.07] px-3 py-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-primary">
                  {article.category}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-muted-foreground">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {article.readTime}
                </span>
              </div>

              <h3 className="mt-5 font-display text-[1.15rem] font-bold leading-snug tracking-tight text-foreground">
                {article.title}
              </h3>
              <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-muted-foreground">{article.excerpt}</p>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground">
                <span>JJ Holmes field team</span>
                <span>{article.date}</span>
              </div>

              <Link
                href={`/journal/${article.slug}`}
                className="mt-4 inline-flex items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-primary transition-colors hover:text-primary/70"
              >
                Read full article
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
