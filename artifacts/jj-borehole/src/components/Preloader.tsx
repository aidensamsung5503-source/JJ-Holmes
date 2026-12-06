import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Boot log lines, unlocked as the drill descends (percent → message). */
const STATUS_STEPS = [
  { at: 0, label: "Initialising borehole interface" },
  { at: 16, label: "Mapping subsurface strata" },
  { at: 34, label: "Calibrating pressure sensors" },
  { at: 52, label: "Priming pump stages" },
  { at: 70, label: "Verifying casing integrity · 165mm PVC" },
  { at: 86, label: "Confirming aquifer yield" },
  { at: 100, label: "Water strike · system nominal" },
] as const;

const SEGMENTS = 24;

function formatSast(date: Date) {
  // South African Standard Time is UTC+2, year-round.
  const sast = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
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

/**
 * Vertical core-sample visual: strata bands, a casing pipe, and a drill string
 * that descends from ground level to 165 m as `progress` climbs 0 → 100.
 */
function BoreholeCore({ progress }: { progress: number }) {
  const TOP = 26;
  const BOTTOM = 300;
  const drillY = TOP + (progress / 100) * (BOTTOM - TOP);
  const depthM = progress * 1.65;
  const struck = progress === 100;

  return (
    <svg
      viewBox="0 0 160 320"
      className="h-[210px] w-auto overflow-visible sm:h-[250px] md:h-[310px]"
      aria-hidden="true"
    >
      <defs>
        <pattern id="pl-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.10)" strokeWidth="0.6" />
        </pattern>
        <pattern id="pl-dots" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.7" fill="rgba(255,255,255,0.14)" />
        </pattern>
        <pattern id="pl-dash" width="12" height="7" patternUnits="userSpaceOnUse">
          <line x1="0" y1="3.5" x2="6" y2="3.5" stroke="rgba(255,255,255,0.10)" strokeWidth="0.7" />
        </pattern>
        <pattern id="pl-cross" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0 L9 9 M9 0 L0 9" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
        </pattern>
      </defs>

      {/* ── Strata column ─────────────────────────────────────────── */}
      <rect x="48" y={TOP} width="64" height={BOTTOM - TOP} fill="#071624" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
      {/* topsoil */}
      <rect x="48" y="26" width="64" height="46" fill="rgba(255,255,255,0.03)" />
      <rect x="48" y="26" width="64" height="46" fill="url(#pl-dots)" />
      {/* clay */}
      <rect x="48" y="72" width="64" height="52" fill="rgba(255,255,255,0.055)" />
      <rect x="48" y="72" width="64" height="52" fill="url(#pl-hatch)" />
      {/* shale */}
      <rect x="48" y="124" width="64" height="52" fill="rgba(255,255,255,0.035)" />
      <rect x="48" y="124" width="64" height="52" fill="url(#pl-dash)" />
      {/* aquifer */}
      <rect x="48" y="176" width="64" height="62" fill="rgba(34,211,238,0.06)" />
      <rect x="48" y="176" width="64" height="62" fill="url(#pl-dots)" />
      {/* bedrock */}
      <rect x="48" y="238" width="64" height="62" fill="rgba(255,255,255,0.05)" />
      <rect x="48" y="238" width="64" height="62" fill="url(#pl-cross)" />
      {/* band separators */}
      {[72, 124, 176, 238].map((y) => (
        <line key={y} x1="48" x2="112" y1={y} y2={y} stroke="rgba(255,255,255,0.14)" strokeWidth="0.75" />
      ))}

      {/* ── Water table (brightens on strike) ────────────────────── */}
      <g className={cn("transition-opacity duration-700", struck ? "opacity-100" : "opacity-45")}>
        <path
          d="M48 186 Q 56 182, 64 186 T 80 186 T 96 186 T 112 186"
          fill="none"
          stroke={struck ? "#67e8f9" : "rgba(34,211,238,0.6)"}
          strokeWidth="1.1"
          strokeDasharray="6 4"
          className="animate-[pl-flow_2.2s_linear_infinite]"
        />
        {[
          { cx: 62, cy: 206, d: "0s" },
          { cx: 92, cy: 222, d: "0.9s" },
          { cx: 74, cy: 232, d: "1.8s" },
        ].map((b) => (
          <circle
            key={b.d}
            cx={b.cx}
            cy={b.cy}
            r="1.1"
            fill="rgba(103,232,249,0.6)"
            className="animate-pulse"
            style={{ animationDelay: b.d }}
          />
        ))}
      </g>

      {/* ── Ground level ─────────────────────────────────────────── */}
      <line x1="38" x2="122" y1={TOP} y2={TOP} stroke="rgba(255,255,255,0.5)" strokeWidth="1.25" />
      {Array.from({ length: 11 }).map((_, i) => (
        <line
          key={i}
          x1={40 + i * 8}
          x2={44 + i * 8}
          y1={TOP}
          y2={TOP - 5}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.75"
        />
      ))}
      <text x="80" y="14" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.35)" className="font-mono">
        GL ±0.00
      </text>

      {/* ── Casing pipe ──────────────────────────────────────────── */}
      <rect x="64" y={TOP} width="32" height={Math.max(0, drillY - TOP)} fill="rgba(255,255,255,0.025)" />
      <line x1="64" x2="64" y1={TOP} y2={drillY} stroke="rgba(255,255,255,0.32)" strokeWidth="2" />
      <line x1="96" x2="96" y1={TOP} y2={drillY} stroke="rgba(255,255,255,0.32)" strokeWidth="2" />

      {/* ── Drill string + bit ───────────────────────────────────── */}
      <line
        x1="80"
        x2="80"
        y1={TOP}
        y2={drillY}
        stroke="rgba(251,191,36,0.9)"
        strokeWidth="1.5"
        strokeDasharray="3 5"
        className="animate-[pl-drill_0.5s_linear_infinite]"
      />
      <g transform={`translate(0 ${drillY})`}>
        <path d="M74 0 L86 0 L83 9 L77 9 Z" fill="rgba(251,191,36,0.92)" />
        <circle cx="80" cy="11" r="2.4" fill="#fbbf24" className="animate-pulse" />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={74 + i * 6}
            cy="5"
            r="1"
            fill="rgba(251,191,36,0.55)"
            className="animate-[pl-dust_1.4s_ease-out_infinite]"
            style={{ animationDelay: `${i * 0.35}s` }}
          />
        ))}
        <text x="118" y="8" fontSize="7" fill="rgba(251,191,36,0.85)" className="font-mono">
          {depthM.toFixed(0)}m
        </text>
      </g>

      {/* ── Depth ruler ──────────────────────────────────────────── */}
      <line x1="22" x2="22" y1={TOP} y2={BOTTOM} stroke="rgba(255,255,255,0.12)" strokeWidth="0.75" />
      {[0, 55, 110, 165].map((m) => {
        const y = TOP + (m / 165) * (BOTTOM - TOP);
        return (
          <g key={m}>
            <line x1="18" x2="26" y1={y} y2={y} stroke="rgba(255,255,255,0.22)" strokeWidth="0.75" />
            <text x="14" y={y + 2.5} textAnchor="end" fontSize="7" fill="rgba(255,255,255,0.32)" className="font-mono">
              {m}
            </text>
          </g>
        );
      })}
      <text x="14" y="316" textAnchor="end" fontSize="6.5" fill="rgba(255,255,255,0.25)" className="font-mono">
        M
      </text>
    </svg>
  );
}

/**
 * Full-screen boot sequence shown before the site renders. It is purely
 * cosmetic: it self-dismisses after a short, fixed sequence and never blocks
 * the page beneath it (which has already mounted).
 */
export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const clock = useSastClock();

  // Drive the fake boot progress.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(100);
      const t = window.setTimeout(() => setExiting(true), 300);
      return () => window.clearTimeout(t);
    }

    let raf = 0;
    let finish = 0;
    const DURATION = 2200;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      // Cubic ease-in-out, with a mechanical hesitation halfway down.
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(Math.min(100, Math.round(eased * 100)));
      if (t < 1) raf = requestAnimationFrame(tick);
      else finish = window.setTimeout(() => setExiting(true), 550);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(finish);
    };
  }, []);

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

  // Unmount once the exit transition has played.
  useEffect(() => {
    if (!exiting) return;
    const t = window.setTimeout(() => setDone(true), 750);
    return () => window.clearTimeout(t);
  }, [exiting]);

  if (done) return null;

  const status = [...STATUS_STEPS].reverse().find((s) => progress >= s.at) ?? STATUS_STEPS[0];
  const filled = Math.round((progress / 100) * SEGMENTS);
  const struck = progress === 100;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[10000] select-none overflow-hidden bg-[#050d16] text-white",
        "transition-[opacity,transform,filter] duration-700 ease-out",
        exiting && "pointer-events-none scale-[1.04] opacity-0 blur-[3px]",
      )}
    >
      <span className="sr-only">Loading JJ Holmes Borehole Pumps…</span>

      <div aria-hidden="true" className="relative flex h-full flex-col">
        {/* ── Background layers ─────────────────────────────────── */}
        <div className="tech-grid absolute inset-0 opacity-60" />
        <div className="strata-layers absolute inset-0 opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_44%,hsl(var(--primary)/0.14),transparent_72%)]" />
        <div className="animate-[pl-scan_3.4s_linear_infinite] pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

        {/* ── HUD corner brackets ───────────────────────────────── */}
        {[
          "left-4 top-4 border-l border-t md:left-6 md:top-6",
          "right-4 top-4 border-r border-t md:right-6 md:top-6",
          "bottom-4 left-4 border-b border-l md:bottom-6 md:left-6",
          "bottom-4 right-4 border-b border-r md:bottom-6 md:right-6",
        ].map((pos) => (
          <div key={pos} className={cn("absolute h-9 w-9 border-white/15", pos)} />
        ))}

        {/* ── Header ────────────────────────────────────────────── */}
        <header className="relative flex items-start justify-between px-6 pt-6 font-mono text-[10px] uppercase tracking-[0.22em] text-white/35 md:px-10 md:pt-8">
          <div className="flex flex-col gap-1">
            <span className="animate-[pl-flicker_6s_linear_infinite] text-[11px] tracking-[0.3em] text-white/80">
              JJ HOLMES
            </span>
            <span>
              Borehole Systems <span className="text-white/20">//</span> Boot
            </span>
          </div>
          <div className="flex flex-col items-end gap-1 text-right">
            <span className="tabular-nums">SAST {clock}</span>
            <span className="flex items-center gap-1.5 text-cyan-400/80">
              <span className="h-1 w-1 animate-pulse rounded-full bg-cyan-400" />
              System Online
            </span>
          </div>
        </header>

        {/* ── Main ──────────────────────────────────────────────── */}
        <main className="relative flex flex-1 items-center justify-center px-6 py-3">
          <div className="flex flex-col items-center gap-5 md:flex-row md:gap-12 lg:gap-20">
            <BoreholeCore progress={progress} />

            <div className="w-full max-w-[19rem] md:w-[20rem]">
              <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-white/35">
                <span>Depth</span>
                <span className="tabular-nums text-white/60">
                  {(progress * 1.65).toFixed(1)} <span className="text-white/25">/ 165.0 m</span>
                </span>
              </div>

              <div className="flex items-end gap-2">
                <span className="font-display text-[4.25rem] leading-[0.85] font-bold tracking-tightest tabular-nums md:text-[5rem]">
                  {String(progress).padStart(3, "0")}
                </span>
                <span
                  className={cn(
                    "mb-2 font-mono text-lg transition-colors duration-300",
                    struck ? "text-cyan-300" : "text-amber-400",
                  )}
                >
                  %
                </span>
              </div>

              {/* Segmented load bar */}
              <div className="mt-5 flex gap-[3px]">
                {Array.from({ length: SEGMENTS }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-2 flex-1 transition-colors duration-150",
                      i < filled ? (struck ? "bg-cyan-400" : "bg-amber-400") : "bg-white/10",
                    )}
                  />
                ))}
              </div>

              {/* Boot log line */}
              <div className="mt-4 flex h-5 items-center font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/45">
                <span className="mr-2 text-amber-400">&gt;</span>
                <span className="truncate">{status.label}</span>
                <span className="ml-1.5 inline-block h-3 w-[7px] animate-[pl-cursor_1s_steps(1)_infinite] bg-white/60" />
              </div>

              {/* Water-strike stamp */}
              <div
                className={cn(
                  "mt-4 inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.25em] transition-all duration-300",
                  struck ? "border-cyan-400/60 text-cyan-300" : "border-white/10 text-white/25",
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", struck ? "bg-cyan-400" : "bg-white/25")} />
                {struck ? "Water Strike Confirmed" : "Awaiting Strike"}
              </div>
            </div>
          </div>
        </main>

        {/* ── Footer metadata ───────────────────────────────────── */}
        <footer className="relative flex items-end justify-between px-6 pb-6 font-mono text-[10px] uppercase tracking-[0.22em] text-white/30 md:px-10 md:pb-8">
          <div className="flex flex-col gap-1">
            <span>Site: JHB-001</span>
            <span>Casing: 165mm PVC</span>
          </div>
          <div className="hidden flex-col items-center gap-1 md:flex">
            <span>Est. 1984 · Gauteng</span>
            <span className="text-white/15">26°12′S 28°03′E</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span>Rev 2.6.0</span>
            <span className="text-amber-400/60">JJH // Boot</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
