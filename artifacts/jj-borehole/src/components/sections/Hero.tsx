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
            <figure className="group relative rounded-[20px] bg-gradient-to-br from-white/25 via-white/5 to-cyan-300/25 p-px shadow-[0_36px_72px_-32px_rgba(0,16,32,0.65)]">
              <div className="relative overflow-hidden rounded-[19px] bg-muted">
                <img
                  src={`${import.meta.env.BASE_URL}images/borehole-cutaway.jpg`}
                  alt="Solar borehole system cutaway: solar array and storage tank at ground level, borehole casing through soil and rock past the 60 metre water table to a submersible pump in the aquifer at 180 metres"
                  width={1113}
                  height={944}
                  fetchPriority="high"
                  className="block w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                {/* soft top sheen + bottom scrim (craft, not chrome) */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/10 to-transparent" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" aria-hidden="true" />
                {/* blueprint corner ticks */}
                <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-white/50" aria-hidden="true" />
                <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-white/50" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-white/50" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-white/50" aria-hidden="true" />
                {/* minimal glass stat chips */}
                <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-black/35 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/95 ring-1 ring-white/20 backdrop-blur-md">
                    180 m typical depth
                  </span>
                  <span className="rounded-full bg-black/35 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white/95 ring-1 ring-white/20 backdrop-blur-md">
                    18 m³/h tested yield
                  </span>
                </div>
              </div>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
