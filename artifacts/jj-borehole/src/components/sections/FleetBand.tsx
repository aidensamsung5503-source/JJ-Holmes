"use client";

import { useRef } from "react";
import { MessageCircle } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useGSAP } from "@gsap/react";
import { photoByName } from "@/lib/work-photos";

/**
 * Full-width fleet band — the company's two bakkies, nose to nose, as a
 * brand statement. Same mega-type language as the PURE. section: one real
 * photo fills the band, a giant display word rises across it, CTA rides on
 * the scrim. Reads from the work-photos manifest.
 */
const WORD = "THE FLEET.";

export function FleetBand() {
  const root = useRef<HTMLElement>(null);
  const photo = photoByName("fleet");
  if (!photo) return null;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const letters = root.current?.querySelectorAll("[data-band-letter]");
      const img = root.current?.querySelector("[data-band-img]");
      const cap = root.current?.querySelector("[data-band-cap]");
      if (!letters?.length || !img || !cap) return;

      // Word rises letter by letter as the band enters.
      gsap.from(letters, {
        yPercent: 118,
        duration: 1.05,
        stagger: 0.045,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 78%", once: true },
      });
      gsap.from(cap, {
        opacity: 0,
        y: 18,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 62%", once: true },
      });
      // Backdrop settles from 1.12× to 1× while scrolling in — quiet parallax.
      gsap.fromTo(
        img,
        { scale: 1.12 },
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
      id="fleet"
      aria-labelledby="fleet-heading"
      className="relative isolate flex min-h-[62svh] items-end overflow-hidden lg:min-h-[76svh]"
    >
      <picture>
        {photo.webp && <source srcSet={photo.webp} type="image/webp" />}
        <img
          data-band-img
          src={photo.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          width={photo.w}
          height={photo.h}
          style={{ objectPosition: photo.focal ?? "50% 48%" }}
          className="absolute inset-0 -z-10 h-full w-full object-cover will-change-transform"
        />
      </picture>
      {/* Readability scrim + blend into the page above and below */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/40 to-background/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse at 18% 82%, rgba(0,0,0,0.55), transparent 55%)" }}
      />

      <div className="section-container relative pb-12 pt-32 lg:pb-16">
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-foreground/75">
          Gauteng core <span className="text-foreground/40">//</span> provinces on call
        </p>
        <h2 id="fleet-heading" className="sr-only">
          The JJ Holmes fleet, ready for the next call-out
        </h2>
        <div className="mt-2 overflow-hidden">
          <p
            aria-hidden="true"
            className="flex flex-wrap items-baseline font-display text-[clamp(3.4rem,11vw,9.5rem)] font-bold leading-[0.85] tracking-[-0.02em] text-white drop-shadow-[0_2px_18px_hsl(0_0%_100%_/_0.22)]"
          >
            {WORD.split("").map((letter, i) => (
              <span key={i} data-band-letter className="inline-block will-change-transform">
                {letter === " " ? "\u00A0" : letter}
              </span>
            ))}
          </p>
        </div>
        <p data-band-cap className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-foreground/90">
          The rigs stay packed for the next call-out — drilling, pumps, solar and
          service, one team on the road.
        </p>
        <div data-band-cap className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="https://wa.me/27697823969"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-[0.9rem] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp the team
          </a>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-foreground/60">
            24/7 · Estimate only, not a quote
          </span>
        </div>
      </div>
    </section>
  );
}
