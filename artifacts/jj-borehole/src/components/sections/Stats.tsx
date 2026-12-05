const stats = [
  { value: "40+", label: "Years in the field" },
  { value: "1,200+", label: "Boreholes completed" },
  { value: "300 m", label: "Maximum drill depth" },
  { value: "24/7", label: "Emergency response" },
];

export function Stats() {
  return (
    <section id="stats" aria-label="Company track record" className="border-y border-border bg-card">
      <div className="section-container">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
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
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
