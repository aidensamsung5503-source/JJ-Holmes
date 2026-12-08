"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

const credentials = ["SABS 10299", "SANS 241", "DWS registered", "CIDB Grade 4"];

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
};

export function Hero() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-background pb-16 pt-28 lg:pb-24 lg:pt-36"
      aria-labelledby="hero-heading"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(60% 55% at 85% 10%, hsl(190 60% 22% / 0.06) 0%, transparent 70%), radial-gradient(45% 40% at 0% 60%, hsl(28 35% 42% / 0.05) 0%, transparent 70%)",
        }}
      />

      <div className="section-container relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div>
            <motion.p
              {...fadeUp}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="inline-flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
              Est. 1984 · Gauteng & surrounds
            </motion.p>

            <motion.h1
              id="hero-heading"
              {...fadeUp}
              transition={{ duration: 0.6, delay: 0.06, ease: "easeOut" }}
              className="mt-6 font-display text-[2.6rem] font-bold leading-[1.03] tracking-tight text-foreground text-balance sm:text-[3.3rem] lg:text-[3.7rem]"
            >
              Clean water,
              <br />
              <span className="text-primary">engineered to last.</span>
            </motion.h1>

            <motion.p
              {...fadeUp}
              transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
              className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted-foreground"
            >
              Borehole drilling, premium pump installations and solar water systems for homes,
              farms and businesses. One specialist team, from the first survey to lifelong
              maintenance. Based in Gauteng, we keep the whole water system — survey, drill, pump
              and solar — under one roof across Gauteng and surrounding areas.
            </motion.p>

            <motion.div
              {...fadeUp}
              transition={{ duration: 0.6, delay: 0.18, ease: "easeOut" }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <button type="button" onClick={() => go("quote")} className="btn-primary h-12 gap-2 px-6 text-[0.95rem]">
                Request a quote
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="m-0 inline-flex h-12 items-center gap-2.5 rounded-lg border border-primary/25 bg-primary/[0.07] px-4 text-[0.9rem] font-medium text-foreground/85">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
                </span>
                Available now
              </p>
            </motion.div>

            <motion.ul
              {...fadeUp}
              transition={{ duration: 0.6, delay: 0.24, ease: "easeOut" }}
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {credentials.map((item) => (
                <li key={item} className="flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: "easeOut" }}
            className="relative"
          >
            <div className="overflow-hidden rounded-3xl bg-primary shadow-[0_30px_60px_-30px_hsl(190_60%_22%_/_0.5)] ring-1 ring-primary/20">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-primary-foreground/85">
                <span>System overview</span>
                <span className="flex items-center gap-1.5 text-primary-foreground/85">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
                  Nominal
                </span>
              </div>
              <img
                src={`${import.meta.env.BASE_URL}images/borehole-cutaway.jpg`}
                alt="Solar borehole system cutaway: solar array and storage tank at ground level, borehole casing through soil and rock past the 60 metre water table to a submersible pump in the aquifer at 180 metres"
                width={1113}
                height={944}
                fetchPriority="high"
                className="block w-full"
              />
              <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10">
                {[
                  { value: "180 m", label: "Typical depth" },
                  { value: "18 m³/h", label: "Tested yield" },
                  { value: "Zero", label: "Grid cost" },
                ].map((stat) => (
                  <div key={stat.label} className="px-4 py-4">
                    <div className="font-display text-lg font-bold text-primary-foreground">{stat.value}</div>
                    <div className="mt-0.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-primary-foreground/85">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
