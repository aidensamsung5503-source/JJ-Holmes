"use client";

import { Link } from "wouter";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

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
  ["System design", "system"],
  ["Technical FAQ", "faq"],
  ["Journal", "blog"],
] as const;

export function Footer() {
  const year = new Date().getFullYear();
  const logoSrc = `${import.meta.env.BASE_URL}logo-light.png`;

  return (
    <footer id="contact" className="bg-primary/80 text-primary-foreground" role="contentinfo">
      <div className="section-container py-16 lg:py-20">
        <div className="mb-14 flex flex-col gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-primary-foreground/45">
              Direct contact
            </p>
            <p className="mt-2 max-w-md font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Talk to a specialist, not a call centre.
            </p>
            <p className="mt-2 text-sm text-primary-foreground/60">
              WhatsApp or email reaches the team directly. Emergencies are answered 24/7.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/27697823969"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-foreground px-5 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp us
            </a>
            <a
              href="mailto:jjholmesboreholepumps@co.za"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-primary-foreground/25 px-5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-foreground/50"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email the team
            </a>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_0.8fr_1.2fr] lg:gap-10">
          <div>
            <img
              src={logoSrc}
              alt="JJ Holmes Borehole Pumps (Pty) Ltd"
              width={710}
              height={314}
              className="h-20 w-auto"
            />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-primary-foreground/60">
              Borehole drilling, pump systems and solar water infrastructure for homes, farms and
              businesses since 1984.
            </p>
            <p className="mt-5 font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.12em] text-primary-foreground/40">
              SABS 10299 · SANS 241 · DWS registered · CIDB Grade 4
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-primary-foreground/45">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {serviceLinks.map(([label, id]) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="text-left text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-primary-foreground/45">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map(([label, id]) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="text-left text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-primary-foreground/45">
              Contact
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li>
                <a
                  href="https://wa.me/27697823969"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2.5 text-primary-foreground/75 transition-colors hover:text-primary-foreground"
                >
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-foreground/45" aria-hidden="true" />
                  WhatsApp the team
                </a>
              </li>
              <li>
                <a
                  href="mailto:jjholmesboreholepumps@co.za"
                  className="flex items-start gap-2.5 break-all text-primary-foreground/75 transition-colors hover:text-primary-foreground"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary-foreground/45" aria-hidden="true" />
                  jjholmesboreholepumps@co.za
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-primary-foreground/75">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-foreground/45" aria-hidden="true" />
                <span>
                  47 Van Riebeeck Ave
                  <br />
                  Edenvale, 1609
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-primary-foreground/55">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary-foreground/45" aria-hidden="true" />
                <span>
                  Mon–Fri 07:00–17:00
                  <br />
                  Sat 08:00–13:00 · 24/7 emergency
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-primary-foreground/40">
            © {year} JJ Holmes Borehole Pumps
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
