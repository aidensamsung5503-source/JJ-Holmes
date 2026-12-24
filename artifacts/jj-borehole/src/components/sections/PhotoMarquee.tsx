"use client";

import { prefersReducedMotion, scrollToId } from "@/lib/smooth-scroll";
import { workPhotos } from "@/lib/work-photos";

/**
 * Photo marquee — the Awwwards-adapted dark band: two rows of real job
 * photos drifting in opposite directions. Dimmed and quiet by default,
 * each tile lifts to full colour on hover; clicking jumps to the gallery.
 * Runs on pure CSS keyframes (photo-pass.css) with a reduced-motion
 * fallback to a plain scrollable strip.
 */
function tileClasses() {
  return "relative block h-full w-auto shrink-0 overflow-hidden rounded-xl opacity-90 transition duration-300 hover:opacity-100 focus-visible:opacity-100 saturate-[0.85] hover:saturate-100";
}

export function PhotoMarquee() {
  const reduced = prefersReducedMotion();
  const rowA = workPhotos.filter((_, i) => i % 2 === 0);
  const rowB = workPhotos.filter((_, i) => i % 2 === 1);

  // The CSS loop translates the track by -50%, so each half of the track
  // must be at least ~viewport-wide or a blank gap appears. Repeat the
  // photo set until it is (row B is narrow: 4 portraits ≈ 560 px).
  const TILE_H = 192; // md row height in px
  const setWidth = (photos: typeof workPhotos) =>
    photos.reduce((acc, p) => acc + (p.w / p.h) * TILE_H + 12, 0);
  const copiesFor = (photos: typeof workPhotos) =>
    Math.max(2, Math.ceil(1500 / setWidth(photos))) * 2;

  const row = (photos: typeof workPhotos, dir: "a" | "b", ariaHidden: boolean) => {
    const copies = copiesFor(photos);
    return (
      <div className="photo-row relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div
          className={`flex h-36 w-max gap-3 pr-3 md:h-48 ${dir === "a" ? "photo-track-a" : "photo-track-b"}`}
          aria-hidden={ariaHidden || undefined}
        >
          {Array.from({ length: copies }).flatMap((_, copy) =>
            photos.map((photo, i) => (
              <button
                key={`${copy}-${photo.src}-${i}`}
                type="button"
                onClick={() => scrollToId("gallery")}
                tabIndex={copy === 0 && !ariaHidden ? 0 : -1}
                className={tileClasses()}
                style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
                aria-label={`${photo.caption} — view in gallery`}
              >
                <picture>
                  {photo.webp && <source srcSet={photo.webp} type="image/webp" />}
                  <img
                    src={photo.src}
                    alt=""
                    loading="lazy"
                    width={photo.w}
                    height={photo.h}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: photo.focal ?? "50% 50%" }}
                  />
                </picture>
              </button>
            )),
          )}
        </div>
      </div>
    );
  };

  return (
    <section aria-label="Photos of completed work" className="border-y border-border bg-muted/30 py-10 lg:py-14">
      <div className="section-container">
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground">
          From the field — real jobs, commissioning day
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {reduced ? (
          <div className="section-container flex gap-3 overflow-x-auto pb-2">
            {workPhotos.map((photo) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => scrollToId("gallery")}
                className="shrink-0 overflow-hidden rounded-xl"
                style={{ aspectRatio: `${photo.w} / ${photo.h}`, height: "9rem" }}
                aria-label={`${photo.caption} — view in gallery`}
              >
                <picture>
                  {photo.webp && <source srcSet={photo.webp} type="image/webp" />}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    width={photo.w}
                    height={photo.h}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: photo.focal ?? "50% 50%" }}
                  />
                </picture>
              </button>
            ))}
          </div>
        ) : (
          <>
            {row(rowA, "a", false)}
            {row(rowB, "b", true)}
          </>
        )}
      </div>
    </section>
  );
}
