import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import "@/styles/stamps.css";

interface SectionHeadingProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
  /** oversized outlined section number rendered behind the heading */
  numeral?: string;
  /** decorative dossier stamp — must REPEAT a claim already stated in
      this section's own copy (never the sole carrier); aria-hidden */
  stamp?: string;
}

/* per-stamp resting tilt, keyed off the label so the same stamp always
   lands at the same angle (dossier consistency); family −4°…−7° */
const STAMP_TILTS = ["-5.5deg", "-4.5deg", "-6.5deg"] as const;

/* Wrap every text word in an inline-block span so each can focus
   (blur -> sharp) individually — the Planes headline move, applied
   to every section heading. Existing element wrappers (e.g. the
   <span id="services-heading">) are preserved. */
function wrapWords(root: HTMLElement): HTMLElement[] {
  const spans: HTMLElement[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!text.trim()) return;
      const frag = document.createDocumentFragment();
      for (const part of text.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          continue;
        }
        const span = document.createElement("span");
        span.textContent = part;
        span.style.display = "inline-block";
        span.style.willChange = "filter, opacity";
        frag.appendChild(span);
        spans.push(span);
      }
      node.parentNode?.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.hasAttribute("data-no-split")) return;
      el.childNodes.forEach(walk);
    }
  };
  root.childNodes.forEach(walk);
  return spans;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
  numeral,
  stamp,
}: SectionHeadingProps) {
  const centered = align === "center";
  const root = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const stampTilt = stamp ? STAMP_TILTS[stamp.length % STAMP_TILTS.length] : "-5deg";

  /* Dossier stamp: thumps in ONCE when the heading reaches the same
     "top 85%" entrance line the GSAP timeline uses. IntersectionObserver
     (not ScrollTrigger) so the stamp is independent of the heading
     animation; unobserved after the first hit — no re-trigger.
     Reduced motion is handled entirely in stamps.css (static, visible). */
  useEffect(() => {
    if (!stamp) return;
    const stampEl = stampRef.current;
    const triggerEl = root.current;
    if (!stampEl || !triggerEl) return;
    if (!("IntersectionObserver" in window)) {
      stampEl.classList.add("is-stamped");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          stampEl.classList.add("is-stamped");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0 },
    );
    io.observe(triggerEl);
    return () => io.disconnect();
  }, [stamp]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current;
      if (!el) return;

      gsap.set(el.querySelectorAll("[data-sh-rule]"), { scaleX: 0, transformOrigin: centered ? "50% 50%" : "0% 50%" });
      gsap.set(el.querySelectorAll("[data-sh-eyebrow]"), { opacity: 0, y: 10 });
      gsap.set(el.querySelectorAll("[data-sh-title]"), { yPercent: 108 });
      /* desc only exists when the heading has one — an empty NodeList makes
         GSAP log "target not found" on every mount */
      const descEls = el.querySelectorAll("[data-sh-desc]");
      if (descEls.length) gsap.set(descEls, { opacity: 0, y: 16 });

      /* per-word focus: split now, blur/dim each word, then sharpen in sequence */
      const words = wrapWords(el.querySelector("[data-sh-title]") as HTMLElement);
      gsap.set(words, { opacity: 0.12, filter: "blur(7px)" });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });

      tl.to(el.querySelectorAll("[data-sh-eyebrow]"), {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
      })
        .to(
          el.querySelectorAll("[data-sh-rule]"),
          { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
          "-=0.4",
        )
        .to(
          el.querySelectorAll("[data-sh-title]"),
          { yPercent: 0, duration: 0.9, ease: "expo.out" },
          "-=0.5",
        )
        .to(
          words,
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.55,
            stagger: 0.055,
            ease: "power2.out",
            clearProps: "filter",
          },
          "-=0.55",
        );
        if (descEls.length) {
          tl.to(
            descEls,
            { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
            "-=0.55",
          );
        }
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className={`relative ${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      {numeral ? (
        <span
          aria-hidden="true"
          className="ghost-numeral absolute -top-[3.2rem] left-0 text-[7rem] sm:-top-[4.5rem] sm:text-[10rem] lg:-top-[5.5rem] lg:text-[12rem]"
        >
          {numeral}
        </span>
      ) : null}
      {stamp ? (
        <span
          ref={stampRef}
          data-stamp
          aria-hidden="true"
          className="dossier-stamp font-mono"
          style={{ "--stamp-rot": stampTilt } as React.CSSProperties}
        >
          {stamp}
        </span>
      ) : null}
      <div className="relative">
      <p
        data-sh-eyebrow
        className={`flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-secondary ${
          centered ? "justify-center" : ""
        }`}
      >
        <span data-sh-rule className="h-px w-8 bg-secondary/50" aria-hidden="true" />
        {eyebrow}
      </p>
      <div className="overflow-hidden">
        <h2
          data-sh-title
          className="mt-4 font-display text-[1.9rem] font-bold leading-[1.12] tracking-tight text-foreground text-balance sm:text-[2.3rem] lg:text-[2.7rem]"
        >
          {title}
        </h2>
      </div>
      {description ? (
        <p data-sh-desc className="mt-4 text-[1.02rem] leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      </div>
    </div>
  );
}
