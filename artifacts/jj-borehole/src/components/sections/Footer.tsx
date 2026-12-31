"use client";

import { Link } from "wouter";
import { Clock, Mail, MapPin, MessageCircle, Star } from "lucide-react";

const serviceLinks = [
  ["Borehole drilling", "services"],
  ["Pump installation", "services"],
  ["Solar pump systems", "services"],
  ["Borehole testing", "services"],
  ["Repairs & maintenance", "services"],
  ["Water tank supply", "services"],
] as const;

const companyLinks = [
  ["Our approach", "about"],
  ["Field reports", "projects"],
  ["Proof wall", "gallery"],
  ["System design", "system"],
  ["Technical FAQ", "faq"],
] as const;

const contactItems = [
  {
    icon: MessageCircle,
    label: "WhatsApp the team",
    href: "https://wa.me/27697823969",
    external: true,
  },
  {
    icon: Mail,
    label: "william@jjholmesboreholepumps.co.za",
    href: "mailto:william@jjholmesboreholepumps.co.za",
    external: false,
  },
] as const;

export function Footer() {
  const year = new Date().getFullYear();
  const logoSrc = `${import.meta.env.BASE_URL}logo-full-navy.png`;

  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-[hsl(168_50%_45%_/_0.35)] bg-[linear-gradient(180deg,hsl(190_45%_13%)_0%,hsl(190_45%_7%)_100%)] text-foreground"
      role="contentinfo"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_12%_0%,hsl(168_50%_45%_/_0.16),transparent_70%)]"
      />
      {/* giant letterhead watermark — original navy ink, ghosted into the dark */}
      <img
        aria-hidden="true"
        src={`${import.meta.env.BASE_URL}logo-full-navy.png`}
        alt=""
        width={1448}
        height={682}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute -right-[10%] top-[4%] w-[min(68vw,720px)] opacity-[0.07] mix-blend-luminosity"
      />
      <div className="section-container relative py-16 lg:py-20">
        <div className="mb-14 flex flex-col gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.15em] text-[hsl(168_55%_64%)]">
              Direct contact
            </p>
            <p className="mt-3 max-w-md font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Talk to a specialist, not a call centre.
            </p>
            <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-foreground/80">
              WhatsApp or email reaches the team directly. We reply as soon as
              we possibly can.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/27697823969"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-semibold text-[hsl(190_50%_12%)] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)] transition-colors hover:bg-[hsl(168_60%_88%)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp us
            </a>
            <a
              href="mailto:william@jjholmesboreholepumps.co.za"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 bg-white/[0.06] px-5 text-sm font-semibold text-foreground transition-colors hover:border-[hsl(168_55%_64%)] hover:bg-white/[0.12]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email the team
            </a>
            <a
              href="https://g.page/r/CUYkPSiBmxNoEBQ/review"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 bg-white/[0.06] px-5 text-sm font-semibold text-foreground transition-colors hover:border-white/60 hover:bg-white/[0.12]"
            >
              <Star className="h-4 w-4 text-foreground/90" aria-hidden="true" />
              Review us on Google
            </a>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_0.8fr_1.2fr] lg:gap-10">
          <div>
            {/* the letterhead itself: original navy ink on a white plate */}
            <span className="inline-block rounded-2xl bg-white/95 p-4 shadow-[0_18px_40px_-18px_rgba(0,10,30,0.7)] ring-1 ring-white/40">
              <img
                src={logoSrc}
                alt="JJ Holmes Borehole Pumps (Pty) Ltd — Member of the Borehole Water Association of Southern Africa, Insurance Approved Service Providers"
                width={1448}
                height={682}
                loading="lazy"
                decoding="async"
                className="w-56 sm:w-64 lg:w-72 object-contain"
              />
            </span>
            <p className="mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-foreground/80">
              Borehole drilling, pump systems and solar-powered water systems for homes, farms and
              businesses since 1984.
            </p>
            <p className="mt-5 border-t border-white/10 pt-4 font-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.12em] text-foreground/70">
              SABS 10299 · SANS 241 · DWS registered · CIDB Grade 4
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[0.72rem] uppercase tracking-[0.15em] text-[hsl(168_55%_64%)]">
              Services
            </h3>
            <ul className="mt-4 space-y-0.5">
              {serviceLinks.map(([label, id]) => (
                <li key={label}>
                  <a
                    href={`#${id}`}
                    className="flex min-h-[44px] items-center text-sm text-foreground/85 transition-colors hover:text-[hsl(168_60%_72%)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[0.72rem] uppercase tracking-[0.15em] text-[hsl(168_55%_64%)]">
              Company
            </h3>
            <ul className="mt-4 space-y-0.5">
              {companyLinks.map(([label, id]) => (
                <li key={label}>
                  <a
                    href={`#${id}`}
                    className="flex min-h-[44px] items-center text-sm text-foreground/85 transition-colors hover:text-[hsl(168_60%_72%)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[0.72rem] uppercase tracking-[0.15em] text-[hsl(168_55%_64%)]">
              Contact
            </h3>
            <ul className="mt-4 space-y-4 text-sm">
              {contactItems.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="flex items-center gap-3 font-medium text-foreground transition-colors hover:text-[hsl(168_60%_72%)]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/[0.09] text-[hsl(168_55%_64%)]">
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {/* the address is long: a deliberate two-line lockup
                        beats an accidental break-all mid-word split */}
                    {item.label.includes("@") ? (
                      <span className="min-w-0 break-all text-[0.8125rem] leading-snug">
                        william@
                        <br />
                        jjholmesboreholepumps.co.za
                      </span>
                    ) : (
                      item.label
                    )}
                  </a>
                </li>
              ))}
              <li className="flex items-start gap-3 text-foreground/80">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/[0.09] text-[hsl(168_55%_64%)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  Alberton, Gauteng
                </span>
              </li>
              <li className="flex items-start gap-3 text-foreground/70">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/[0.09] text-[hsl(168_55%_64%)]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  Mon–Fri 08:00–17:00
                  <br />
                  WhatsApp any time · we reply as soon as we can
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* footer-as-statement: the name, huge, sinking below the fold line */}
        <div aria-hidden="true" className="pointer-events-none mt-16 overflow-hidden">
          <p className="footer-wordmark translate-y-[16%] text-center">
            JJ HOLMES
          </p>
        </div>

        <div className="mt-2 flex flex-col gap-3 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-foreground/70">
            © {year} JJ Holmes Borehole Pumps
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="text-[0.8125rem] text-foreground/85 transition-colors hover:text-[hsl(168_60%_72%)]"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-[0.8125rem] text-foreground/85 transition-colors hover:text-[hsl(168_60%_72%)]"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
