"use client";

import { useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, Clock, X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

type Article = {
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  date: string;
  readTime: string;
};

const articles: Article[] = [
  {
    category: "Testing",
    title: "Step-drawdown vs constant rate: which yield test does your borehole need?",
    excerpt:
      "A practical comparison of SABS-compliant tests, when each is appropriate, and how to read the Jacob straight-line method for transmissivity.",
    body: [
      "A constant-rate test pumps at a steady rate until the water level stabilises, then reads the drawdown to calculate specific yield and transmissivity. It is the reference method in SABS 10299 reporting and the default for new boreholes.",
      "Step-drawdown testing instead drops the pump rate in stages between observation points, which keeps pumping rates realistic during low-demand periods and gives a faster picture of aquifer response. The data still maps cleanly onto the Jacob straight-line method for transmissivity.",
      "For most residential and small commercial boreholes the constant-rate test is sufficient. Step-drawdown earns its keep when recovery behaviour or screen type make steady-rate assumptions optimistic.",
      "The practical rule we use on site: run the constant-rate test for the certified report, then add step-drawdown stages when the strata or screen type make steady rate unrealistic.",
    ],
    date: "15 Jun 2024",
    readTime: "12 min",
  },
  {
    category: "Solar",
    title: "Sizing a solar pump array: MPPT voltage windows and the pump curve",
    excerpt:
      "Why a 5 kW array might deliver only 3 kW to the pump, and how to find the real intersection of the solar I-V curve with your pump power curve.",
    body: [
      "Solar pump sizing is an intersection problem, not a capacity problem. The array must deliver enough voltage and current to stay inside the pump controller's MPPT window while still satisfying the pump's power requirement.",
      "A 5 kW array sounds straightforward until you check the Vmp. Arrays with a low maximum power point voltage can clip early, so the effective array output at the pump terminals can fall well short of nameplate — in practice 5 kW of panels sometimes yields only about 3 kW at the controller.",
      "The fix is to size the array around the pump curve: find the operating point where the pump's power draw intersects the curve the array can sustain, then derate for real-world losses.",
      "We log the measured I-V curve from each install and compare it against the pump's duty point before signing off on the array, so the system is engineered rather than hoped for.",
    ],
    date: "28 May 2024",
    readTime: "15 min",
  },
  {
    category: "Maintenance",
    title: "Borehole rehabilitation ROI: when to clean, re-drill or walk away",
    excerpt:
      "A decision framework built on real rehabilitation jobs, including specific-capacity recovery thresholds and the 60% rule for re-drilling.",
    body: [
      "Rehabilitation is only worth it when the existing borehole is close to its design capacity. Specific-capacity recovery below roughly 60% of design typically justifies cleaning or deepening rather than replacement.",
      "We start with sand cleaning and screen re-sieving, then step up to liner replacement or re-drilling only when cleaning fails to restore yield. Every step is measured against specific capacity, not intuition.",
      "The decision framework we apply: clean, retest, re-drill if specific capacity stays below threshold. Walking away is a legitimate outcome — forcing a borehole is how you end up paying for a new well you did not need.",
    ],
    date: "30 Jan 2024",
    readTime: "11 min",
  },
];

export function Blog() {
  const [openArticle, setOpenArticle] = useState<Article | null>(null);

  // Focus trap, Escape, scroll lock and background inert-ing are owned by
  // Radix Dialog. Radix only auto-restores focus to a DialogPrimitive.Trigger,
  // and the triggers here live outside the Root, so remember the opener's
  // button ourselves and restore it when the dialog closes.
  const openerRef = useRef<HTMLButtonElement | null>(null);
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
          {articles.map((article) => (
            <article
              key={article.title}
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

              <button
                type="button"
                onClick={(event) => {
                  openerRef.current = event.currentTarget;
                  setOpenArticle(article);
                }}
                className="mt-4 inline-flex items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-primary transition-colors hover:text-primary/70"
              >
                Read full article
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>

      <DialogPrimitive.Root
        open={openArticle !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setOpenArticle(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/70 backdrop-blur-sm" />
          <DialogPrimitive.Content
            aria-labelledby="article-title"
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              openerRef.current?.focus();
            }}
            className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background p-6 shadow-2xl focus:outline-none sm:p-8"
          >
            {openArticle ? (
              <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-primary/[0.07] px-3 py-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-primary">
                  {openArticle.category}
                </span>
                <h3 id="article-title" className="mt-4 font-display text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl">
                  {openArticle.title}
                </h3>
              </div>
              <DialogPrimitive.Close
                className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                aria-label="Close article"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {openArticle.readTime}
              </span>
              <span aria-hidden="true">·</span>
              <span>{openArticle.date}</span>
            </div>

            <div className="mt-6 space-y-4">
              {openArticle.body.map((paragraph, index) => (
                <p key={index} className="text-[0.9375rem] leading-relaxed text-foreground/80">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 border-t border-border pt-5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground">
              <span>JJ Holmes field team</span>
            </div>
              </>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </section>
  );
}
