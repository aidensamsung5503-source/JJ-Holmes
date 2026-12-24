/**
 * ThemeSwitcher — floating owner-preview panel for flipping colour
 * themes and the hero layout. Only mounts when the owner preview key
 * is present; never rendered for the public.
 */
import { useEffect, useState } from "react";
import { X, LayoutGrid, Palette } from "lucide-react";
import {
  currentHeroLayout,
  currentPageLayout,
  currentTheme,
  HERO_LAYOUTS,
  isExplorerAvailable,
  PAGE_LAYOUTS,
  setHeroLayout,
  setPageLayout,
  setTheme,
  THEMES,
  type HeroLayout,
  type PageLayout,
  type ThemeName,
} from "@/lib/theme-explorer";

const THEME_META: Record<ThemeName, { label: string; swatch: string }> = {
  rig: { label: "Rig — teal", swatch: "linear-gradient(120deg, hsl(215 24% 14%), hsl(168 50% 45%))" },
  royal: { label: "Royal — logo blue", swatch: "linear-gradient(120deg, hsl(240 30% 9%), hsl(240 85% 64%))" },
  ember: { label: "Ember — amber", swatch: "linear-gradient(120deg, hsl(20 16% 9%), hsl(28 72% 52%))" },
  signal: { label: "Signal — orange", swatch: "linear-gradient(120deg, hsl(220 9% 8%), hsl(22 95% 53%))" },
  alpine: { label: "Alpine — light", swatch: "linear-gradient(120deg, hsl(42 30% 96%), hsl(172 55% 26%))" },
};

export function ThemeSwitcher() {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(true);
  const [theme, setT] = useState<ThemeName>("rig");
  const [hero, setH] = useState<HeroLayout>("cinema");
  const [pageLayout, setPL] = useState<PageLayout>("classic");

  useEffect(() => {
    setAvailable(isExplorerAvailable());
    setT(currentTheme());
    setH(currentHeroLayout());
    setPL(currentPageLayout());
  }, []);

  if (!available) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[90] font-sans">
      {open ? (
        <div className="w-[228px] rounded-xl border border-border bg-card/95 p-3 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
              <Palette className="h-3.5 w-3.5 text-primary" />
              Theme explorer
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Close theme explorer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-1.5">
            {THEMES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTheme(t);
                  setT(t);
                }}
                className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                  theme === t
                    ? "border-primary/60 bg-primary/[0.08] text-foreground"
                    : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
              >
                <span
                  className="h-4 w-7 shrink-0 rounded-sm border border-border"
                  style={{ background: THEME_META[t].swatch }}
                  aria-hidden="true"
                />
                {theme === t ? `${THEME_META[t].label} (current)` : THEME_META[t].label}
              </button>
            ))}
          </div>

          <div className="mt-3 border-t border-border pt-2.5">
            <span className="mb-1.5 flex items-center gap-1.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
              <LayoutGrid className="h-3 w-3" />
              Page layout
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {PAGE_LAYOUTS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setPageLayout(l);
                    setPL(l);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-center text-xs capitalize transition-colors ${
                    pageLayout === l
                      ? "border-primary/60 bg-primary/[0.08] text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 border-t border-border pt-2.5">
            <span className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
              Hero layout
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {HERO_LAYOUTS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setHeroLayout(l);
                    setH(l);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-center text-xs capitalize transition-colors ${
                    hero === l
                      ? "border-primary/60 bg-primary/[0.08] text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2.5 text-[0.72rem] leading-snug text-muted-foreground/70">
            Owner preview only — the public site always uses the standard theme.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 text-primary shadow-lg backdrop-blur transition-colors hover:border-primary/50"
          aria-label="Open theme explorer"
        >
          <Palette className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
