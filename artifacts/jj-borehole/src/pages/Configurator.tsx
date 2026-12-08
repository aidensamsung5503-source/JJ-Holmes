"use client";

import { useState } from "react";
import { ArrowRight, Droplets, Gauge, Sun, Wrench, Waves } from "lucide-react";
import { SectionHeading } from "@/components/sections/SectionHeading";

type Property = "home" | "farm" | "business" | "estate";
type Power = "grid" | "solar" | "hybrid";
type Usage = "light" | "moderate" | "heavy";

const PROPERTY_LABELS: Record<Property, string> = {
  home: "Family home",
  farm: "Farm / smallholding",
  business: "Commercial premises",
  estate: "Large estate / multiple buildings",
};

const POWER_LABELS: Record<Power, string> = {
  grid: "Municipal grid",
  solar: "Solar (off-grid)",
  hybrid: "Solar + grid backup",
};

const USAGE_LABELS: Record<Usage, string> = {
  light: "Light (household, garden)",
  moderate: "Moderate (household + pool / irrigation)",
  heavy: "Heavy (farm, livestock, commercial)",
};

interface ConfigResult {
  depth: string;
  pump: string;
  power: string;
  tank: string;
  casing: string;
  summary: string;
}

function configure(property: Property, power: Power, usage: Usage): ConfigResult {
  // Purely indicative — no prices, no binding quote. Confirmed on site assessment.
  const depth =
    usage === "heavy"
      ? "120–220 m"
      : usage === "moderate"
      ? "80–160 m"
      : "60–120 m";

  const pump =
    usage === "heavy"
      ? "2.2–4 kW submersible (VSD)"
      : usage === "moderate"
      ? "1.1–2.2 kW submersible"
      : "0.75–1.5 kW submersible";

  const tank =
    usage === "heavy"
      ? "10 kL + steel"
      : usage === "moderate"
      ? "5 kL JoJo / SBS"
      : "2.5–5 kL JoJo";

  const casing =
    property === "estate" || property === "business"
      ? "165–200 mm SABS PVC / steel"
      : "165 mm SABS PVC";

  const powerText =
    power === "solar"
      ? "2–5 kW MPPT solar array"
      : power === "hybrid"
      ? "Solar + grid changeover"
      : "Grid-fed with solar-ready provision";

  const summary =
    property === "farm"
      ? "Farm supply — borehole, constant-pressure pump and storage tank sized to your duty point."
      : property === "business"
      ? "Commercial supply — borehole, VSD pump and backup storage sized to building demand."
      : property === "estate"
      ? "Estate supply — deep borehole, high-yield pump and multiple storage tanks."
      : "Domestic supply — borehole, submersible pump and pressure tank for the home.";

  return { depth, pump, power: powerText, tank, casing, summary };
}

export default function Configurator() {
  const [property, setProperty] = useState<Property>("home");
  const [power, setPower] = useState<Power>("solar");
  const [usage, setUsage] = useState<Usage>("moderate");

  const result = configure(property, power, usage);

  // WhatsApp deep-link carrying the configured summary (no prices).
  const waText =
    `Borehole configurator request\n` +
    `Property: ${PROPERTY_LABELS[property]}\n` +
    `Water usage: ${USAGE_LABELS[usage]}\n` +
    `Power: ${POWER_LABELS[power]}\n` +
    `Indicative: ${result.depth} · ${result.pump} · ${result.tank}\n` +
    `Casing: ${result.casing}\n` +
    `Please arrange a site assessment.`;

  return (
    <section id="configurator" className="bg-background section-py-lg relative overflow-hidden" aria-labelledby="config-heading">
      <div className="absolute inset-0 tech-grid opacity-[0.02] pointer-events-none" />
      <div className="section-container relative z-10 max-w-4xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Configure your system"
            title={<span id="config-heading">Borehole configurator.</span>}
            description="Select your property and needs below. The result is an indicative system profile only — no prices, no commitment. A written quote follows a site assessment."
          />
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {/* ── Inputs column ────────────────────────────────────── */}
          <div className="space-y-5 lg:col-span-1">
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-secondary">
                01 · Property type
              </div>
              <div className="flex flex-col gap-2">
                {Object.entries(PROPERTY_LABELS).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={property === key}
                    onClick={() => setProperty(key as Property)}
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-all ${
                      property === key
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-foreground/70 hover:border-primary/30 hover:bg-muted/40"
                    }`}
                  >
                    <div className="h-5 w-5 shrink-0 rounded-full border-2 transition-colors">
                      {property === key ? (
                        <div className="mx-1 h-2 w-2 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-secondary">
                02 · Power source
              </div>
              <div className="flex flex-col gap-2">
                {Object.entries(POWER_LABELS).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={power === key}
                    onClick={() => setPower(key as Power)}
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-all ${
                      power === key
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-foreground/70 hover:border-primary/30 hover:bg-muted/40"
                    }`}
                  >
                    <div className="h-5 w-5 shrink-0 rounded-full border-2 transition-colors">
                      {power === key ? (
                        <div className="mx-1 h-2 w-2 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-secondary">
                03 · Daily water usage
              </div>
              <div className="flex flex-col gap-2">
                {Object.entries(USAGE_LABELS).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={usage === key}
                    onClick={() => setUsage(key as Usage)}
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-all ${
                      usage === key
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-foreground/70 hover:border-primary/30 hover:bg-muted/40"
                    }`}
                  >
                    <div className="h-5 w-5 shrink-0 rounded-full border-2 transition-colors">
                      {usage === key ? (
                        <div className="mx-1 h-2 w-2 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Result column ───────────────────────────────────── */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-px bg-primary opacity-30" />
              <div className="flex flex-col gap-5 md:flex-row md:items-start">
                <div className="flex-1 space-y-5 md:pr-8">
                  <div>
                    <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-secondary">
                      Recommended system profile
                    </span>
                    <h3 className="mt-1 font-display text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                      Indicative only — not a quote
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {result.summary}
                    </p>
                  </div>

                  <dl className="grid gap-4 md:grid-cols-3 border-t border-border pt-6">
                    {[
                      { label: "Drilling depth", value: result.depth, icon: Droplets },
                      { label: "Pump", value: result.pump, icon: Wrench },
                      { label: "Power", value: result.power, icon: Sun },
                      { label: "Storage tank", value: result.tank, icon: Waves },
                      { label: "Casing", value: result.casing, icon: Gauge },
                    ].map((item) => {
                      const Icon = item.icon as React.ComponentType<any>;
                      return (
                        <div key={item.label} className="flex flex-col gap-1.5">
                          <dt className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-muted-foreground">
                            {item.label}
                          </dt>
                          <dd className="font-display text-sm font-bold leading-tight text-foreground">
                            {item.value}
                          </dd>
                          <Icon className="h-4 w-4 shrink-0 text-primary/30" aria-hidden="true" />
                        </div>
                      );
                    })}
                  </dl>

                  <p className="mt-5 text-xs text-muted-foreground/70 font-mono leading-relaxed">
                    Depths, pumps and tank sizes are starting points only. Final specification is confirmed after
                    a site assessment and yield test. No prices are shown online — quotes are issued in writing
                    after your site visit.
                  </p>
                </div>

                <div className="flex-1 mt-6 md:mt-0">
                  <a
                    href={`https://wa.me/27697823969?text=${encodeURIComponent(waText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col gap-3"
                  >
                    <button
                      type="button"
                      className="btn-primary w-full justify-center gap-2 text-sm font-semibold"
                    >
                      Message on WhatsApp
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">
                      Your configured details are pre-filled in the message
                    </span>
                  </a>

                  <div className="mt-5 rounded-lg border border-border bg-muted p-4">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 h-4 w-4 shrink-0 rounded-full bg-primary/10 text-primary">
                        <div className="mx-1 h-2 w-2 rounded-full bg-primary" />
                      </div>
                      <div className="text-sm text-foreground/80 leading-relaxed">
                        Prefer email? Send the same details to{" "}
                        <a href="mailto:jjholmesboreholepumps@co.za" className="text-primary underline">
                          jjholmesboreholepumps@co.za
                        </a>
                        .
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
