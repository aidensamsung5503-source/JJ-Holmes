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

export { gsap, ScrollTrigger };
