"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Mail, MapPin, Menu, MessageCircle, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { scrollToId } from "@/lib/smooth-scroll";

const navLinks = [
  { name: "Services", href: "#services", page: false },
  { name: "How we work", href: "#about", page: false },
  { name: "Our work", href: "#projects", page: false },
  { name: "System", href: "#system", page: false },
  { name: "Insurance work", href: "/insurance", page: true },
];

const resourceLinks = [
  { name: "Pump configurator", href: "/configurator", page: true },
  { name: "Technical journal", href: "/journal", page: true },
];

function scrollTo(id: string) {
  scrollToId(id);
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const resourcesRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [clock, setClock] = useState("SAST · --:--:--");
  const logoSrc = `${import.meta.env.BASE_URL}logo-compact-light.png`;
  const [, navigate] = useLocation();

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

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!resourcesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setResourcesOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!resourcesRef.current?.contains(e.target as Node)) setResourcesOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [resourcesOpen]);

  const go = (href: string) => {
    setOpen(false);
    setResourcesOpen(false);
    scrollTo(href.replace(/^#/, ""));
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
        <div className="section-container flex h-20 items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => go("#home")}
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

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
            {navLinks.map((link) =>
              link.page ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative whitespace-nowrap text-sm font-medium text-foreground/70 transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all hover:text-foreground hover:after:w-full"
                >
                  {link.name}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => go(link.href)}
                  className="relative whitespace-nowrap text-sm font-medium text-foreground/70 transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all hover:text-foreground hover:after:w-full"
                >
                  {link.name}
                </a>
              ),
            )}

            {/* Resources dropdown — click-toggled, Escape/outside closes */}
            <div ref={resourcesRef} className="relative">
              <button
                type="button"
                onClick={() => setResourcesOpen((v) => !v)}
                aria-expanded={resourcesOpen}
                aria-haspopup="true"
                className="flex items-center gap-1 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
              >
                Resources
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${resourcesOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {resourcesOpen ? (
                <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-xl border border-border bg-background/95 shadow-[0_24px_48px_-24px_rgba(0,10,30,0.8)] backdrop-blur-xl">
                  {resourceLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setResourcesOpen(false)}
                      className="flex items-center justify-between border-b border-border/60 px-4 py-3 text-sm text-foreground/85 transition-colors hover:bg-white/[0.05] hover:text-foreground"
                    >
                      {link.name}
                      <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="https://wa.me/27697823969"
              target="_blank"
              rel="noreferrer"
              aria-label="Dispatch desk on WhatsApp, office hours Mon to Fri 08:00 to 17:00"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" aria-hidden="true" />
              DISPATCH · SAST {clock}
              <MessageCircle className="h-3 w-3 text-primary" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => go("#quote")}
              className="btn-plate inline-flex h-10 items-center justify-center gap-2.5 whitespace-nowrap px-4 text-sm font-semibold"
            >
              Get a quote
              <span className="btn-chip h-6 w-6" aria-hidden="true">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-16 z-40 cursor-default bg-foreground/25 backdrop-blur-[1px] lg:hidden"
              onClick={() => setOpen(false)}
            />
            <div
              id="mobile-menu"
              className="relative z-50 border-t border-border bg-background shadow-xl lg:hidden"
            >
              <div className="section-container flex flex-col py-4">
                {navLinks.map((link) =>
                  link.page ? (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => {
                        setOpen(false);
                        navigate(link.href);
                      }}
                      className="border-b border-border/60 py-3 text-left text-base font-medium text-foreground hover:text-foreground"
                    >
                      {link.name}
                    </Link>
                  ) : (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => go(link.href)}
                      className="border-b border-border/60 py-3 text-left text-base font-medium text-foreground"
                    >
                      {link.name}
                    </a>
                  ),
                )}

                <p className="pt-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
                  Resources
                </p>
                {resourceLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setOpen(false);
                      navigate(link.href);
                    }}
                    className="flex items-center justify-between border-b border-border/60 py-3 text-left text-base font-medium text-foreground"
                  >
                    {link.name}
                    <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
                  </Link>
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
                    href="mailto:william@jjholmesboreholepumps.co.za"
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3.5 py-3 text-sm font-medium text-foreground"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="break-all">william@jjholmesboreholepumps.co.za</span>
                  </a>
                  <div className="flex items-center gap-2.5 px-1 py-1 text-xs text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Alberton, Gauteng
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => go("#quote")}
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
          className="jj-aqua-bg h-px transition-[width] duration-150"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </header>
  );
}
