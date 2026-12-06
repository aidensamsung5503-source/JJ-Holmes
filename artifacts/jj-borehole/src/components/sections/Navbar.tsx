"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Menu, MessageCircle, X } from "lucide-react";

const navLinks = [
  { name: "Services", id: "services" },
  { name: "Approach", id: "about" },
  { name: "Projects", id: "projects" },
  { name: "System", id: "system" },
  { name: "FAQ", id: "faq" },
  { name: "Journal", id: "blog" },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [clock, setClock] = useState("SAST · --:--:--");
  const logoSrc = `${import.meta.env.BASE_URL}logo-light.png`;

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const sast = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      const hh = String(sast.getUTCHours()).padStart(2, "0");
      const mm = String(sast.getUTCMinutes()).padStart(2, "0");
      const ss = String(sast.getUTCSeconds()).padStart(2, "0");
      setClock(`${hh}:${mm}:${ss}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollTo(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-colors duration-300 ${
          scrolled
            ? "border-b border-border/70 bg-background/90 backdrop-blur-xl"
            : "border-b border-transparent bg-background/60 backdrop-blur-sm"
        }`}
      >
        <div className="section-container flex h-16 items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => go("home")}
            className="flex items-center gap-3 text-left"
            aria-label="JJ Holmes Borehole Pumps — back to top"
          >
            <img
              src={logoSrc}
              alt=""
              width={710}
              height={314}
              className="h-12 w-auto sm:h-14"
            />
          </button>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className="text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
              >
                {link.name}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="https://wa.me/27697823969"
              target="_blank"
              rel="noreferrer"
              aria-label="24/7 dispatch on WhatsApp"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" aria-hidden="true" />
              24/7 DISPATCH · SAST {clock}
              <MessageCircle className="h-3 w-3 text-primary" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => go("quote")}
              className="btn-primary h-10 px-5 text-sm"
            >
              Get a quote
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <>
            <div
              className="fixed inset-x-0 bottom-0 top-16 z-40 bg-foreground/25 backdrop-blur-[1px] lg:hidden"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-50 border-t border-border bg-background shadow-xl lg:hidden">
              <div className="section-container flex flex-col py-4">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => go(link.id)}
                    className="border-b border-border/60 py-3 text-left text-base font-medium text-foreground"
                  >
                    {link.name}
                  </button>
                ))}

                <div className="mt-4 grid gap-2">
                  <a
                    href="https://wa.me/27697823969"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3.5 py-3 text-sm font-medium text-foreground"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    WhatsApp the team
                  </a>
                  <a
                    href="mailto:jjholmesboreholepumps@co.za"
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3.5 py-3 text-sm font-medium text-foreground"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="break-all">jjholmesboreholepumps@co.za</span>
                  </a>
                  <div className="flex items-center gap-2.5 px-1 py-1 text-xs text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    47 Van Riebeeck Ave, Edenvale, 1609
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => go("quote")}
                  className="btn-primary mt-4 w-full justify-center"
                >
                  Get a quote
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="h-px w-full bg-transparent" aria-hidden="true">
        <div
          className="h-px bg-secondary transition-[width] duration-150"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </header>
  );
}
