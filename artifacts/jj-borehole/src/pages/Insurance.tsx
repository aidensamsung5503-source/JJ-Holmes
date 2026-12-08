import { Link } from "wouter";
import { ArrowRight, FileText, ShieldCheck, Building2, BadgeCheck } from "lucide-react";

/*
 * INSURANCE WORK — client list
 *
 * Replace the PLACEHOLDER entries below with the real companies you have done
 * insurance-related borehole / pump work for. Logos can be swapped in as
 * public/logo-<client>.png and referenced from the public folder.
 */
const insuranceClients = [
  {
    name: "Placeholder Insurer A",
    sector: "Commercial insurance",
    work: "Borehole reinstatement & pump supply — claim #INS-001",
    logo: null, // set to "/logo-<client>.png" when available
  },
  {
    name: "Placeholder Insurer B",
    sector: "Agricultural insurance",
    work: "Farm borehole drilling & solar pump installation — claim #INS-002",
    logo: null,
  },
  {
    name: "Placeholder Insurer C",
    sector: "Property & liability",
    work: "Borehole testing & certification — claim #INS-003",
    logo: null,
  },
  {
    name: "Placeholder Insurer D",
    sector: "Industrial insurance",
    work: "Pump repair & VSD retrofit — claim #INS-004",
    logo: null,
  },
];

export default function Insurance() {
  return (
    <main id="main" className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 tech-grid opacity-[0.02] pointer-events-none" />
      <div className="container mx-auto section-py relative z-10 max-w-4xl">
        <Link href="/" className="btn-ghost gap-2 inline-flex mb-lg">
          <span className="w-4 h-4">←</span>
          Back to site
        </Link>

        <span className="section-header-eyebrow">
          <ShieldCheck className="w-4 h-4" />
          Insurance work
        </span>
        <h1 className="font-display text-step-6 lg:text-step-7 font-bold tracking-tightest mb-lg text-foreground">
          Insurance-related installations
        </h1>

        <p className="mb-12 max-w-2xl text-step-0 text-muted-foreground leading-relaxed">
          JJ Holmes Borehole Pumps has carried out borehole drilling, pump
          installation, testing and remediation work for the following
          insurance companies and their policyholders. Work is performed to
          insurer specification with full documentation (borehole log, yield
          certificate, pump curve) suitable for claim settlement.
        </p>

        <div className="grid gap-6 lg:grid-cols-3">
          {insuranceClients.map((client) => (
            <figure
              key={client.name}
              className="rounded-2xl border border-border bg-card p-6 flex flex-col items-center"
            >
              {client.logo ? (
                <img
                  src={client.logo}
                  alt={client.name}
                  className="h-16 w-auto object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition duration-300"
                  loading="lazy"
                />
              ) : (
                <div className="h-16 w-24 rounded-lg border border-border bg-muted flex items-center justify-center mb-3">
                  <Building2 className="h-6 w-6 text-muted-foreground/40" aria-hidden="true" />
                </div>
              )}
              <figcaption className="text-center">
                <div className="font-display text-sm font-bold text-foreground">
                  {client.name}
                </div>
                <div className="mt-1 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted-foreground">
                  {client.sector}
                </div>
                <div className="mt-3 text-[0.66rem] leading-relaxed text-muted-foreground/80 text-center max-w-xs">
                  {client.work}
                </div>
                <BadgeCheck className="mt-3 h-3 w-3 text-primary" aria-hidden="true" />
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-14 border-t border-border pt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground font-mono leading-relaxed max-w-md">
            Insurance claim work includes borehole reinstatement after collapse,
            pump failure assessment, yield testing for loss adjustment, and
            solar pump installation where grid power is unavailable.
          </p>
          <Link
            href="/quote"
            className="btn-primary h-11 justify-center gap-2 text-sm shrink-0"
          >
            Start an insurance claim quote <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
