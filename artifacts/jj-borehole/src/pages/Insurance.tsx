import { ArrowRight, ShieldCheck, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { SubPageHeader, SubPageFooter } from "@/components/SubPageHeader";

/*
 * INSURANCE WORK — client relationships
 *
 * Images are the providers' own online assets, downloaded from their
 * official websites:
 *   - Standard Bank shield photo + header logo: standardbank.co.za
 *     (https://www.standardbank.co.za/file_source/assets/icons/header-full.svg)
 *   - SA Home Loans logo: sahomeloans.com
 *     (themes/custom/sahl/static/images/sa-logo.svg)
 *     Brand artwork cropped (text-free) from their homepage banner.
 *
 * Logos/trademarks belong to the respective companies and are shown only
 * to identify the working relationships described.
 */

const base = import.meta.env.BASE_URL;

const insuranceClients = [
  {
    name: "Standard Bank",
    sector: "Commercial banking & insurance",
    relationship: "25+ years",
    status: "Ongoing",
    statusLabel: "Long-term partner",
    work:
      "Borehole reinstatement, pump supply and yield testing for bank-owned and financed properties nationwide. Full claim documentation provided — borehole logs, yield certificates and pump curves, suitable for claim settlement.",
    photo: `${base}images/insurance/standard-bank-photo.jpg`,
    photoAlt: "Standard Bank shield on blue",
    photoCredit: "Photo: standardbank.co.za",
    logo: `${base}images/insurance/standard-bank-logo.svg`,
    logoAlt: "Standard Bank logo",
    logoWidth: 208,
    logoHeight: 53,
    logoClassName: "bg-[#002445]",
    website: "https://www.standardbank.co.za",
  },
  {
    name: "SA Home Loans",
    sector: "Home loans & property finance",
    relationship: "10+ years",
    status: "Ongoing",
    statusLabel: "Trusted collaborator",
    work:
      "Borehole drilling and solar pump installations for financed homes. Emergency reinstatement after collapse, with same-week turnaround on assessment and quote. Full borehole log and pump curve documentation provided for claim adjustment.",
    photo: `${base}images/insurance/sa-home-loans-brand.jpg`,
    photoAlt: "SA Home Loans brand artwork",
    photoCredit: "Artwork: sahomeloans.com",
    logo: `${base}images/insurance/sa-home-loans-logo.svg`,
    logoAlt: "SA Home Loans logo",
    logoWidth: 1065,
    logoHeight: 548,
    logoClassName: "bg-white",
    website: "https://www.sahomeloans.com",
  },
];

const insuranceWaText =
  "Insurance borehole claim enquiry\n" +
  "We need borehole reinstatement / pump work assessed for an insurance claim.\n" +
  "Please advise on next steps and documentation required.";

export default function Insurance() {
  return (
    <main id="main" className="min-h-screen bg-background relative overflow-hidden">
      <SubPageHeader />
      <div className="absolute inset-0 tech-grid opacity-[0.02] pointer-events-none" />
      <div className="container mx-auto section-py relative z-10 max-w-4xl">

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

        <div className="grid gap-8 md:grid-cols-2">
          {insuranceClients.map((client) => (
            <figure
              key={client.name}
              className="group relative rounded-2xl border border-border bg-card overflow-hidden flex flex-col h-full"
            >
              {/* Provider photo with premium framing */}
              <div className="relative h-48 sm:h-52 overflow-hidden bg-muted flex-shrink-0">
                <img
                  src={client.photo}
                  alt={client.photoAlt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  style={{ objectFit: "cover" }}
                />
                {/* Soft top sheen for depth */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/10 to-transparent" aria-hidden="true" />
                {/* Bottom scrim to keep text readable */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" aria-hidden="true" />
              </div>

              {/* Official provider logo with ring */}
              <div className="relative z-10 -mt-6 flex justify-center px-6">
                <div
                  className={cn(
                    "flex h-20 items-center justify-center rounded-xl px-6 shadow-[0_16px_32px_-16px_rgba(0,16,32,0.45)] ring-1 ring-border",
                    client.logoClassName,
                  )}
                >
                  <img
                    src={client.logo}
                    alt={client.logoAlt}
                    width={client.logoWidth}
                    height={client.logoHeight}
                    loading="lazy"
                    decoding="async"
                    className="h-12 w-auto max-w-[190px] object-contain"
                  />
                </div>
              </div>

              <figcaption className="flex flex-1 flex-col items-center px-6 pb-7 pt-4 text-center sm:px-8">
                <div className="font-display text-lg font-bold text-foreground">
                  {client.name}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-cyan-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
                    {client.status}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground/60">
                    {client.relationship}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground/60">
                  {client.work}
                </p>

                <a
                  href={client.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-primary hover:underline"
                >
                  Visit {client.name}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-6 text-xs text-muted-foreground/70">
          Logos and imagery are trademarks/assets of Standard Bank and SA Home
          Loans respectively, sourced from their official websites and shown
          to identify our working relationships with them.
        </p>

        <div className="mt-14 border-t border-border pt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground font-mono leading-relaxed max-w-md">
            Insurance claim work includes borehole reinstatement after collapse,
            pump failure assessment, yield testing for loss adjustment, and
            solar pump installation where grid power is unavailable.
          </p>
          <a
            href={`https://wa.me/27697823969?text=${encodeURIComponent(insuranceWaText)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary h-11 justify-center gap-2 text-sm shrink-0"
          >
            Start an insurance claim quote <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
      <SubPageFooter />
    </main>
  );
}