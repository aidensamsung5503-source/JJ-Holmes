import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Preloader from "@/components/Preloader";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Configurator from "@/pages/Configurator";
import Insurance from "@/pages/Insurance";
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
 * Flip this one line when the Google Business profile is sorted and you're
 * ready to go live.
 */
const SHOW_COMING_SOON = true;

/** Escape hatch so the owner can inspect the finished site before launch. */
function isFullSiteRequested() {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get("site") === "1";
  } catch {
    return false;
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

  // Offline export and `?site=1` always show the real site; the placeholder is
  // only for the public URL while the launch switch is on.
  const showComingSoon = SHOW_COMING_SOON && !isFilePreview && !isFullSiteRequested();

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
          document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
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
      {!showComingSoon && <Preloader />}
      <TooltipProvider>
        {showComingSoon ? (
          <ComingSoon />
        ) : isFilePreview ? (
          <Home />
        ) : (
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        )}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
