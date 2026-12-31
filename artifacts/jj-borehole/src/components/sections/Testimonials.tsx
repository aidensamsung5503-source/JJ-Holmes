"use client";

import { MessageCircle, Quote as QuoteIcon } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

// REAL client feedback, on file in our office. The words are the senders' own
// (light punctuation cleanups only — no invented names, results or ratings).
// The WhatsApp message names our office person Chene; senders' names are
// withheld at their preference. The partner letters are shown with the
// partner's name with their approval.

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-background py-20 lg:py-28" aria-labelledby="testimonials-heading">
      <div className="section-container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            numeral="06"
            eyebrow="Client words"
            title={<span id="testimonials-heading">The work speaks for itself.</span>}
          />
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-muted-foreground">
            12 out of 10 · a client&rsquo;s actual rating
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {/* Real WhatsApp message received by Chene in the office */}
          <figure data-tilt className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-md bg-[#25D366]/10 px-2.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-[#4ae08a]">
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </span>
              <QuoteIcon className="h-6 w-6 text-secondary/50" aria-hidden="true" />
            </div>
            <blockquote className="mt-5 flex-1">
              <div className="rounded-xl rounded-bl-sm border border-border bg-background/70 p-4 text-[0.98rem] leading-relaxed text-foreground/85">
                &ldquo;Thank you so much Chene 🙏 I am at ease now. Your team is amazing, I must tell you 👌 Now we know who to call for our regular services 🤗&rdquo;
              </div>
            </blockquote>
            <figcaption className="mt-6 border-t border-border pt-5">
              <div className="text-sm font-semibold text-foreground">Client message</div>
              <div className="mt-0.5 text-xs text-muted-foreground">Received by Chene · our office</div>
              <div className="mt-3 inline-flex rounded-md bg-primary/[0.07] px-2.5 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-primary">
                Regular-services client
              </div>
            </figcaption>
          </figure>

          {/* Afrikaans client — the 12/10 rating */}
          <figure data-tilt className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <QuoteIcon className="h-6 w-6 text-secondary/50" aria-hidden="true" />
              <div className="font-display text-[2rem] leading-none jj-aqua-text" aria-label="Rated 12 out of 10">
                12<span className="text-[1.05rem] text-muted-foreground">/10</span>
              </div>
            </div>
            <blockquote className="mt-5 flex-1 text-[0.98rem] leading-relaxed text-foreground/85">
              <p lang="af">
                &ldquo;Ons sal beslis weer in die toekoms gebruik maak van jul diens. Vir &rsquo;n rating uit 10 gee ek jul &rsquo;n 12.&rdquo;
              </p>
              <p className="mt-3 text-[0.85rem] leading-relaxed text-muted-foreground">
                &ldquo;We will definitely make use of your service again. On a rating out of 10, I give you a 12.&rdquo;
              </p>
            </blockquote>
            <figcaption className="mt-6 border-t border-border pt-5">
              <div className="text-sm font-semibold text-foreground">Direct client</div>
              <div className="mt-0.5 text-xs text-muted-foreground">Borehole services · Afrikaans</div>
              <div className="mt-3 inline-flex rounded-md bg-primary/[0.07] px-2.5 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-primary">
                Rated 12 out of 10
              </div>
            </figcaption>
          </figure>

          {/* SA Home Loans panel letters */}
          <figure data-tilt className="flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex rounded-md bg-primary/[0.07] px-2.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-primary">
                Panel partner
              </span>
              <QuoteIcon className="h-6 w-6 text-secondary/50" aria-hidden="true" />
            </div>
            <blockquote className="mt-5 flex-1 text-[0.98rem] leading-relaxed text-foreground/85">
              <p>
                &ldquo;Care, commitment and communication are values that you exude. You and your team are simply amazing.&rdquo;
              </p>
              <p className="mt-3 text-[0.85rem] leading-relaxed text-muted-foreground">
                &ldquo;Dear William — thank you for the excellent work delivered on this claim. The client described the team as professional and friendly, with quality work completed.&rdquo;
              </p>
            </blockquote>
            <figcaption className="mt-6 border-t border-border pt-5">
              <div className="text-sm font-semibold text-foreground">SA Home Loans</div>
              <div className="mt-0.5 text-xs text-muted-foreground">Insurance panel · letters on file</div>
              <div className="mt-3 inline-flex rounded-md bg-primary/[0.07] px-2.5 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-primary">
                Partner letters · on file
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
