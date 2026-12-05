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

  return (
    <div className={`${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}>
      <p
        className={`flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.24em] text-secondary ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="h-px w-8 bg-secondary/50" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-4 font-display text-[1.9rem] font-bold leading-[1.08] tracking-tight text-foreground text-balance sm:text-[2.3rem] lg:text-[2.7rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-[1.02rem] leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
