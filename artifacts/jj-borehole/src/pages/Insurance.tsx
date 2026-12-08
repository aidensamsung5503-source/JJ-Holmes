import { Link } from "wouter";
import { ArrowRight, FileText, ShieldCheck, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * INSURANCE WORK — client relationships
 *
 * Swap in real logo files from /public/logo-<client>.png when available.
 * Until then, clean inline SVG marks are used so the page looks finished.
 */
const insuranceClients = [
  {
    name: "Standard Bank",
    sector: "Commercial banking & insurance",
    relationship: "25+ years",
    status: "Ongoing",
    statusVariant: "active",
    work:
      "Borehole reinstatement, pump supply and yield testing for bank-owned and financed properties nationwide. Full claim documentation provided — borehole logs, yield certificates and pump curves.",
    logo: (
      <svg
        viewBox="0 0 200 200"
        className="h-16 w-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="sb-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1955A5" />
            <stop offset="100%" stopColor="#0E3E78" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" rx="40" fill="#0B2A4A" />
        <path
          d="M56 56 L56 144 L80 112 L104 144 L104 56 Z"
          fill="url(#sb-gradient)"
        />
        <path d="M80 56 L80 144" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <path d="M56 100 L104 100" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <text
          x="100"
          y="170"
          textAnchor="middle"
          fill="rgba(255,255,255,0.5)"
          fontSize="12"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
          letterSpacing="2"
        >
          STANDARD BANK
        </text>
      </svg>
    ),
  },
  {
    name: "SA Home Loans",
    sector: "Home loans & property finance",
    relationship: "10+ years",
    status: "Ongoing",
    statusVariant: "active",
    work:
      "Borehole drilling and solar pump installations for financed homes. Emergency reinstatement after collapse, with same-week turnaround on assessment and quote.",
    logo: (
      <svg
        viewBox="0 0 200 200"
        className="h-16 w-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="sah-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" rx="40" fill="#1A2433" />
        <path
          d="M60 110 L100 60 L140 110 Z"
          fill="url(#sah-gradient)"
        />
        <path
          d="M60 110 L100 140 L140 110"
          fill="rgba(245,166,35,0.15)"
        />
        <rect x="70" y="120" width="60" height="20" rx="4" fill="url(#sah-gradient)" />
        <text
          x="100"
          y="172"
          textAnchor="middle"
          fill="rgba(255,255,255,0.5)"
          fontSize="12"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
          letterSpacing="2"
        >
          SA HOME LOANS
        </text>
      </svg>
    ),
  },
];

interface InsuranceClient {
  name: string;
  sector: string;
  relationship: string;
  status: string;
  statusVariant: "active" | "past";
  work: string;
  logo: React.ReactNode;
}

export default function Insurance() {
  return (
    <main id="main" className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 tech-grid opacity-[0.02] pointer-events-none" />
      <div className="container mx-auto section-py relative z-10 max-w-4xl">
        <Link href="/" className="btn-ghost gap-2 inline-flex mb-lg">
          <span className="w-4 h-4">←</span>
          Back to site
        </Link>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-12">
          <div>
            <span className="section-header-eyebrow">
              <ShieldCheck className="w-4 h-4" />
              Insurance work
            </span>
            <h1 className="font-display text-step-6 lg:text-step-7 font-bold tracking-tightest mb-sm text-foreground">
              Insurance-related installations
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
            <BadgeCheck className="h-2.5 w-2.5 text-cyan-400" aria-hidden="true" />
            Insurer-approved workmanship
          </div>
        </div>

        <p className="mb-14 max-w-2xl text-step-0 text-muted-foreground leading-relaxed">
          JJ Holmes Borehole Pumps carries out borehole drilling, pump
          installation, testing and remediation work for insurers and their
          policyholders. Every job is done to insurer specification with full
          documentation — borehole log, yield certificate and pump curve —
          suitable for claim settlement.
        </p>

        <div className="grid gap-8 lg:grid-cols-2 xl:grid-cols-3">
          {(insuranceClients as InsuranceClient[]).map((client) => (
            <figure
              key={client.name}
              className="group relative rounded-2xl border border-border bg-card p-6 sm:p-8 overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
              <div className="relative z-10 flex flex-col items-center">
                <div className="mb-4 flex h-18 w-18 items-center justify-center rounded-2xl border border-border bg-muted/30 group-hover:border-primary/30 group-hover:shadow-[0_0_20px_hsl(var(--primary)_/_0.15)] transition-all duration-300">
                  {client.logo}
                </div>
                <div className="text-center">
                  <div className="font-display text-base font-bold text-foreground">
                    {client.name}
                  </div>
                  <div className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground">
                    {client.sector}
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.1em]",
                        client.statusVariant === "active"
                          ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-400"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-cyan-400"
                        aria-hidden="true"
                      />
                      {client.status}
                    </span>
                    <span className="font-mono text-[0.58rem] text-muted-foreground">
                      {client.relationship}
                    </span>
                  </div>
                  <p className="mt-4 text-[0.7rem] leading-relaxed text-muted-foreground/80 text-center max-w-xs">
                    {client.work}
                  </p>
                  <BadgeCheck className="mt-4 h-3 w-3 text-primary" aria-hidden="true" />
                </div>
              </div>
            </figure>
          ))}
        </div>

        <div className="mt-16 border-t border-border pt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
