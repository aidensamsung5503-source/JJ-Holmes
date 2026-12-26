import { useEffect } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Mail, MessageCircle, Star } from "lucide-react";

/**
 * Coming Soon page — premium placeholder matching the JJ Holmes design system.
 *
 * Toggle: set SHOW_COMING_SOON in App.tsx. When false the full site renders.
 * Tokens are the site's own CSS variables (--background, --primary, etc.), so
 * this page always matches the live brand.
 */

const base = import.meta.env.BASE_URL;

export default function ComingSoon() {
  // Tab title for the placeholder; restored automatically on unload.
  useEffect(() => {
    const previous = document.title;
    document.title = "JJ Holmes Borehole Pumps — New Site Coming Soon";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main
      id="main"
      className="relative min-h-screen overflow-hidden bg-background text-foreground"
    >
      {/* ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(60% 55% at 82% 8%, hsl(168 60% 45% / .10), transparent 65%), radial-gradient(50% 45% at 6% 92%, hsl(215 60% 40% / .10), transparent 70%)",
        }}
      />
      {/* blueprint grid, masked to the centre */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(hsl(215 20% 30% / .22) 1px, transparent 1px), linear-gradient(90deg, hsl(215 20% 30% / .22) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 42%, #000 20%, transparent 85%)",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 42%, #000 20%, transparent 85%)",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col px-[clamp(20px,5vw,64px)] py-7">
        {/* top bar */}
        <header className="flex items-center justify-between gap-4">
          <a href="#main" aria-label="JJ Holmes Borehole Pumps" className="flex items-center">
            <img
              src={`${base}logo-light.png`}
              alt="JJ Holmes Borehole Pumps (Pty) Ltd"
              width={710}
              height={314}
              className="h-16 w-auto object-contain sm:h-24"
            />
          </a>
          <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card/60 px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground backdrop-blur">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            Available now
          </span>
        </header>

        {/* centre */}
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div className="mb-6 inline-flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground sm:text-[0.75rem] sm:tracking-[0.16em]">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-primary sm:w-8" aria-hidden="true" />
            <span className="hidden sm:inline">Est. 1984 · </span>Alberton, Gauteng &amp; surroundings
          </div>

          <h1 className="max-w-[16ch] font-display text-[clamp(2.15rem,7.5vw,5.4rem)] font-extrabold leading-[1] tracking-[-0.03em]">
            A new site is{" "}
            <span className="block bg-gradient-to-r from-primary to-[hsl(250,70%,68%)] bg-clip-text text-transparent">
              on the way.
            </span>
          </h1>

          <p className="mt-6 max-w-[52ch] text-[clamp(1rem,1.4vw,1.15rem)] leading-relaxed text-muted-foreground">
            JJ Holmes Borehole Pumps is rebuilding its home online. Four
            decades and{" "}
            <strong className="font-semibold text-[hsl(38,25%,82%)]">
              more than 9,700 boreholes
            </strong>{" "}
            of family-run experience —{" "}
            <strong className="font-semibold text-[hsl(38,25%,82%)]">
              borehole drilling, pump installations and solar-powered water
              systems
            </strong>{" "}
            for homes, farms and businesses across Gauteng. The new site lands
            shortly.
          </p>

          {/* contacts */}
          <div className="mt-9 grid w-full max-w-[520px] grid-cols-1 gap-3">
            <a
              href="mailto:william@jjholmesboreholepumps.co.za"
              className="group flex items-center gap-3.5 rounded-[14px] border border-border bg-gradient-to-b from-card to-[hsl(215,24%,14%)] px-4 py-3.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-primary/25 bg-primary/10 text-primary">
                <Mail className="h-[19px] w-[19px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-0.5 block font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground">
                  Email the owner
                </span>
                <span className="block text-[0.78rem] font-medium leading-snug text-[hsl(38,22%,86%)] [overflow-wrap:anywhere]">
                  {"william@"}
                  <wbr />
                  {"jjholmesboreholepumps.co.za"}
                </span>
              </span>
              <ChevronRight
                className="hidden h-4 w-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary min-[400px]:block"
                aria-hidden="true"
              />
            </a>

            <a
              href="https://wa.me/27697823969"
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3.5 rounded-[14px] border border-border bg-gradient-to-b from-card to-[hsl(215,24%,14%)] px-4 py-3.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-primary/25 bg-primary/10 text-primary">
                <MessageCircle className="h-[19px] w-[19px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-0.5 block font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground">
                  WhatsApp · we reply as soon as we can
                </span>
                <span className="block text-[0.9rem] font-medium leading-snug text-[hsl(38,22%,86%)]">
                  Chat with the team
                </span>
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
            </a>
            <a
              href="https://g.page/r/CUYkPSiBmxNoEBQ/review"
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3.5 rounded-[14px] border border-border bg-gradient-to-b from-card to-[hsl(215,24%,14%)] px-4 py-3.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-primary/25 bg-primary/10 text-primary">
                <Star className="h-[19px] w-[19px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-0.5 block font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted-foreground">
                  Google Business
                </span>
                <span className="block text-[0.78rem] font-medium leading-snug text-[hsl(38,22%,86%)]">
                  Review us on Google
                </span>
              </span>
              <ChevronRight
                className="hidden h-4 w-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary min-[400px]:block"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* cta */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="https://wa.me/27697823969?text=Hi%20JJ%20Holmes%2C%20I%27d%20like%20a%20borehole%20quote."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-primary px-7 py-3.5 font-display text-[0.92rem] font-bold text-[hsl(215,40%,10%)] shadow-[0_14px_30px_-12px_hsl(168,60%,30%,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(168,55%,55%)]"
            >
              Get a quote
              <ArrowRight className="h-[17px] w-[17px]" aria-hidden="true" />
            </a>
            <a
              href="?site=1"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/40 px-6 py-3.5 font-display text-[0.9rem] font-semibold text-foreground/85 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:text-foreground"
            >
              View full site
              <ArrowUpRight className="h-[16px] w-[16px] text-primary" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground/70">
            <Check className="h-[13px] w-[13px] text-primary" aria-hidden="true" />
            SABS 10299 · SANS 241 · DWS registered · CIDB Grade 4
          </p>
        </div>

        {/* footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-muted-foreground/70">
          <span>© {new Date().getFullYear()} JJ Holmes Borehole Pumps · Alberton, Gauteng</span>
          <span>Site launching soon</span>
        </footer>
      </div>
    </main>
  );
}
