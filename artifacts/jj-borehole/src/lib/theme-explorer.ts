/**
 * Theme system — Royal + bento are the shipped, hard-set defaults.
 *
 * Applied via data-attributes on <html> (data-theme / data-hero /
 * data-layout). The owner preview URL can still override for checks:
 *   ?site=1&preview=1984&theme=ember      → temporary theme override
 *   ?site=1&preview=1984&hero=split       → temporary hero layout override
 *   ?site=1&preview=1984&layout=classic   → temporary page layout override
 * The public site always receives the defaults: royal / cinema / bento.
 */

import { useEffect, useState } from "react";

const OWNER_PREVIEW_KEY = "1984";
const THEME_KEY = "jj-theme";
const HERO_KEY = "jj-hero-layout";

export const THEMES = ["rig", "royal", "ember", "signal", "alpine"] as const;
export type ThemeName = (typeof THEMES)[number];

export const HERO_LAYOUTS = ["cinema", "split"] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];

export const PAGE_LAYOUTS = ["classic", "bento"] as const;
export type PageLayout = (typeof PAGE_LAYOUTS)[number];

const LAYOUT_KEY = "jj-page-layout";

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

/** Apply the shipped look. Royal + bento are the universal defaults;
    the owner preview URL params (theme/hero/layout) still override them.
    Safe to call pre-paint. */
export function initExplorer(): void {
  if (typeof document === "undefined") return;

  try {
    const params = new URLSearchParams(window.location.search);
    const owner = ownerActive();
    const qTheme = owner ? params.get("theme") : null;
    const qHero = owner ? params.get("hero") : null;
    const qLayout = owner ? params.get("layout") : null;

    const theme =
      qTheme && THEMES.includes(qTheme as ThemeName) ? qTheme : "royal";
    const hero =
      qHero && HERO_LAYOUTS.includes(qHero as HeroLayout) ? qHero : stored(HERO_KEY);
    const pageLayout =
      qLayout && PAGE_LAYOUTS.includes(qLayout as PageLayout)
        ? qLayout
        : "bento";

    if (theme && THEMES.includes(theme as ThemeName)) {
      document.documentElement.dataset.theme = theme;
    }
    if (hero && HERO_LAYOUTS.includes(hero as HeroLayout)) {
      document.documentElement.dataset.hero = hero;
    }
    if (pageLayout && PAGE_LAYOUTS.includes(pageLayout as PageLayout)) {
      document.documentElement.dataset.layout = pageLayout;
    }
  } catch {
    /* ignore */
  }
}

export function currentTheme(): ThemeName {
  if (typeof document === "undefined") return "royal";
  const t = document.documentElement.dataset.theme as ThemeName | undefined;
  return t && THEMES.includes(t) ? t : "royal";
}

export function currentHeroLayout(): HeroLayout {
  if (typeof document === "undefined") return "cinema";
  const h = document.documentElement.dataset.hero as HeroLayout | undefined;
  return h && HERO_LAYOUTS.includes(h) ? h : "cinema";
}

export function currentPageLayout(): PageLayout {
  if (typeof document === "undefined") return "bento";
  const l = document.documentElement.dataset.layout as PageLayout | undefined;
  return l && PAGE_LAYOUTS.includes(l) ? l : "bento";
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

export function setPageLayout(layout: PageLayout): void {
  if (layout === "classic") {
    delete document.documentElement.dataset.layout;
  } else {
    document.documentElement.dataset.layout = layout;
  }
  store(LAYOUT_KEY, layout === "classic" ? "" : layout);
  window.dispatchEvent(new CustomEvent("jj-layout-change", { detail: layout }));
}

/** React hook: live page-layout value (classic | bento). */
export function useSiteLayout(): PageLayout {
  const [layout, setL] = useState<PageLayout>(() => currentPageLayout());
  useEffect(() => {
    const on = (e: Event) => setL((e as CustomEvent<PageLayout>).detail);
    window.addEventListener("jj-layout-change", on);
    return () => window.removeEventListener("jj-layout-change", on);
  }, []);
  return layout;
}
