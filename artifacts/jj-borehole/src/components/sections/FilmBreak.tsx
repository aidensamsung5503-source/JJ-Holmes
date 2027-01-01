"use client";

/* ------------------------------------------------------------------ */
/* FilmBreak — full-bleed cinematic interlude after the ticker.        */
/*                                                                     */
/* The field film (the same footage the preloader plays on first       */
/* visit: bakkie arrives → the job → water strike) plays edge-to-edge  */
/* between the credential ticker and the brand moment.                 */
/*                                                                     */
/* Performance: the <video> element mounts only once the section       */
/* approaches the viewport (IntersectionObserver, ~400px early — the   */
/* same arm distance the old chapter stage used) and only starts       */
/* playing while actually on screen. preload="none" + poster: no       */
/* media bytes are requested until play is asked for, so the film      */
/* never delays the hero.                                              */
/*                                                                     */
/* Sound: the film autoplays muted (autoplay-policy safe). An explicit */
/* mono sound control top-right toggles it; the preference persists    */
/* in localStorage across visits, and enabling sound plays the film    */
/* inside the click handler — a user gesture, as browsers require.     */
/* If the persisted preference is "on", the first unmuted play() is    */
/* still gesture-gated: until a click, the poster holds and a play     */
/* control is shown.                                                   */
/*                                                                     */
/* Reduced motion: no autoplay anywhere — the poster holds with an     */
/* explicit play control (user-initiated only).                        */
/*                                                                     */
/* Seams: the entry/exit melt gradients are carried over from the old  */
/* Descent stage — the film emerges from the ticker's page-background  */
/* handoff at its top edge and dissolves fully into the page           */
/* background before the boundary, so the handoff into BrandMoment     */
/* reads as one continuous surface.                                    */
/* ------------------------------------------------------------------ */

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/smooth-scroll";

const base = import.meta.env.BASE_URL;
const FILM_SRC = `${base}media/preloader-arrival.mp4`;
const FILM_POSTER = `${base}media/preloader-poster.jpg`;
/* sound preference persists across visits (localStorage; the preloader
   keeps its own seen-flag in sessionStorage — different concern) */
const SOUND_KEY = "jj-film-sound";

export function FilmBreak() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  /* decided once, synchronously — no flash of the wrong state */
  const [reduce] = useState(prefersReducedMotion);
  /* lazy arm: mount the <video> only near the viewport */
  const [near, setNear] = useState(false);
  /* on-screen gate: play while visible, pause when scrolled away */
  const [visible, setVisible] = useState(false);
  /* playback was requested but refused by policy (unmuted autoplay
     without a gesture, iOS low-power mode, …) — the play control
     appears and the next click plays inside the gesture */
  const [blocked, setBlocked] = useState(false);
  const [soundOn, setSoundOn] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(SOUND_KEY) === "1";
    } catch {
      return false;
    }
  });

  /* arm near the section — mount the element ~400px before it arrives */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setNear(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* play/pause follows the section through the viewport */
  useEffect(() => {
    const el = root.current;
    if (!el || !near) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setVisible(e.isIntersecting);
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  /* muted state lives on the element itself (React's `muted` prop is
     unreliable as a rendered attribute — assign the property) */
  useEffect(() => {
    const v = videoRef.current;
    if (v) v.muted = !soundOn;
  }, [soundOn, near]);

  /* autoplay: muted by default (or with the persisted sound preference;
     if the browser refuses an unmuted autoplay without a gesture the
     catch records it and the play control takes over). Pauses whenever
     the section leaves the viewport — no hidden playback. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || reduce) return;
    if (visible) {
      const p = v.play();
      if (p) p.then(() => setBlocked(false)).catch(() => setBlocked(true));
    } else {
      v.pause();
    }
  }, [visible, reduce, near, soundOn]);

  /* enabling sound must be user-gesture-triggered — play() inside the
     click handler; the preference persists for the next visit */
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    try {
      window.localStorage.setItem(SOUND_KEY, next ? "1" : "0");
    } catch {
      /* private mode — the preference just won't persist */
    }
    const v = videoRef.current;
    if (v && next) {
      v.muted = false;
      v.play()
        .then(() => setBlocked(false))
        .catch(() => {
          /* policy refused even the gesture — play control stays */
        });
    }
  };

  /* explicit play (reduced motion / blocked autoplay) — also a user
     gesture, so it may carry sound when the preference is on */
  const playNow = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !soundOn;
    v.play()
      .then(() => setBlocked(false))
      .catch(() => {});
  };

  const chip =
    "rounded-full border border-white/25 bg-black/35 px-4 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-white/75 backdrop-blur-sm transition-colors hover:border-white/60 hover:text-white";

  const showPlayControl = reduce || blocked;

  return (
    <section
      id="film"
      ref={root}
      aria-label="From the field — the water-strike film"
      className="relative h-[58vh] min-h-[380px] overflow-hidden sm:h-[min(80vh,780px)]"
    >
      {/* poster holds the frame before the film is armed and whenever it
          is paused — cropped exactly like the film itself */}
      <img
        src={FILM_POSTER}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* the film itself — element mounted only once the section approaches */}
      {near ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={FILM_SRC}
          poster={FILM_POSTER}
          preload="none"
          loop
          playsInline
          aria-hidden="true"
        />
      ) : null}

      {/* depth vignette — the preloader's radial scrim, lighter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background: "radial-gradient(ellipse at center, transparent 52%, black 140%)",
        }}
      />

      {/* entry melt — the ticker above hands off in the page background;
          the film emerges from it instead of a hard cut */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 lg:h-32"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background) / 0.55) 55%, hsl(var(--background) / 0) 100%)",
        }}
      />

      {/* exit melt — the Descent stage's release, carried over: the film's
          bottom dissolves fully into the page background before the
          boundary, so the handoff into BrandMoment stays one continuous
          surface. Caption + controls sit above it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 lg:h-56"
        style={{
          background:
            "linear-gradient(180deg, hsl(var(--background) / 0) 0%, hsl(var(--background) / 0.5) 40%, hsl(var(--background) / 0.9) 74%, hsl(var(--background)) 100%)",
        }}
      />

      {/* caption strip — mono eyebrow + one honest line (the preloader's
          own language for this footage: field film · water strike) */}
      <div className="pointer-events-none relative z-20 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-6 pb-12 sm:px-10 sm:pb-14 lg:px-16">
        <div className="max-w-xl">
          <p className="jj-aqua-text font-mono text-[0.68rem] uppercase tracking-[0.22em]">
            From the field
          </p>
          <p className="mt-3 font-serif-accent text-[1.35rem] leading-snug text-white/95 sm:text-[1.7rem]">
            The strike — water coming up on a commissioned job · system nominal.
          </p>
        </div>
      </div>

      {/* film controls — top-right of the film, held below the fixed
          navbar strip (h-20) so the two never collide; the floating
          WhatsApp stack owns the bottom-right corner, so this cluster
          stays clear of it too. Rendered only once the film element
          exists — no dead controls. */}
      {near ? (
        <div className="absolute right-4 top-24 z-30 flex flex-col items-end gap-2 sm:right-6 lg:right-10">
          {showPlayControl ? (
            <button
              type="button"
              onClick={playNow}
              className={chip}
              aria-label={soundOn ? "Play the field film with sound" : "Play the field film"}
            >
              {soundOn ? "Play with sound ›" : "Play film ›"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            data-film-sound
            className={chip}
          >
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${soundOn ? "jj-aqua-bg" : "bg-white/40"}`}
              />
              {soundOn ? "Sound on" : "Sound off"}
            </span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
