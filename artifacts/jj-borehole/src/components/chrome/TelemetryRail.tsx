"use client";

/**
 * TelemetryRail — right-edge ops console (deliverable 08/09).
 *
 * One fixed rail, desktop-first: SAST clock, scroll depth (percent +
 * metre gauge), a SYSTEM NOMINAL status line and one wayfinding dot per
 * real home-page section. Doubles as the site's section wayfinding fix.
 * A sibling fixed overlay lays the scanline skin on the page (see
 * console.css for the stacking map and the layering decision).
 *
 * Performance/a11y contract (matches the Hud/Descent house pattern):
 *  - clock + depth are written straight to the DOM via refs on a
 *    rAF-throttled scroll listener — zero React re-renders while scrolling;
 *  - the active dot is a classList toggle driven by IntersectionObserver;
 *  - the status line is static text (no flashing, ever);
 *  - the readout block is aria-hidden telemetry; the dots are real links
 *    in a named <nav> so keyboard and AT users get true wayfinding.
 */

import { useEffect, useRef } from "react";
import { prefersReducedMotion, scrollToId } from "@/lib/smooth-scroll";
import "../../styles/console.css";

type RailSection = { id: string; label: string };

/* Real section anchors on the home page, in document order (verified
   against the id= attributes in src/components/sections/*). */
const SECTIONS: RailSection[] = [
  { id: "home", label: "Hero" },
  { id: "film", label: "Field film" },
  { id: "brand", label: "Credentials" },
  { id: "stats", label: "Track record" },
  { id: "services", label: "Services" },
  { id: "about", label: "How we work" },
  { id: "system", label: "System design" },
  { id: "projects", label: "Our work" },
  { id: "testimonials", label: "Testimonials" },
  { id: "faq", label: "FAQ" },
  { id: "quote", label: "Request a quote" },
  { id: "contact", label: "Contact" },
];

/* Borehole gauge scale for the DEPTH figure: the page reads as one
   0–300 m hole. Decorative console telemetry (aria-hidden) — never a
   service claim or a statistic. */
const DEPTH_MAX_M = 300;

export function TelemetryRail() {
  const navRef = useRef<HTMLElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const scrollRef = useRef<HTMLSpanElement>(null);
  const depthRef = useRef<HTMLSpanElement>(null);

  /* Anchor navigation that respects the motion preference: reduced-motion
     users get an instant native jump, everyone else gets the site's Lenis
     scroll (navbar-offset aware) — same helper the Navbar uses. */
  const jump = (id: string) => {
    if (prefersReducedMotion()) {
      document.getElementById(id)?.scrollIntoView();
      return;
    }
    scrollToId(id);
  };

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    /* --- SAST clock: real Johannesburg time (UTC+2), Navbar's format --- */
    const tick = () => {
      if (!clockRef.current) return;
      const sast = new Date(Date.now() + 2 * 60 * 60 * 1000);
      const hh = String(sast.getUTCHours()).padStart(2, "0");
      const mm = String(sast.getUTCMinutes()).padStart(2, "0");
      const ss = String(sast.getUTCSeconds()).padStart(2, "0");
      clockRef.current.textContent = `${hh}:${mm}:${ss}`;
    };
    tick();
    const clockId = window.setInterval(tick, 1000);

    /* --- scroll depth: DOM writes only, one write per frame at most --- */
    let raf = 0;
    const read = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (scrollRef.current) scrollRef.current.textContent = `${(p * 100).toFixed(1)}%`;
      if (depthRef.current) depthRef.current.textContent = `${Math.round(p * DEPTH_MAX_M)} m`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    /* --- active dot: the lowest section (document order) still crossing
           a thin band at the viewport centre is "on station" --- */
    const dots = new Map<string, HTMLElement>();
    nav.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => {
      const id = el.dataset.section;
      if (id) dots.set(id, el);
    });
    const setActive = (id: string) => {
      dots.forEach((el, key) => el.classList.toggle("is-active", key === id));
    };

    const targets = SECTIONS.map((s) => ({ id: s.id, el: document.getElementById(s.id) })).filter(
      (t): t is { id: string; el: HTMLElement } => Boolean(t.el),
    );
    let observer: IntersectionObserver | null = null;
    /* coverage is remembered per target: entries only carry the elements
       whose state changed, so a false batch must not clear an earlier one */
    const live = new Map<HTMLElement, boolean>();
    if (targets.length && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) live.set(e.target as HTMLElement, e.isIntersecting);
          let active: string | null = null;
          for (const t of targets) if (live.get(t.el)) active = t.id;
          if (active) setActive(active);
        },
        /* an 8%-tall band across the middle of the viewport: whatever sits
           on it is what the reader is looking at */
        { rootMargin: "-46% 0px -46% 0px" },
      );
      targets.forEach((t) => observer!.observe(t.el));
    }

    /* --- park the readout while the hero is on screen --- */
    /* The hero's scene annotations own the top-right of the first
       viewport (the STORAGE · LEVEL leader runs to the right edge), so
       the readout stays out of their way until the hero has scrolled
       past — same covered-viewport fade the HudLabels chips use over
       the footer and field film. The dots keep wayfinding throughout. */
    let heroObserver: IntersectionObserver | null = null;
    const hero = document.getElementById("home");
    if (hero && "IntersectionObserver" in window) {
      heroObserver = new IntersectionObserver(
        (entries) => {
          const seen = entries.some((e) => e.isIntersecting);
          readoutRef.current?.classList.toggle("is-parked", seen);
        },
        { threshold: 0.12 },
      );
      heroObserver.observe(hero);
    }

    return () => {
      window.clearInterval(clockId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      observer?.disconnect();
      heroObserver?.disconnect();
    };
  }, []);

  return (
    <>
      {/* --- scanline skin: static CRT texture over the page --- */}
      <div className="jj-scanlines fixed" aria-hidden="true" />

      {/* --- the rail itself --- */}
      <nav ref={navRef} className="jj-rail fixed" aria-label="Section telemetry">
        <div ref={readoutRef} className="jj-rail-readout" aria-hidden="true">
          <span className="jj-rail-cell">
            <span className="jj-rail-key">SAST</span>
            <span ref={clockRef} className="jj-rail-val">
              --:--:--
            </span>
          </span>
          <span className="jj-rail-cell">
            <span className="jj-rail-key">SCRL</span>
            <span ref={scrollRef} className="jj-rail-val">
              0.0%
            </span>
          </span>
          <span className="jj-rail-cell">
            <span className="jj-rail-key">DEPTH</span>
            <span ref={depthRef} className="jj-rail-val">
              0 m
            </span>
          </span>
          <span className="jj-rail-status">System nominal</span>
        </div>
        <ul className="jj-rail-dots">
          {SECTIONS.map((s) => (
            <li key={s.id} className="jj-rail-item">
              <a
                href={`#${s.id}`}
                data-section={s.id}
                aria-label={s.label}
                className="jj-rail-dot"
                onClick={() => jump(s.id)}
              >
                <span className="jj-rail-tag" aria-hidden="true">
                  {s.label}
                </span>
                <span className="jj-rail-marker" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
