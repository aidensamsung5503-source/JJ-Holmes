import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useSiteLayout } from "@/lib/theme-explorer";
import NumberFlow from "@number-flow/react";
import { ArrowRight } from "lucide-react";
import { HairlineTrace } from "@/components/chrome/Hud";

const stats = [
  { value: 9700, suffix: "+", format: { useGrouping: true, maximumFractionDigits: 0 }, label: "Boreholes completed" },
  { value: 40, suffix: "+", format: undefined, label: "Years in the field" },
  { value: 9, suffix: "", format: undefined, label: "Provinces on call" },
];

export function Stats() {
  const root = useRef<HTMLElement>(null);
  const band = useRef<HTMLDListElement>(null);
  const flowRefs = useRef<Array<HTMLElement | null>>([]);
  const inView = useInView(band, { once: true, margin: "-15% 0px" });
  const [countUp, setCountUp] = useState(false);
  const bento = useSiteLayout() === "bento";

  useEffect(() => {
    if (inView) setCountUp(true);
  }, [inView]);

  /* @number-flow/react@0.6 doesn't forward `format` to the custom element on
     React 19 (only `data`/`digits`) — set it imperatively where needed. */
  useEffect(() => {
    stats.forEach((stat, i) => {
      const el = flowRefs.current[i];
      if (el && stat.format) {
        (el as unknown as { format: Intl.NumberFormatOptions }).format = stat.format;
      }
    });
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cells = root.current?.querySelectorAll("[data-stat-cell]");
      if (!cells?.length) return;

      gsap.set(cells, { opacity: 0, y: 22 });
      gsap.to(cells, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: band.current, start: "top 88%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="stats"
      aria-label="Company track record"
      className="border-y border-border bg-card"
    >
      <div className="section-container">
        {/* hairline trace drawing into the stats band */}
        <HairlineTrace
          d="M0 10 H210 Q236 10 236 36 V110"
          className="top-0 left-0 z-[1] hidden h-28 w-64 lg:block"
        />
        <dl
          ref={band}
          className={
            bento
              ? "grid grid-cols-2 gap-3 pt-4 lg:grid-cols-6"
              : "grid grid-cols-2 lg:grid-cols-3"
          }
        >
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              data-stat-cell
              data-tilt
              className={
                bento
                  ? "halftone relative col-span-2 overflow-hidden rounded-xl border border-white/15 bg-background/50 p-5 sm:p-6 lg:col-span-2 lg:py-8"
                  : `relative px-2 py-7 sm:px-6 lg:py-8 ${
                      index !== 0 ? "lg:border-l lg:border-border" : ""
                    } ${index % 2 === 1 ? "border-l border-border lg:border-l" : ""} ${
                      index > 1 ? "border-t border-border lg:border-t-0" : ""
                    }`
              }
            >
              {bento ? (
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-3.5 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-muted-foreground/70"
                >
                  {index === 0 ? "Since 1984" : index === 1 ? "Gauteng HQ" : "SA coverage"}
                </span>
              ) : null}
              <dt className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-muted-foreground">
                {stat.label}
              </dt>
              <dd
                className={`mt-2 font-display font-bold tracking-tight jj-aqua-text ${
                  bento ? "text-[2.6rem] sm:text-[3.1rem]" : "text-[1.85rem] sm:text-[2.2rem]"
                }`}
              >
                <NumberFlow
                  ref={(el: HTMLElement | null) => {
                    flowRefs.current[index] = el;
                  }}
                  value={countUp ? stat.value : 0}
                  suffix={stat.suffix}
                  format={stat.format}
                  willChange
                />
              </dd>
            </div>
          ))}

        </dl>

        {bento ? (
          /* definition lists may only group dt/dd — the CTA lives outside,
             matching the band's grid rhythm */
          <div className="mt-3 pb-4">
            <a
              href="#quote"
              data-stat-cell
              className="flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/[0.07] p-5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-primary transition-colors hover:border-primary/60 hover:bg-primary/[0.12] sm:p-6"
            >
              Start with an assessment
              <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
