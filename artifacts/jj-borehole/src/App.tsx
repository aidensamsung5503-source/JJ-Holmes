import { useEffect, useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { initSmoothScroll } from "@/lib/smooth-scroll";
import { initExplorer, isExplorerAvailable } from "@/lib/theme-explorer";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import Preloader from "@/components/Preloader";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Configurator from "@/pages/Configurator";
import Insurance from "@/pages/Insurance";
import JournalArticle from "@/pages/JournalArticle";
import ComingSoon from "@/pages/ComingSoon";

const queryClient = new QueryClient();

/**
 * SITE LAUNCH SWITCH
 * ------------------
 * true  → the public site opens on the premium "Coming Soon" page.
 * false → the full website renders normally.
 *
 * While it is true, the full site stays reachable at `?site=1`
 * (the "View full site" link on the placeholder points there), and the
 * single-file offline export always renders the full site.
 *
 * Flip this one switch when the Google Business profile is sorted and you're
 * ready to go live.
 *
 * Build-time override: `VITE_SHOW_COMING_SOON=false` (PowerShell:
 * `$env:VITE_SHOW_COMING_SOON="false"`) produces a live build without
 * editing code. Unset means "on", i.e. the public placeholder. */
const SHOW_COMING_SOON = import.meta.env.VITE_SHOW_COMING_SOON !== "false";

/** Owner-only preview key for `?site=1&preview=…` while the gate is up. */
const OWNER_PREVIEW_KEY = "1984";

type SiteMode = "public" | "gate" | "full";

/**
 * Resolve what the URL asks for:
 *   no params            → the public Coming Soon page
 *   ?site=1              → the preloader gate, which stalls at 99% (no site)
 *   ?site=1&preview=KEY  → the real site, for the owner only
 */
function requestedSiteMode(): SiteMode {
  if (typeof window === "undefined") return "public";
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("site") !== "1") return "public";
    return params.get("preview") === OWNER_PREVIEW_KEY ? "full" : "gate";
  } catch {
    return "public";
  }
}

// GitHub Pages serves 404.html for client-side routes (/privacy, /terms);
// public/404.html stashes the deep link here. Restore it before the router
// reads the location so the right page renders instead of a 404.
if (typeof window !== "undefined") {
  try {
    const pending = window.sessionStorage.getItem("spa-redirect");
    if (pending) {
      window.sessionStorage.removeItem("spa-redirect");
      window.history.replaceState(null, "", pending);
    }
  } catch {
    // sessionStorage unavailable — ignore.
  }
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/configurator" component={Configurator} />
      <Route path="/insurance" component={Insurance} />
      <Route path="/journal/:slug" component={JournalArticle} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Single-file export preview (opened directly from disk) has no server routes —
  // render the home page directly instead of letting the router show 404.
  // `__JJ_SINGLE_FILE__` is injected by scripts/build-singlefile.mjs.
  const isFilePreview =
    typeof window !== "undefined" &&
    (window as unknown as { __JJ_SINGLE_FILE__?: boolean }).__JJ_SINGLE_FILE__ === true;

  // Offline export always shows the real site. Online, the placeholder is
  // public until the launch switch flips; `?site=1` only reaches the gate.
  const mode: SiteMode =
    isFilePreview || !SHOW_COMING_SOON ? "full" : requestedSiteMode();
  const showComingSoon = mode === "public";

  useEffect(() => {
    initSmoothScroll();
  }, []);

  // Theme explorer: pre-paint init already ran in main.tsx; mount the
  // floating switcher only for the owner preview.
  const [explorerOn, setExplorerOn] = useState(false);
  useEffect(() => {
    setExplorerOn(isExplorerAvailable());
  }, []);

  useEffect(() => {
    if (!isFilePreview) return;
    // Neutralise internal route links (privacy/terms) in the offline preview.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.("a");
      const href = anchor?.getAttribute("href");
      if (href && (href.startsWith("/") || href.startsWith("#"))) {
        event.preventDefault();
        event.stopPropagation();
        if (href.startsWith("#")) {
          const target = href.slice(1);
          const el = target ? document.getElementById(target) : null;
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }
      }
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [isFilePreview]);

  return (
    <QueryClientProvider client={queryClient}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      {mode === "full" && <Preloader />}
      <TooltipProvider>
        {mode === "gate" ? (
          <Preloader stalled />
        ) : showComingSoon ? (
          <ComingSoon />
        ) : isFilePreview ? (
          <Home />
        ) : (
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        )}
        <Toaster />
        {explorerOn ? <ThemeSwitcher /> : null}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
