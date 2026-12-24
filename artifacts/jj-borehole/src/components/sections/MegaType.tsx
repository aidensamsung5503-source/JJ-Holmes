"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useGSAP } from "@gsap/react";
import { photoByName } from "@/lib/work-photos";

/**
 * Mega-type moment — the Awwwards-adapted full-bleed section.
 * One real commissioning photo fills the viewport; a giant display word
 * slams across it in the brand colour. Reads from the work-photos manifest
 * so the backdrop can be swapped in one line later.
 */
const WORD = "PURE.";

export function MegaType() {
  const root = useRef<HTMLElement>(null);
  const photo = photoByName("filtration-train");
  if (!photo) return null;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const letters = root.current?.querySelectorAll("[data-mega-letter]");
      const img = root.current?.querySelector("[data-mega-img]");
      const cap = root.current?.querySelector("[data-mega-cap]");
      if (!letters?.length || !img || !cap) return;

      // Word rises letter by letter as the section enters.
      gsap.from(letters, {
        yPercent: 118,
        duration: 1.1,
        stagger: 0.07,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
      });
      gsap.from(cap, {
        opacity: 0,
        y: 16,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 55%", once: true },
      });
      // Backdrop settles from 1.15× to 1× while scrolling in — quiet parallax.
      gsap.fromTo(
        img,
        { scale: 1.15 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "center center",
            scrub: true,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="proof"
      aria-labelledby="proof-heading"
      className="relative isolate flex min-h-[68svh] items-end overflow-hidden lg:min-h-[85svh]"
    >
      <picture>
        {photo.webp && <source srcSet={photo.webp} type="image/webp" />}
        <img
          data-mega-img
          src={photo.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          width={photo.w}
          height={photo.h}
          style={{ objectPosition: "50% 42%" }}
          className="absolute inset-0 -z-10 h-full w-full object-cover will-change-transform"
        />
      </picture>
      {/* Blend into the page above and below */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/5 to-background"
      />

      <div className="section-container relative pb-12 pt-36 lg:pb-20">
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-foreground/70">
          Commissioned · whole-house filtration &amp; UV
        </p>
        <h2 id="proof-heading" className="sr-only">
          Commissioned filtration and UV system
        </h2>
        <div className="mt-2 overflow-hidden">
          <p
            aria-hidden="true"
            className="flex items-baseline font-display text-[clamp(5rem,17vw,15rem)] font-bold leading-[0.82] tracking-[-0.02em] text-primary drop-shadow-[0_2px_18px_hsl(0_0%_100%_/_0.25)]"
          >
            {WORD.split("").map((letter, i) => (
              <span key={i} data-mega-letter className="inline-block will-change-transform">
                {letter}
              </span>
            ))}
          </p>
        </div>
        <p data-mega-cap className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-foreground/85">
          {photo.caption}
        </p>
      </div>
    </section>
  );
}
