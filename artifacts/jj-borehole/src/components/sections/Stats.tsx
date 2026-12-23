import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";
import NumberFlow from "@number-flow/react";

const stats = [
  { value: 40, suffix: "+", format: undefined, label: "Years in the field" },
  { value: 1200, suffix: "+", format: { useGrouping: true }, label: "Boreholes completed" },
  { value: 300, suffix: "\u00A0m", format: undefined, label: "Maximum drill depth" },
  { value: null, static: "24/7", label: "Emergency response" },
];

export function Stats() {
  const root = useRef<HTMLElement>(null);
  const band = useRef<HTMLDListElement>(null);
  const flowRefs = useRef<Array<HTMLElement | null>>([]);
  const inView = useInView(band, { once: true, margin: "-15% 0px" });
  const [countUp, setCountUp] = useState(false);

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
        <dl ref={band} className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              data-stat-cell
              className={`px-2 py-7 sm:px-6 lg:py-8 ${
                index !== 0 ? "lg:border-l lg:border-border" : ""
              } ${index % 2 === 1 ? "border-l border-border lg:border-l" : ""} ${
                index > 1 ? "border-t border-border lg:border-t-0" : ""
              }`}
            >
              <dt className="font-mono text-[0.64rem] uppercase tracking-[0.18em] text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="mt-2 font-display text-[1.85rem] font-bold tracking-tight text-foreground sm:text-[2.2rem]">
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
        </dl>
      </div>
    </section>
  );
}
