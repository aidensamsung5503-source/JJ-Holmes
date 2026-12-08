"use client";

import { useState } from "react";
import { ArrowRight, Droplets, Gauge, Sun, Wrench, Waves, TriangleAlert, ShieldCheck } from "lucide-react";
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

/**
 * Indicative estimate only — built around Franklin Electric AIM
 * (Application, Installation & Maintenance) motor guidelines.
 * This is NOT a quote and NOT a final Franklin specification.
 * Final motor/pump/cable/control selection is confirmed only after a
 * site assessment, yield + dynamic-level test and water-quality check.
 */
interface ConfigResult {
  depth: string;
  pump: string;
  power: string;
  tank: string;
  casing: string;
  summary: string;
  cooling: string;
  setting: string;
  protection: string;
  controls: string;
}

function configure(property: Property, power: Power, usage: Usage): ConfigResult {
  const isLargeProperty = property === "estate" || property === "business";

  // Indicative Franklin motor size (kW / hp) by duty — ESTIMATE ONLY.
  const motor =
    usage === "light"
      ? { kw: 0.75, hp: "1 hp" }
      : usage === "moderate"
      ? isLargeProperty
        ? { kw: 2.2, hp: "3 hp" }
        : { kw: 1.5, hp: "2 hp" }
      : isLargeProperty
      ? { kw: 5.5, hp: "7.5 hp" }
      : { kw: 3.0, hp: "4 hp" };

  // Franklin AIM: solar / constant-pressure (VSD) applications use a
  // 3-phase motor with a Franklin controller. Single-phase 2-/3-wire
  // motors must NOT be run on a non-Franklin VFD (warranty void) —
  // they require the correct Franklin control box instead.
  const threePhase = motor.kw >= 3.0 || power !== "grid";
  const phaseText = threePhase ? "3-phase" : "single-phase";

  const depth =
    usage === "heavy"
      ? "120–220 m (indicative)"
      : usage === "moderate"
      ? "80–160 m (indicative)"
      : "60–120 m (indicative)";

  const pump = `4″ Franklin-type submersible — ${motor.kw.toString().replace(".", ",")} kW (${motor.hp}), ${phaseText}, water-lubricated motor`;

  const tank =
    usage === "heavy"
      ? "10 kL + steel (indicative)"
      : usage === "moderate"
      ? "5 kL JoJo / SBS (indicative)"
      : "2.5–5 kL JoJo (indicative)";

  const casing = isLargeProperty
    ? "200 mm casing — cooling velocity checked, flow-inducer sleeve likely required (Franklin AIM)"
    : "165 mm casing for 4″ motor (indicative)";

  const powerText =
    power === "solar"
      ? "Solar array + Franklin solar MPPT controller, 3-phase motor; dry-run / low-level cut-off required"
      : power === "hybrid"
      ? "Solar + grid changeover with Franklin controller, 3-phase motor; dry-run protection required"
      : threePhase
      ? "Grid supply, 3-phase Franklin motor with Franklin controller/protection"
      : "Grid supply, single-phase Franklin motor + Franklin control box";

  const summary =
    property === "farm"
      ? "Farm supply estimate — Franklin submersible sized to the duty point, set below the dynamic level."
      : property === "business"
      ? "Commercial estimate — Franklin submersible + Franklin controller, sized to building demand."
      : property === "estate"
      ? "Estate estimate — higher-duty Franklin submersible with storage sized to multiple buildings."
      : "Domestic estimate — Franklin submersible + pressure control for the home.";

  // Franklin AIM cooling rule: 4″ motors ≥3 hp (2.2 kW) need ≥0.25 ft/s
  // (7.6 cm/s) water flow past the motor; a flow-inducer sleeve is required
  // where that flow cannot be achieved (oversize well, cascading/top-feeding
  // water, pump in/below screens, below casing, or in open water).
  const cooling =
    motor.kw >= 2.2
      ? `Franklin AIM: ≥3 hp 4″ motors require ≥0.25 ft/s (7.6 cm/s) cooling flow past the motor — fit a flow-inducer sleeve if the well/casing cannot provide it${isLargeProperty ? " (larger 200 mm casing lowers velocity — sleeve likely required)" : ""}.`
      : "Franklin AIM: 4″ motors ≤2 hp have no specified minimum cooling flow (flow must still be > 0) — set in the open casing section, never in the screen zone without a sleeve.";

  const setting =
    "Franklin AIM setting rule (estimate): inlet below the dynamic (pumping) level with NPSH margin; motor ≥3 m (10 ft) above the borehole bottom; never resting on the bottom or inside the screen/perforations without a flow sleeve.";

  const protection = threePhase
    ? "Franklin AIM protection: Class 10 quick-trip overloads (SubMonitor-type protection recommended on larger motors), correctly sized earthed surge/lightning arrestor, phase/current balance within 5%. Positive-sealing check valve (never swing type) in the pump or within 7.6 m (25 ft), below drawdown level."
    : "Franklin AIM protection: correctly sized overload in the Franklin control box, earthed surge/lightning protection, cable sized from Franklin AIM cable tables for the setting depth. Positive-sealing check valve (never swing type) in the pump or within 7.6 m (25 ft), below drawdown level.";

  const controls =
    power !== "grid"
      ? "Franklin controller limits (estimate): never above motor nameplate amps, ≥30 Hz minimum speed, minimum cooling flow maintained even at lowest speed, ≤60 s between starts; cable length/filter requirements checked on long or ≥380 V runs."
      : threePhase
      ? "Franklin 3-phase control/protection matched to the motor; if constant pressure/VSD is later required, it must stay inside Franklin VSD limits (nameplate amps, ≥30 Hz, cooling flow at lowest speed)."
      : "Franklin 3-wire control box (capacitor/relay + overload) sized to the motor — single-phase motors are not to be run on a non-Franklin VFD.";

  return { depth, pump, power: powerText, tank, casing, summary, cooling, setting, protection, controls };
}

export default function Configurator() {
  const [property, setProperty] = useState<Property>("home");
  const [power, setPower] = useState<Power>("solar");
  const [usage, setUsage] = useState<Usage>("moderate");

  const result = configure(property, power, usage);

  // WhatsApp deep-link carrying the ESTIMATE (no prices).
  const waText =
    `Borehole configurator ESTIMATE request (estimate only, not a quote)\n` +
    `Property: ${PROPERTY_LABELS[property]}\n` +
    `Water usage: ${USAGE_LABELS[usage]}\n` +
    `Power: ${POWER_LABELS[power]}\n` +
    `Indicative Franklin-based estimate: ${result.depth} · ${result.pump} · ${result.tank}\n` +
    `Casing: ${result.casing}\n` +
    `Please confirm the final Franklin specification after a site assessment.`;

  return (
    <section id="configurator" className="bg-background section-py-lg relative overflow-hidden" aria-labelledby="config-heading">
      <div className="absolute inset-0 tech-grid opacity-[0.02] pointer-events-none" />
      <div className="section-container relative z-10 max-w-4xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Configure your system"
            title={<span id="config-heading">Borehole configurator.</span>}
            description="Estimate only. Select your property and needs below for an indicative Franklin-based system profile. This is not a quote and not a final Franklin specification — motor, pump end, cable and controls are only confirmed after a site assessment and yield test. No prices are shown online."
          />
        </div>

        {/* ── Estimate disclaimer (always visible) ─────────────────── */}
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-400/[0.07] p-4 sm:p-5" role="note">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-amber-400">
              Estimate only — not a quote
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/85">
              The figures below are an <strong>indicative estimate</strong> based on Franklin Electric
              AIM motor guidelines. They are <strong>not a price, not a quotation and not a final
              Franklin specification</strong>. Final selection depends on site assessment, borehole
              depth, yield and dynamic water level, water quality/temperature, cable length and
              available power supply.
            </p>
          </div>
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

              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-amber-400">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                Estimate only — not a quote
              </span>

              <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-start">
                <div className="flex-1 space-y-5 md:pr-8">
                  <div>
                    <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-secondary">
                      Indicative estimate — Franklin AIM based
                    </span>
                    <h3 className="mt-1 font-display text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                      Estimate only — not a final specification
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {result.summary}
                    </p>
                  </div>

                  <dl className="grid gap-4 md:grid-cols-3 border-t border-border pt-6">
                    {[
                      { label: "Drilling depth", value: result.depth, icon: Droplets },
                      { label: "Motor / pump (est.)", value: result.pump, icon: Wrench },
                      { label: "Power (est.)", value: result.power, icon: Sun },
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

                  {/* ── Franklin AIM compliance notes for this estimate ── */}
                  <div className="rounded-xl border border-border bg-muted/40 p-4 sm:p-5">
                    <div className="flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-primary">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Franklin AIM notes behind this estimate
                    </div>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-foreground/80">
                      <li><strong className="text-foreground">Cooling:</strong> {result.cooling}</li>
                      <li><strong className="text-foreground">Setting depth:</strong> {result.setting}</li>
                      <li><strong className="text-foreground">Protection:</strong> {result.protection}</li>
                      <li><strong className="text-foreground">Controls:</strong> {result.controls}</li>
                      <li>
                        <strong className="text-foreground">Cable &amp; splices:</strong> drop cable sized from
                        Franklin AIM cable tables for the actual length, strapped to the drop pipe every
                        3 m, adhesive-lined heat-shrink splices, insulation resistance checked while lowering.
                      </li>
                    </ul>
                  </div>

                  <p className="mt-5 text-xs text-muted-foreground/70 font-mono leading-relaxed">
                    REMINDER: This page gives an indicative estimate only — no prices, no binding quote and
                    no final Franklin specification. Depths, motor sizes and tank sizes are starting points.
                    Final specification follows a site assessment and yield/dynamic-level test, and a written
                    quotation is then issued for your approval.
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
                      Your estimate details are pre-filled — please note it is an estimate only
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
