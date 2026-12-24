/**
 * Technical journal — single source of truth.
 * The bodies are the same honest field notes shown on the home page cards;
 * this module additionally powers the real, indexable article routes under
 * /journal/. No invented clients, locations or figures.
 */
export type JournalArticle = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  /** Display date, e.g. "15 Jun 2024" */
  date: string;
  /** ISO publish date for Article structured data */
  dateISO: string;
  readTime: string;
};

export const journalArticles: JournalArticle[] = [
  {
    slug: "borehole-yield-testing",
    category: "Testing",
    title: "Step-drawdown vs constant rate: which yield test does your borehole need?",
    excerpt:
      "A practical comparison of SABS-compliant tests, when each is appropriate, and how to read the Jacob straight-line method for transmissivity.",
    body: [
      "A constant-rate test pumps at a steady rate until the water level stabilises, then reads the drawdown to calculate specific yield and transmissivity. It is the reference method in SABS 10299 reporting and the default for new boreholes.",
      "Step-drawdown testing instead drops the pump rate in stages between observation points, which keeps pumping rates realistic during low-demand periods and gives a faster picture of aquifer response. The data still maps cleanly onto the Jacob straight-line method for transmissivity.",
      "For most residential and small commercial boreholes the constant-rate test is sufficient. Step-drawdown earns its keep when recovery behaviour or screen type make steady-rate assumptions optimistic.",
      "The practical rule we use on site: run the constant-rate test for the certified report, then add step-drawdown stages when the strata or screen type make steady rate unrealistic.",
    ],
    date: "15 Jun 2024",
    dateISO: "2024-06-15",
    readTime: "12 min",
  },
  {
    slug: "solar-pump-array-sizing",
    category: "Solar",
    title: "Sizing a solar pump array: MPPT voltage windows and the pump curve",
    excerpt:
      "Why a 5 kW array might deliver only 3 kW to the pump, and how to find the real intersection of the solar I-V curve with your pump power curve.",
    body: [
      "Solar pump sizing is an intersection problem, not a capacity problem. The array must deliver enough voltage and current to stay inside the pump controller's MPPT window while still satisfying the pump's power requirement.",
      "A 5 kW array sounds straightforward until you check the Vmp. Arrays with a low maximum power point voltage can clip early, so the effective array output at the pump terminals can fall well short of nameplate - in practice 5 kW of panels sometimes yields only about 3 kW at the controller.",
      "The fix is to size the array around the pump curve: find the operating point where the pump's power draw intersects the curve the array can sustain, then derate for real-world losses.",
      "We log the measured I-V curve from each install and compare it against the pump's duty point before signing off on the array, so the system is engineered rather than hoped for.",
    ],
    date: "28 May 2024",
    dateISO: "2024-05-28",
    readTime: "15 min",
  },
  {
    slug: "borehole-rehabilitation-roi",
    category: "Maintenance",
    title: "Borehole rehabilitation ROI: when to clean, re-drill or walk away",
    excerpt:
      "A decision framework built on real rehabilitation jobs, including specific-capacity recovery thresholds and the 60% rule for re-drilling.",
    body: [
      "Rehabilitation is only worth it when the existing borehole is close to its design capacity. Specific-capacity recovery below roughly 60% of design typically justifies cleaning or deepening rather than replacement.",
      "We start with sand cleaning and screen re-sieving, then step up to liner replacement or re-drilling only when cleaning fails to restore yield. Every step is measured against specific capacity, not intuition.",
      "The decision framework we apply: clean, retest, re-drill if specific capacity stays below threshold. Walking away is a legitimate outcome - forcing a borehole is how you end up paying for a new well you did not need.",
    ],
    date: "30 Jan 2024",
    dateISO: "2024-01-30",
    readTime: "11 min",
  },
];

export const journalBySlug = (slug: string) => journalArticles.find((a) => a.slug === slug);
