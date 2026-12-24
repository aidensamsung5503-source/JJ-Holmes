import { Link } from "wouter";
import { ArrowLeft, MessageCircle } from "lucide-react";

/** Sticky top bar for standalone pages (/configurator, /insurance, legal). */
export function SubPageHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="section-container flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to site
        </Link>

        <Link href="/" aria-label="JJ Holmes Borehole Pumps — home" className="hidden sm:block">
          <img
            src={`${import.meta.env.BASE_URL}logo-light.png`}
            alt="JJ Holmes Borehole Pumps"
            width={710}
            height={314}
            className="h-20 w-auto object-contain transition-transform duration-300 hover:scale-[1.05]"
          />
        </Link>

        <a
          href="https://wa.me/27697823969"
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with JJ Holmes on WhatsApp"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" aria-hidden="true" />
          <span className="hidden sm:inline">24/7 WhatsApp</span>
          <MessageCircle className="h-3.5 w-3.5 text-primary sm:hidden" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

/** Minimal footer for standalone pages. */
export function SubPageFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-background">
      <div className="section-container flex flex-col items-center justify-between gap-3 py-8 sm:flex-row">
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
          © {year} JJ Holmes Borehole Pumps · Alberton, Gauteng
        </p>
        <div className="flex items-center gap-5 text-xs text-muted-foreground">
          <a href="mailto:william@jjholmesboreholepumps.co.za" className="transition-colors hover:text-foreground">
            william@jjholmesboreholepumps.co.za
          </a>
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-foreground">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
