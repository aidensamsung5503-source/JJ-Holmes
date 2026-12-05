"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Phone } from "lucide-react";

const credentials = ["SABS 10299", "SANS 241", "DWS registered", "CIDB Grade 4"];

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
};

function SystemSchematic() {
  return (
    <svg
      viewBox="0 0 420 330"
      className="w-full"
      role="img"
      aria-label="Schematic of a solar-powered borehole water system: solar array, storage tank, pump controller, borehole casing and submersible pump in an aquifer"
    >
      <defs>
        <pattern id="aquifer-dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="hsl(190 45% 65% / 0.35)" />
          <circle cx="7" cy="7" r="1" fill="hsl(190 45% 65% / 0.25)" />
        </pattern>
        <linearGradient id="casing-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(190 20% 78%)" />
          <stop offset="45%" stopColor="hsl(190 20% 96%)" />
          <stop offset="100%" stopColor="hsl(190 20% 68%)" />
        </linearGradient>
        <linearGradient id="panel-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(190 45% 45%)" />
          <stop offset="100%" stopColor="hsl(190 55% 26%)" />
        </linearGradient>
      </defs>

      {/* sky */}
      <rect x="0" y="0" width="420" height="140" fill="hsl(190 40% 30% / 0.18)" />
      <circle cx="372" cy="38" r="15" fill="hsl(40 80% 62% / 0.28)" />
      <circle cx="372" cy="38" r="7" fill="hsl(40 80% 66% / 0.55)" />

      {/* ground line */}
      <line x1="0" y1="140" x2="420" y2="140" stroke="hsl(45 20% 88% / 0.7)" strokeWidth="1.4" />

      {/* strata */}
      <rect x="0" y="140" width="420" height="42" fill="hsl(28 40% 55% / 0.14)" />
      <rect x="0" y="182" width="420" height="46" fill="hsl(28 30% 45% / 0.12)" />
      <rect x="0" y="228" width="420" height="46" fill="hsl(190 20% 55% / 0.12)" />
      <rect x="0" y="274" width="420" height="46" fill="url(#aquifer-dots)" />
      <line x1="0" y1="274" x2="420" y2="274" stroke="hsl(190 45% 70% / 0.4)" strokeWidth="0.8" strokeDasharray="3 4" />

      {/* water table */}
      <line x1="0" y1="212" x2="420" y2="212" stroke="hsl(190 45% 72% / 0.45)" strokeWidth="0.9" strokeDasharray="6 5" />
      <text x="14" y="207" fill="hsl(190 45% 82% / 0.65)" fontSize="7" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
        WATER TABLE
      </text>

      {/* solar array */}
      <g>
        <line x1="62" y1="140" x2="62" y2="108" stroke="hsl(45 20% 85% / 0.6)" strokeWidth="2" />
        <path d="M28 108 L92 90 L110 118 L46 136 Z" fill="url(#panel-glass)" stroke="hsl(45 20% 90% / 0.45)" strokeWidth="1" />
        <path d="M46 102 L64 97 M56 120 L74 115 M70 96 L88 91" stroke="hsl(45 20% 92% / 0.35)" strokeWidth="0.8" />
        <text x="34" y="70" fill="hsl(45 30% 92% / 0.6)" fontSize="7" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">
          SOLAR ARRAY
        </text>
      </g>

      {/* storage tank */}
      <g>
        <rect x="316" y="86" width="62" height="54" rx="8" fill="hsl(190 30% 82% / 0.2)" stroke="hsl(190 25% 88% / 0.55)" strokeWidth="1.2" />
        <ellipse cx="347" cy="86" rx="31" ry="6" fill="hsl(190 30% 88% / 0.25)" stroke="hsl(190 25% 88% / 0.5)" strokeWidth="1" />
        <line x1="330" y1="140" x2="330" y2="112" stroke="hsl(45 20% 85% / 0.4)" strokeWidth="1.5" />
        <line x1="364" y1="140" x2="364" y2="112" stroke="hsl(45 20% 85% / 0.4)" strokeWidth="1.5" />
        <text x="316" y="70" fill="hsl(45 30% 92% / 0.6)" fontSize="7" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">
          STORAGE
        </text>
      </g>

      {/* controller */}
      <g>
        <rect x="260" y="108" width="34" height="32" rx="3" fill="hsl(190 30% 88% / 0.12)" stroke="hsl(190 25% 88% / 0.45)" strokeWidth="1" />
        <circle cx="269" cy="118" r="2" fill="hsl(40 80% 62%)" />
        <line x1="276" y1="118" x2="288" y2="118" stroke="hsl(190 25% 90% / 0.4)" strokeWidth="1.4" />
        <line x1="269" y1="126" x2="288" y2="126" stroke="hsl(190 25% 90% / 0.3)" strokeWidth="1.4" />
        <line x1="269" y1="132" x2="283" y2="132" stroke="hsl(190 25% 90% / 0.3)" strokeWidth="1.4" />
      </g>

      {/* delivery pipe */}
      <path
        d="M277 140 L277 150 L210 150"
        fill="none"
        stroke="hsl(28 45% 62% / 0.75)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* borehole casing */}
      <rect x="199" y="140" width="14" height="170" rx="2" fill="url(#casing-steel)" />
      <g stroke="hsl(190 30% 25% / 0.45)" strokeWidth="1">
        <line x1="200" y1="248" x2="212" y2="248" />
        <line x1="200" y1="256" x2="212" y2="256" />
        <line x1="200" y1="264" x2="212" y2="264" />
        <line x1="200" y1="272" x2="212" y2="272" />
        <line x1="200" y1="280" x2="212" y2="280" />
      </g>

      {/* pump */}
      <rect x="198" y="288" width="16" height="22" rx="2" fill="hsl(28 50% 55%)" stroke="hsl(28 40% 70%)" strokeWidth="0.8" />
      <line x1="206" y1="148" x2="206" y2="288" stroke="hsl(28 45% 65% / 0.6)" strokeWidth="1" strokeDasharray="5 4" />

      {/* wellhead */}
      <rect x="191" y="136" width="30" height="8" rx="2" fill="hsl(190 20% 85%)" />
      <text x="232" y="136" fill="hsl(45 30% 92% / 0.6)" fontSize="7" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">
        BOREHOLE
      </text>

      {/* depth ticks */}
      <g fill="hsl(45 30% 92% / 0.45)" fontSize="7" fontFamily="JetBrains Mono, monospace">
        <text x="14" y="146">0 m</text>
        <text x="14" y="216">60 m</text>
        <text x="14" y="278">120 m</text>
        <text x="14" y="318">180 m</text>
      </g>
      <g stroke="hsl(45 30% 92% / 0.28)" strokeWidth="0.9">
        <line x1="46" y1="142" x2="60" y2="142" />
        <line x1="46" y1="212" x2="60" y2="212" />
        <line x1="46" y1="274" x2="60" y2="274" />
      </g>
    </svg>
  );
}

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
              <a href="tel:+27697823969" className="btn-outline h-12 gap-2 px-6 text-[0.95rem]">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <Phone className="h-4 w-4" />
                069 782 3969
                <span className="sr-only">Available Now</span>
              </a>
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
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-primary-foreground/50">
                <span>System overview</span>
                <span className="flex items-center gap-1.5 text-primary-foreground/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                  Nominal
                </span>
              </div>
              <div className="px-4 pt-3">
                <SystemSchematic />
              </div>
              <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10">
                {[
                  { value: "180 m", label: "Typical depth" },
                  { value: "18 m³/h", label: "Tested yield" },
                  { value: "Zero", label: "Grid cost" },
                ].map((stat) => (
                  <div key={stat.label} className="px-4 py-4">
                    <div className="font-display text-lg font-bold text-primary-foreground">{stat.value}</div>
                    <div className="mt-0.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-primary-foreground/45">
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
