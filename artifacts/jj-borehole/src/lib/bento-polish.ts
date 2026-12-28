/* Micro-3D bento polish — pointer-fine perspective tilt + aqua edge light.
   Delegated listeners only (no per-card wiring, survives route changes);
   writes --rx/--ry/--mx/--my CSS vars, rendering happens in readability.css.
   Never writes vars under reduced motion — cards stay still. */

export function initBentoPolish(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  let active: Element | null = null;

  const reset = (el: Element) => {
    const h = el as HTMLElement;
    h.style.setProperty("--rx", "0deg");
    h.style.setProperty("--ry", "0deg");
  };

  const onMove = (e: PointerEvent) => {
    const target = (e.target as Element | null)?.closest?.("[data-tilt]") ?? null;
    if (active && active !== target) {
      reset(active);
      active = null;
    }
    if (!target) return;
    active = target;
    const el = target as HTMLElement;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    /* ≤3.5deg — perceptible, never seasick */
    el.style.setProperty("--ry", `${(px * 7).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
  };

  const onLeave = () => {
    if (active) {
      reset(active);
      active = null;
    }
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
}
