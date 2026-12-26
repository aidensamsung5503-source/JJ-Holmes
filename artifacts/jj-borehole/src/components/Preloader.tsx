import { useEffect, useState } from "react";
import { Lock, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Boot timeline: a stepped descent so each phase pauses long enough to read.
 * Values are percent-complete; drives the depth readout + boot log.
 */
const BOOT_CURVE: Array<[number, number]> = [
  [0, 0],
  [0.1, 12],
  [0.18, 18],
  [0.3, 36],
  [0.36, 42],
  [0.52, 62],
  [0.58, 68],
  [0.74, 86],
  [0.8, 92],
  [1, 100],
];

/** Interpolate the boot curve with a smoothstep inside each segment. */
function bootProgress(t: number): number {
  for (let i = 1; i < BOOT_CURVE.length; i++) {
    const [t1, v1] = BOOT_CURVE[i];
    if (t <= t1) {
      const [t0, v0] = BOOT_CURVE[i - 1];
      const k = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      const eased = k * k * (3 - 2 * k);
      return v0 + (v1 - v0) * eased;
    }
  }
  return 100;
}

const BOOT_LOG = [
  { at: 0, label: "Initialising borehole interface" },
  { at: 18, label: "Mapping subsurface strata" },
  { at: 42, label: "Setting casing Â· 165mm PVC" },
  { at: 68, label: "Priming pump stages" },
  { at: 92, label: "Confirming aquifer yield" },
  { at: 100, label: "Water strike Â· system nominal" },
] as const;

function formatSast(date: Date) {
  // South African Standard Time is UTC+2, year-round.
  const sast = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  const pad = (n: string | number) => String(n).padStart(2, "0");
  return `${pad(sast.getUTCHours())}:${pad(sast.getUTCMinutes())}:${pad(sast.getUTCSeconds())}`;
}

function useSastClock() {
  const [time, setTime] = useState(() => formatSast(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setTime(formatSast(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

const base = import.meta.env.BASE_URL;
const FILM_SRC = `${base}media/preloader-arrival.mp4`;
const FILM_POSTER = `${base}media/preloader-poster.jpg`;
const FILM_SEEN_KEY = "jj-pre-film";

/**
 * The brand film preloader â€” "arrival to water strike".
 * First visit of a session: the cinematic film (bakkie arrives â†’ the job â†’
 * water flows) with the boot HUD riding on top. Repeat visits: a quick
 * poster-only flash. Reduced motion: the quick flash. Gate mode stalls at
 * 99% and reports the site is not yet public.
 */
export default function Preloader({ stalled = false }: { stalled?: boolean }) {
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Film on the first visit of a session (and for the gate); quick flash after.
  const [filmOn] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.sessionStorage.getItem(FILM_SEEN_KEY) === "1") return false;
    window.sessionStorage.setItem(FILM_SEEN_KEY, "1");
    return true;
  });

  const variant: "full" | "quick" = filmOn && !reduced ? "full" : "quick";
  const BOOT_MS = stalled ? 3000 : variant === "full" ? 4600 : 1500;
  const [skipVisible, setSkipVisible] = useState(false);

  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const clock = useSastClock();

  // Drive the boot progress against the film's length.
  useEffect(() => {
    let raf = 0;
    let hold = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / BOOT_MS);
      const raw = bootProgress(t);
      // Gate mode stops just short of the finish line, for good.
      setProgress(stalled ? Math.min(99, Math.round(raw)) : Math.min(100, Math.round(raw)));
      if (t < 1) raf = requestAnimationFrame(tick);
      else if (stalled) hold = window.setTimeout(() => setFailed(true), reduced ? 450 : 1200);
      else hold = window.setTimeout(() => setExiting(true), reduced ? 350 : 700);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hold);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stalled, BOOT_MS, reduced]);

  // Skip affordance appears early in the film variant.
  useEffect(() => {
    if (variant !== "full" || stalled) return;
    const t = window.setTimeout(() => setSkipVisible(true), 1200);
    return () => window.clearTimeout(t);
  }, [variant, stalled]);

  // Lock page scroll while the curtain is up.
  useEffect(() => {
    if (done) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [done]);

  // Unmount once the exit transition has played (content fade â†’ curtain lift).
  useEffect(() => {
    if (!exiting) return;
    const t = window.setTimeout(() => setDone(true), reduced ? 400 : 1150);
    return () => window.clearTimeout(t);
  }, [exiting, reduced]);

  if (done) return null;

  const gateFailed = stalled && failed;
  const status = gateFailed
    ? { at: 99, label: "Site clearance denied Â· not yet public" }
    : ([...BOOT_LOG].reverse().find((s) => progress >= s.at) ?? BOOT_LOG[0]);
  const struck = progress === 100 && !gateFailed;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pl-root fixed inset-0 z-[10000] select-none overflow-hidden bg-background text-white",
        "transition-transform duration-700 delay-300 ease-[cubic-bezier(0.76,0,0.24,1)]",
        exiting && "-translate-y-full",
      )}
    >
      <span className="sr-only">
        {gateFailed
          ? "The full JJ Holmes site is not live yet."
          : "Loading JJ Holmes Borehole Pumpsâ€¦"}
      </span>

      {/* â”€â”€ Film scene â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {filmOn && !reduced ? (
        <video
          ref={(el) => {
            if (el) el.playbackRate = variant === "full" ? 1.05 : 1;
          }}
          className="absolute inset-0 h-full w-full object-cover"
          src={FILM_SRC}
          poster={FILM_POSTER}
          autoPlay
          muted
          playsInline
          loop={stalled}
          aria-hidden="true"
        />
      ) : (
        <img
          src={FILM_POSTER}
          alt=""
          aria-hidden="true"
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            variant === "quick" && "opacity-60",
          )}
        />
      )}

      {/* Scrims: keep the HUD readable over the bright golden footage */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/15 to-black/70"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at center, transparent 45%, black 100%)" }}
      />
      {/* Water-strike pulse at 100% */}
      {struck && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 animate-[pl-strike_0.9s_ease-out_forwards]"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 30%, hsl(var(--pl-brand) / 0.4) 72%, transparent)",
          }}
        />
      )}

      {/* â”€â”€ Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between px-5 pt-5 font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/70 md:px-9 md:pt-7">
        <div className="flex flex-col gap-1">
          <img
            src={`${base}logo-light.png`}
            alt="JJ Holmes Borehole Pumps"
            className="h-11 w-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
          />
          <span className="whitespace-nowrap text-white/65">
            Borehole Pumps <span className="text-white/25">//</span>{" "}
            {stalled ? "Access" : variant === "full" ? "Field film" : "Boot"}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1 whitespace-nowrap text-right">
          <span className="tabular-nums text-white/55">SAST {clock}</span>
          <span
            className={cn(
              "flex items-center gap-1.5",
              gateFailed ? "text-amber-300/90" : "text-white/80",
            )}
          >
            <span
              className={cn(
                "h-1 w-1 rounded-full",
                gateFailed ? "bg-amber-300" : "animate-pulse bg-white",
              )}
            />
            {gateFailed ? "Access Restricted" : "System Online"}
          </span>
        </div>
      </header>

      {/* â”€â”€ Bottom HUD: boot log + depth + progress + percentage â”€â”€ */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 flex flex-col gap-5 px-5 pb-6 transition-all duration-700 md:px-9 md:pb-8",
          exiting && "translate-y-6 opacity-0",
          gateFailed && "opacity-30 blur-[1.5px]",
        )}
      >
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="flex h-5 items-center font-mono text-[11.5px] uppercase tracking-[0.14em] text-white/70">
              <span className="mr-2 text-primary" style={{ color: "hsl(var(--pl-brand))" }}>
                &gt;
              </span>
              <span className="truncate">{status.label}</span>
              <span className="ml-1.5 inline-block h-3 w-[7px] animate-[pl-cursor_1s_steps(1)_infinite] bg-white/70" />
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">
              Depth {(progress * 1.65).toFixed(1)} / 165.0 m Â· Est. 1984 Â· Gauteng
            </p>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={cn(
                "font-display text-[clamp(2.6rem,7vh,4.4rem)] font-bold leading-none tracking-tight tabular-nums",
                struck && "text-white [text-shadow:0_0_40px_hsl(var(--pl-brand)/0.8)]",
                gateFailed && "text-amber-300",
              )}
            >
              {String(progress).padStart(3, "0")}
            </span>
            <span
              className="font-mono text-base"
              style={{ color: gateFailed ? undefined : "hsl(var(--pl-brand))" }}
            >
              %
            </span>
          </div>
        </div>

        {/* Continuous hairline progress â€” smooth, not segmented */}
        <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-150 ease-linear"
            style={{
              width: `${progress}%`,
              background: struck
                ? "hsl(var(--pl-brand))"
                : "linear-gradient(90deg, hsl(var(--pl-brand) / 0.75), hsl(var(--pl-brand)))",
              boxShadow: struck ? "0 0 14px hsl(var(--pl-brand) / 0.9)" : "0 0 8px hsl(var(--pl-brand) / 0.5)",
            }}
          />
        </div>
      </div>

      {/* Skip affordance â€” film variant only */}
      {skipVisible && !exiting && (
        <button
          type="button"
          onClick={() => setExiting(true)}
          className="absolute bottom-28 right-5 z-30 rounded-full border border-white/25 bg-black/35 px-4 py-1.5 font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/75 backdrop-blur-sm transition-colors hover:border-white/60 hover:text-white md:bottom-32 md:right-9"
        >
          Skip film â–¸
        </button>
      )}

      {/* â”€â”€ Gate failure panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {gateFailed && (
        <div className="absolute inset-0 z-40 flex items-center justify-center px-5 py-10">
          <section
            aria-label="The full site is not available yet"
            className="w-full max-w-[26rem] rounded-2xl border border-white/15 bg-[hsl(215_30%_7%_/_0.96)] p-6 text-center shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:p-7"
          >
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[hsl(var(--pl-brand)/0.45)] bg-[hsl(var(--pl-brand)/0.1)]">
              <Lock className="h-5 w-5" style={{ color: "hsl(var(--pl-brand))" }} aria-hidden="true" />
            </span>

            <p className="mt-4 font-mono text-[11.5px] uppercase tracking-[0.17em] text-white/65">
              Connection stalled Â· 099%
            </p>

            <h2 className="mt-2 font-display text-[1.55rem] font-bold leading-[1.15] tracking-tight text-white">
              The full site isn&rsquo;t live yet.
            </h2>

            <p className="mt-2.5 text-[0.86rem] leading-relaxed text-white/55">
              We&rsquo;re finishing the last checks before launch. For a quote today,
              message the team â€” we reply as soon as we possibly can.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <a
                href={import.meta.env.BASE_URL}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[hsl(var(--pl-brand))] px-4 py-2.5 text-[0.82rem] font-semibold text-white transition-opacity hover:opacity-90"
              >
                Back to coming soon
              </a>
              <a
                href="https://wa.me/27697823969"
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-[0.82rem] font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp the team
              </a>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}


