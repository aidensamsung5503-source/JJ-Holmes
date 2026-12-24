import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/smooth-scroll";

interface SectionHeadingProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const centered = align === "center";
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current;
      if (!el) return;

      gsap.set(el.querySelectorAll("[data-sh-rule]"), { scaleX: 0, transformOrigin: centered ? "50% 50%" : "0% 50%" });
      gsap.set(el.querySelectorAll("[data-sh-eyebrow]"), { opacity: 0, y: 10 });
      gsap.set(el.querySelectorAll("[data-sh-title]"), { yPercent: 108 });
      gsap.set(el.querySelectorAll("[data-sh-desc]"), { opacity: 0, y: 16 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });

      tl.to(el.querySelectorAll("[data-sh-eyebrow]"), {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
      })
        .to(
          el.querySelectorAll("[data-sh-rule]"),
          { scaleX: 1, duration: 0.7, ease: "power3.inOut" },
          "-=0.4",
        )
        .to(
          el.querySelectorAll("[data-sh-title]"),
          { yPercent: 0, duration: 0.9, ease: "expo.out" },
          "-=0.5",
        )
        .to(
          el.querySelectorAll("[data-sh-desc]"),
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          "-=0.55",
        );
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className={`${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      <p
        data-sh-eyebrow
        className={`flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.17em] text-secondary ${
          centered ? "justify-center" : ""
        }`}
      >
        <span data-sh-rule className="h-px w-8 bg-secondary/50" aria-hidden="true" />
        {eyebrow}
      </p>
      <div className="overflow-hidden">
        <h2
          data-sh-title
          className="mt-4 font-display text-[1.9rem] font-bold leading-[1.12] tracking-tight text-foreground text-balance sm:text-[2.3rem] lg:text-[2.7rem]"
        >
          {title}
        </h2>
      </div>
      {description ? (
        <p data-sh-desc className="mt-4 text-[1.02rem] leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
