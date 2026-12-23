/**
 * Theme explorer — owner-preview only.
 *
 * Lets the owner flip the whole site between colour themes and hero
 * layouts while the launch gate is up. Driven by `?preview=1984`:
 *   ?site=1&preview=1984&theme=ember      → starts in a theme
 *   ?site=1&preview=1984&hero=split      → starts in split hero layout
 * Selections persist to sessionStorage and apply via data-attributes on
 * <html> (data-theme / data-hero). The public site is never affected:
 * without the owner key nothing reads or writes these.
 */

const OWNER_PREVIEW_KEY = "1984";
const THEME_KEY = "jj-theme";
const HERO_KEY = "jj-hero-layout";

export const THEMES = ["rig", "ember", "signal", "alpine"] as const;
export type ThemeName = (typeof THEMES)[number];

export const HERO_LAYOUTS = ["cinema", "split"] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];

function ownerActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get("preview") === OWNER_PREVIEW_KEY;
  } catch {
    return false;
  }
}

function stored(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function isExplorerAvailable(): boolean {
  return ownerActive();
}

/** Apply from ?theme= override or sessionStorage. Safe to call pre-paint. */
export function initExplorer(): void {
  if (typeof document === "undefined") return;
  if (!ownerActive()) return;

  try {
    const params = new URLSearchParams(window.location.search);
    const qTheme = params.get("theme");
    const qHero = params.get("hero");

    const theme =
      qTheme && THEMES.includes(qTheme as ThemeName)
        ? qTheme
        : stored(THEME_KEY);
    const hero =
      qHero && HERO_LAYOUTS.includes(qHero as HeroLayout) ? qHero : stored(HERO_KEY);

    if (theme && THEMES.includes(theme as ThemeName)) {
      document.documentElement.dataset.theme = theme;
    }
    if (hero && HERO_LAYOUTS.includes(hero as HeroLayout)) {
      document.documentElement.dataset.hero = hero;
    }
  } catch {
    /* ignore */
  }
}

export function currentTheme(): ThemeName {
  if (typeof document === "undefined") return "rig";
  const t = document.documentElement.dataset.theme as ThemeName | undefined;
  return t && THEMES.includes(t) ? t : "rig";
}

export function currentHeroLayout(): HeroLayout {
  if (typeof document === "undefined") return "cinema";
  const h = document.documentElement.dataset.hero as HeroLayout | undefined;
  return h && HERO_LAYOUTS.includes(h) ? h : "cinema";
}

export function setTheme(theme: ThemeName): void {
  if (theme === "rig") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }
  store(THEME_KEY, theme === "rig" ? "" : theme);
  window.dispatchEvent(new CustomEvent("jj-theme-change", { detail: theme }));
}

export function setHeroLayout(layout: HeroLayout): void {
  if (layout === "cinema") {
    delete document.documentElement.dataset.hero;
  } else {
    document.documentElement.dataset.hero = layout;
  }
  store(HERO_KEY, layout === "cinema" ? "" : layout);
  window.dispatchEvent(new CustomEvent("jj-hero-change", { detail: layout }));
}
