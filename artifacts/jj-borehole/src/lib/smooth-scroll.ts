/**
 * Motion runtime — Lenis smooth scroll synced with the GSAP ticker.
 *
 * One instance drives the whole site. Anchor navigation everywhere goes
 * through `scrollToId` so native jump-scroll never fights the smooth layer.
 * GSAP's ticker drives Lenis's rAF (the canonical integration), and Lenis's
 * scroll events keep ScrollTrigger perfectly in sync.
 *
 * Reduced motion: no Lenis at all — native scrolling, no smoothing.
 */
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Idempotent — call once at app root. Returns the Lenis instance or null. */
export function initSmoothScroll(): Lenis | null {
  if (lenis) return lenis;
  if (prefersReducedMotion()) return null;

  lenis = new Lenis({
    lerp: 0.11,
    wheelMultiplier: 1,
    anchors: true, // intercepts href="#..." clicks
  });

  // Canonical Lenis ↔ GSAP sync: lenis events update ScrollTrigger,
  // gsap ticker drives lenis.raf.
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Smooth-scroll to an element id, navbar-offset aware, Lenis-aware. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: -76, duration: 1.2 });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/**
 * On load, if the URL carries a #hash (deep link like /#services), jump to
 * that section once — instant, navbar-offset aware. Lenis only intercepts
 * clicks, so load-time hashes were previously ignored (the SPA renders after
 * the browser's native attempt). Layout keeps settling after the jump
 * (fonts, lazy images), so the position is re-affirmed briefly.
 */
export function scrollToHashOnLoad() {
  if (typeof window === "undefined") return;
  const hash = window.location.hash?.slice(1);
  if (!hash) return;

  const jump = (el: Element) => {
    if (lenis) lenis.scrollTo(el, { offset: -76, immediate: true });
    else el.scrollIntoView();
  };

  let tries = 0;
  const finder = window.setInterval(() => {
    const el = document.getElementById(hash);
    if (!el && ++tries < 10) return;
    window.clearInterval(finder);
    if (!el) return;
    jump(el);

    /* re-affirm while the layout settles, then stop */
    let checks = 0;
    const settler = window.setInterval(() => {
      checks += 1;
      const cur = document.getElementById(hash);
      if (cur) {
        const drift = cur.getBoundingClientRect().top - 76;
        if (Math.abs(drift) > 12) jump(cur);
      }
      if (checks >= 8) window.clearInterval(settler);
    }, 400);
  }, 250);
}

export { gsap, ScrollTrigger };
