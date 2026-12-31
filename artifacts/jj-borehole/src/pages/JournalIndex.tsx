import { Link } from "wouter";
import { ArrowRight, Clock } from "lucide-react";
import { SubPageHeader, SubPageFooter } from "@/components/SubPageHeader";
import { usePageMeta } from "@/lib/use-page-meta";
import { journalArticles } from "@/lib/journal";

/**
 * Technical journal index — real articles only (src/lib/journal.ts).
 * Editorial layout: numbered cards, category + read time, straight links
 * into the article routes. No invented content.
 */
export default function JournalIndex() {
  usePageMeta(
    "Technical Journal | JJ Holmes Borehole Pumps",
    "Field notes from 40+ years of borehole work: yield testing, solar pump sizing and rehabilitation economics.",
  );

  return (
    <main id="main" className="min-h-screen bg-background">
      <SubPageHeader />
      <div className="section-container pb-24 pt-16">
        <p className="flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-secondary">
          <span className="h-px w-8 bg-secondary/50" aria-hidden="true" />
          Technical journal
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[2.2rem] font-bold leading-[1.08] tracking-tight text-foreground sm:text-[2.8rem]">
          Field notes from <span className="font-serif-accent text-primary">the hole.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-muted-foreground">
          What four decades of drilling and pumping actually taught us — testing
          methods, solar sizing and the economics of keeping a borehole alive.
          Written by the team that does the work.
        </p>

        <div className="mt-12 divide-y divide-border border-y border-border">
          {journalArticles.map((article, i) => (
            <Link
              key={article.slug}
              href={`/journal/${article.slug}`}
              className="group grid gap-3 py-7 transition-colors hover:bg-white/[0.02] sm:grid-cols-[auto_1fr_auto] sm:items-baseline sm:gap-8 sm:py-8"
            >
              <span className="font-mono text-[0.72rem] tracking-[0.14em] text-muted-foreground/70 sm:w-10">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-secondary">
                    {article.category}
                  </span>
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                    {article.date}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {article.readTime}
                  </span>
                </span>
                <span className="mt-3 block font-display text-xl font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-[1.35rem]">
                  {article.title}
                </span>
                <span className="mt-2 block max-w-2xl text-[0.95rem] leading-relaxed text-muted-foreground">
                  {article.excerpt}
                </span>
              </span>
              <span className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-primary">
                Read
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
      <SubPageFooter />
    </main>
  );
}
