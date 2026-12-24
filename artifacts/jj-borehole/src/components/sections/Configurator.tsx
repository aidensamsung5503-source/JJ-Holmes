"use client";

import { useState } from "react";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

type Property = "home" | "farm" | "business" | "estate";
type Power = "grid" | "solar" | "hybrid";
type Usage = "light" | "moderate" | "heavy";

const PROPERTY_OPTIONS: Array<{ value: Property; short: string; full: string }> = [
  { value: "home", short: "Home", full: "Family home" },
  { value: "farm", short: "Farm", full: "Farm / smallholding" },
  { value: "business", short: "Business", full: "Commercial premises" },
  { value: "estate", short: "Estate", full: "Large estate / multiple buildings" },
];

const POWER_OPTIONS: Array<{ value: Power; short: string; full: string }> = [
  { value: "grid", short: "Grid", full: "Municipal grid" },
  { value: "solar", short: "Solar", full: "Solar (off-grid)" },
  { value: "hybrid", short: "Hybrid", full: "Solar + grid backup" },
];

const USAGE_OPTIONS: Array<{ value: Usage; short: string; full: string }> = [
  { value: "light", short: "Light", full: "Light (household, garden)" },
  { value: "moderate", short: "Moderate", full: "Moderate (household + pool / irrigation)" },
  { value: "heavy", short: "Heavy", full: "Heavy (farm, livestock, commercial)" },
];

/**
 * Indicative estimate only — built around Franklin Electric AIM
 * (Application, Installation & Maintenance) motor guidelines.
 * This is NOT a quote and NOT a final Franklin specification.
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

  const cooling =
    motor.kw >= 2.2
      ? `Franklin AIM: ≥3 hp 4″ motors require ≥0.25 ft/s (7.6 cm/s) cooling flow past the motor — fit a flow-inducer sleeve if the well/casing cannot provide it${isLargeProperty ? " (larger 200 mm casing lowers velocity — sleeve likely required)" : ""}.`
      : "Franklin AIM: 4″ motors ≤2 hp have no specified minimum cooling flow (flow must still be > 0) — set in the open casing section, never in the screen zone without a sleeve.";

  const setting =
    "Inlet below the dynamic (pumping) level with NPSH margin; motor ≥3 m (10 ft) above the borehole bottom; never resting on the bottom or inside the screen/perforations without a flow sleeve.";

  const protection = threePhase
    ? "Class 10 quick-trip overloads (SubMonitor-type protection recommended on larger motors), correctly sized earthed surge/lightning arrestor, phase/current balance within 5%. Positive-sealing check valve (never swing type) in the pump or within 7.6 m (25 ft), below drawdown level."
    : "Correctly sized overload in the Franklin control box, earthed surge/lightning protection, cable sized from Franklin AIM cable tables for the setting depth. Positive-sealing check valve (never swing type) in the pump or within 7.6 m (25 ft), below drawdown level.";

  const controls =
    power !== "grid"
      ? "Franklin controller limits: never above motor nameplate amps, ≥30 Hz minimum speed, minimum cooling flow maintained even at lowest speed, ≤60 s between starts; cable length/filter requirements checked on long or ≥380 V runs."
      : threePhase
      ? "Franklin 3-phase control/protection matched to the motor; if constant pressure/VSD is later required, it must stay inside Franklin VSD limits (nameplate amps, ≥30 Hz, cooling flow at lowest speed)."
      : "Franklin 3-wire control box (capacitor/relay + overload) sized to the motor — single-phase motors are not to be run on a non-Franklin VFD.";

  return { depth, pump, power: powerText, tank, casing, summary, cooling, setting, protection, controls };
}

function PillGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; short: string; full: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <div className="mb-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-secondary">
        {label}
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              title={option.full}
              onClick={() => onChange(option.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-foreground/70 hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {option.short}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ConfiguratorSection() {
  const [property, setProperty] = useState<Property>("home");
  const [power, setPower] = useState<Power>("solar");
  const [usage, setUsage] = useState<Usage>("moderate");

  const result = configure(property, power, usage);
  const propertyFull = PROPERTY_OPTIONS.find((o) => o.value === property)?.full ?? property;
  const powerFull = POWER_OPTIONS.find((o) => o.value === power)?.full ?? power;
  const usageFull = USAGE_OPTIONS.find((o) => o.value === usage)?.full ?? usage;

  const waText =
    `Borehole configurator ESTIMATE request (estimate only, not a quote)\n` +
    `Property: ${propertyFull}\n` +
    `Water usage: ${usageFull}\n` +
    `Power: ${powerFull}\n` +
    `Indicative Franklin-based estimate: ${result.depth} · ${result.pump} · ${result.tank}\n` +
    `Casing: ${result.casing}\n` +
    `Please confirm the final Franklin specification after a site assessment.`;

  const specs = [
    { label: "Drilling depth", value: result.depth },
    { label: "Motor / pump (est.)", value: result.pump },
    { label: "Power (est.)", value: result.power },
    { label: "Storage tank", value: result.tank },
    { label: "Casing", value: result.casing },
  ];

  return (
    <section id="configurator" className="bg-background py-16 lg:py-20" aria-labelledby="configurator-heading">
      <div className="section-container max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Configure your system"
            title={<span id="configurator-heading">Borehole configurator.</span>}
            description="Pick three things — get an indicative Franklin-based system profile in seconds."
          />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-amber-400">
            <TriangleAlert className="h-3 w-3" aria-hidden="true" />
            Estimate only — not a quote
          </span>
        </div>

        <div className="mt-8 grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-[0.85fr_1.15fr]">
          {/* System graphic (ground level → aquifer) */}
          <div className="group relative min-h-56 overflow-hidden lg:min-h-full">
            <img
              src={`${import.meta.env.BASE_URL}images/configurator-water.jpg`}
              alt="Clear borehole water spraying from a borehole drilling rig at the moment of the water strike"
              width={653}
              height={869}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            {/* Blueprint corner ticks — subtle technical identity, same motif as other sections */}
            <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-white/40" aria-hidden="true" />
            <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-white/40" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-white/40" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-white/40" aria-hidden="true" />
            {/* Soft top sheen for depth */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/5 to-transparent" aria-hidden="true" />
            {/* Bottom scrim keeps caption text readable over the image */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" aria-hidden="true" />
          </div>

          {/* Controls + result */}
          <div className="p-5 sm:p-7">
            <div className="space-y-4">
              <PillGroup<Property> label="01 · Property" options={PROPERTY_OPTIONS} value={property} onChange={setProperty} />
              <PillGroup<Power> label="02 · Power" options={POWER_OPTIONS} value={power} onChange={setPower} />
              <PillGroup<Usage> label="03 · Daily water usage" options={USAGE_OPTIONS} value={usage} onChange={setUsage} />
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <p className="font-display text-lg font-bold leading-snug text-foreground">
                {result.summary}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3.5 lg:grid-cols-3">
                {specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold leading-snug text-foreground">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <details className="group mt-5 rounded-lg border border-border bg-muted/40 px-4 py-3">
                <summary className="cursor-pointer list-none font-mono text-[0.72rem] uppercase tracking-[0.16em] text-primary marker:hidden">
                  Franklin AIM notes behind this estimate
                </summary>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-[0.8125rem] leading-relaxed text-foreground/80">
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
              </details>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <a
                  href={`https://wa.me/27697823969?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary h-11 flex-1 justify-center gap-2 text-sm font-semibold"
                >
                  Send this estimate on WhatsApp
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="mailto:william@jjholmesboreholepumps.co.za"
                  className="btn-outline inline-flex h-11 items-center justify-center px-5 text-sm"
                >
                  Email instead
                </a>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-2 text-right text-[0.72rem] text-muted-foreground/60">
          Water strike photo: P.J. Kradolfer · CC BY-SA 4.0 · Wikimedia Commons
        </p>

        <p className="mt-3 flex items-start gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            <strong className="text-foreground">Estimate only:</strong> no prices, no binding quote and no
            final Franklin specification — final motor, pump, cable and controls are confirmed after a
            site assessment and yield/dynamic-level test, then quoted in writing.
          </span>
        </p>
      </div>
    </section>
  );
}
