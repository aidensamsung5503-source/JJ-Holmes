"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Mail, Phone } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const faqs = [
  {
    question: "How deep will my borehole need to be?",
    answer:
      "Depth is set by the local aquifer, not a fixed number. In Gauteng, productive zones typically sit between 60 and 180 m; in the Karoo we have hit yield at 30 m and drilled to 250 m. We run a geophysical survey before quoting so you know the target depth and probability of success before we mobilise.",
  },
  {
    question: "Steel or PVC casing — which is better?",
    answer:
      "PVC Class 9 or 12 is standard below 150 m in stable formations: corrosion-proof and cost-effective. Steel to SABS 62 is required for deeper holes, collapsing formations, dolomitic areas and screens that need structural rigidity. We specify per SANS 10299 from your geology log.",
  },
  {
    question: "What is a safe yield and how is it tested?",
    answer:
      "Safe yield is the maximum sustainable abstraction without depleting the aquifer. We run a step-drawdown test to establish well efficiency, a constant-rate test at the selected rate, then monitor recovery. Certification follows SANS 10299 and is valid for five years.",
  },
  {
    question: "How do you size the pump correctly?",
    answer:
      "We match the pump curve to your duty point: required flow at required head, where head is static water level plus drawdown plus friction loss plus discharge pressure. We use Grundfos WebCAPS or Lorentz COMPASS with your test data, then verify the installation on site. Oversizing wastes energy; undersizing fails to deliver.",
  },
  {
    question: "Do I need a variable speed drive?",
    answer:
      "Recommended for municipal backup, irrigation with varying zones, solar systems and any site where demand fluctuates. Benefits include 20–40% energy savings, soft start with no water hammer, dry-run protection and constant pressure. We use Grundfos CU3xx or Lorentz PSk controllers.",
  },
  {
    question: "Can solar run my pump at night?",
    answer:
      "Direct-drive solar runs only in daylight. For 24-hour supply you need battery backup, a grid-tied hybrid with VSD, or storage tanks sized for overnight demand. Tank storage plus daytime solar pumping is usually the most cost-effective architecture, and we model your consumption before recommending.",
  },
  {
    question: "What does annual maintenance include?",
    answer:
      "From R2,800: pump inspection (amperage, vibration, insulation), flow and pressure verification, electrical panel check, VSD parameter review, filtration service, water-quality spot test, yield spot check and a digital job card with photos. Contract clients receive priority emergency response and a 10% parts discount.",
  },
  {
    question: "What permits do I need?",
    answer:
      "Domestic use under 10 kl/day needs no licence under Schedule 1 of the National Water Act, though DWS registration is recommended. Commercial and agricultural users above 10 kl/day require a Water Use Licence Application; we prepare the technical report and handle municipal submissions.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-card py-20 lg:py-28" aria-labelledby="faq-heading">
      <div className="section-container">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Technical FAQ"
              title={<span id="faq-heading">Straight answers, before you spend.</span>}
              description="The questions we are asked most often on site. If yours is not here, call and speak to an engineer — not a call centre."
            />

            <div className="mt-8 rounded-2xl border border-border bg-background p-5">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
                Speak to a specialist
              </p>
              <a
                href="tel:+27697823969"
                className="mt-3 flex items-center gap-2.5 font-display text-lg font-bold text-foreground transition-colors hover:text-primary"
              >
                <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
                069 782 3969
              </a>
              <a
                href="mailto:jjholmesboreholepumps@co.za"
                className="mt-2 flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                jjholmesboreholepumps@co.za
              </a>
              <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                Mon–Fri 07:00–17:00 · Sat 08:00–13:00 · 24/7 emergency line
              </p>
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {faqs.map((faq, index) => {
              const isOpen = open === index;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="font-display text-[1.02rem] font-bold leading-snug text-foreground">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-primary" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <motion.div
                    id={`faq-panel-${index}`}
                    initial={false}
                    animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 pr-10 text-[0.95rem] leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
