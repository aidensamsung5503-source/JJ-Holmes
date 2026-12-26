import { prefersReducedMotion } from "@/lib/smooth-scroll";

/**
 * Infinite partner strip — pure CSS marquee, pauses on hover.
 * `variant` adapts it to the teal About section or the dark page background.
 */
const partners = [
  "Stewards",
  "Lloyds",
  "Alberton Pumps & Equipment",
  "ACDC Systems",
  "SABS-certified materials",
  "Grundfos · Lorentz · DAB",
];

export function PartnerMarquee({
  variant = "dark",
  label = "Working alongside",
}: {
  variant?: "dark" | "teal";
  label?: string;
}) {
  const reduced = prefersReducedMotion();
  /* teal variant sits on the full-bleed band (bg = --band): text must use
     --band-fg, NOT --primary-foreground (dark navy = 1.9:1 on the band) */
  const tone =
    variant === "teal"
      ? "text-[hsl(var(--band-fg))]/90 border-white/15"
      : "text-muted-foreground border-border";
  const dot =
    variant === "teal" ? "bg-[hsl(var(--band-fg))]/60" : "bg-secondary/70";
  const labelTone = variant === "teal" ? "opacity-90" : "opacity-70";

  const row = (key: string) => (
    <ul key={key} aria-hidden={key === "b"} className="flex shrink-0 items-center gap-10 pr-10">
      {partners.map((name) => (
        <li
          key={name}
          className="flex items-center gap-10 whitespace-nowrap font-mono text-[0.75rem] uppercase tracking-[0.16em]"
        >
          {name}
          <span className={`h-1 w-1 rounded-full ${dot}`} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`border-t pt-5 ${tone}`}>
      <div className="flex items-center gap-4">
        <span
          className={`shrink-0 font-mono text-[0.72rem] uppercase tracking-[0.17em] ${labelTone}`}
        >
          {label}
        </span>
        <div
          className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
          aria-label={`Partners: ${partners.join(", ")}`}
        >
          <div
            className="flex w-max"
            style={
              reduced
                ? undefined
                : { animation: "partner-scroll 30s linear infinite" }
            }
            onMouseEnter={(e) => {
              if (!reduced) e.currentTarget.style.animationPlayState = "paused";
            }}
            onMouseLeave={(e) => {
              if (!reduced) e.currentTarget.style.animationPlayState = "running";
            }}
          >
            {row("a")}
            {!reduced && row("b")}
          </div>
        </div>
      </div>
    </div>
  );
}
