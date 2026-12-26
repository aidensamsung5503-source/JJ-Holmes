import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import { useSiteLayout } from "@/lib/theme-explorer";
import NumberFlow from "@number-flow/react";
import { ArrowRight } from "lucide-react";

const stats = [
  { value: 9700, suffix: "+", format: { useGrouping: true, maximumFractionDigits: 0 }, label: "Boreholes completed" },
  { value: 40, suffix: "+", format: undefined, label: "Years in the field" },
  { value: 9, suffix: "", format: undefined, label: "Provinces on call" },
  { value: 300, suffix: "\u00A0m", format: undefined, label: "Drill depth capability" },
  { value: null, static: "24/7", label: "Emergency response" },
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
      const cells = band.current?.querySelectorAll("[data-stat-cell]");
      if (!cells?.length) return;

      gsap.set(cells, { opacity: 0, y: 22 });
      gsap.to(cells, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: "power3.out",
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
        <dl
          ref={band}
          className={
            bento
              ? "grid grid-cols-2 gap-3 py-4 lg:grid-cols-6"
              : "grid grid-cols-2 lg:grid-cols-5"
          }
        >
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              data-stat-cell
              className={
                bento
                  ? `rounded-xl border border-border bg-background/40 p-5 sm:p-6 ${
                      index <= 1
                        ? "col-span-2 lg:col-span-3 lg:py-8"
                        : index === stats.length - 1
                          ? "col-span-2 lg:col-span-2"
                          : "lg:col-span-2"
                    }`
                  : `px-2 py-7 sm:px-6 lg:py-8 ${
                      index !== 0 ? "lg:border-l lg:border-border" : ""
                    } ${index % 2 === 1 ? "border-l border-border lg:border-l" : ""} ${
                      index > 1 ? "border-t border-border lg:border-t-0" : ""
                    }`
              }
            >
              <dt className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-muted-foreground">
                {stat.label}
              </dt>
              <dd
                className={`mt-2 font-display font-bold tracking-tight text-foreground ${
                  bento && index <= 1
                    ? "text-[2.6rem] sm:text-[3.1rem]"
                    : "text-[1.85rem] sm:text-[2.2rem]"
                }`}
              >
                {stat.value === null ? (
                  <span aria-label={stat.static}>{stat.static}</span>
                ) : (
                  <NumberFlow
                    ref={(el: HTMLElement | null) => {
                      flowRefs.current[index] = el;
                    }}
                    value={countUp ? stat.value : 0}
                    suffix={stat.suffix}
                    format={stat.format}
                    willChange
                  />
                )}
              </dd>
            </div>
          ))}

          {bento ? (
            <a
              href="#quote"
              data-stat-cell
              className="col-span-2 flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/[0.07] p-5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-primary/60 sm:p-6 lg:col-span-6"
            >
              Start with an assessment
              <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
            </a>
          ) : null}
        </dl>
      </div>
    </section>
  );
}
