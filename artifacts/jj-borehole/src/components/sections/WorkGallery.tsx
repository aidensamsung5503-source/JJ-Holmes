"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { workPhotos } from "@/lib/work-photos";

/**
 * Proof-wall gallery — every real job photo in one mosaic, lightbox on click.
 * Keyboard: Esc closes, ←/→ navigate; focus returns to the opening tile.
 */
const spans = [
  "col-span-2",   // filtration train (landscape feature)
  "row-span-2",   // booster line (portrait)
  "row-span-2",   // iPROTECT + DB (portrait)
  "row-span-2",   // tanks passage (portrait)
  "",             // cartridge rack
  "row-span-2",   // pump retrieval
  "col-span-2",   // platform formwork (wide)
  "",             // tank tower
  "col-span-2",   // service bakkie (wide)
];

export function WorkGallery() {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  // Lock page scroll (incl. Lenis) while the lightbox is open.
  useEffect(() => {
    if (open === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = prev;
      openerRef.current?.focus();
    };
  }, [open]);

  // Keyboard navigation while open.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % workPhotos.length));
      if (e.key === "ArrowLeft")
        setOpen((o) => (o === null ? o : (o - 1 + workPhotos.length) % workPhotos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = open === null ? null : workPhotos[open];

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-background py-20 lg:py-28"
    >
      <div className="section-container">
        <SectionHeading
          numeral="05"
          eyebrow="Proof wall"
          title={<span id="gallery-heading">Straight from the field.</span>}
          description="Real jobs, photographed on commissioning day. Click any photo for the full view."
        />

        <div className="mt-12 grid auto-rows-[9rem] grid-flow-dense grid-cols-2 gap-3 md:auto-rows-[11rem] lg:auto-rows-[13rem] lg:grid-cols-4">
          {workPhotos.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setOpen(i);
              }}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${spans[i] ?? ""}`}
              aria-label={`${photo.caption} — open full view`}
            >
              <picture>
                {photo.webp && <source srcSet={photo.webp} type="image/webp" />}
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  width={photo.w}
                  height={photo.h}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  style={{ objectPosition: photo.focal ?? "50% 50%" }}
                />
              </picture>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-10 text-left font-mono text-[0.72rem] uppercase tracking-[0.14em] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] opacity-0 transition duration-300 group-hover:opacity-100">
                {photo.caption}
              </span>
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-background/95 p-4 backdrop-blur-sm lg:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(null);
          }}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Close gallery view"
            className="absolute right-4 top-4 rounded-full border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40 lg:right-8 lg:top-8"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <picture>
            {current.webp && <source srcSet={current.webp} type="image/webp" />}
            <img
              src={current.src}
              alt={current.alt}
              className="max-h-[72svh] w-auto max-w-[94vw] rounded-xl border border-border object-contain shadow-2xl lg:max-h-[78svh]"
            />
          </picture>

          <div className="mt-5 flex w-full max-w-3xl items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setOpen((o) => (o === null ? o : (o - 1 + workPhotos.length) % workPhotos.length))}
              aria-label="Previous photo"
              className="rounded-full border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 text-center">
              <p className="text-sm font-medium leading-snug text-foreground">{current.caption}</p>
              <p className="mt-1 font-mono text-[0.72rem] uppercase tracking-[0.15em] text-muted-foreground">
                {String((open ?? 0) + 1).padStart(2, "0")} / {String(workPhotos.length).padStart(2, "0")} · Esc to close · ←/→ to browse
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => (o === null ? o : (o + 1) % workPhotos.length))}
              aria-label="Next photo"
              className="rounded-full border border-border bg-card p-2.5 text-foreground transition hover:border-primary/40"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
