/**
 * Real-job photo manifest — single source of truth.
 * Every photo here was taken on an actual JJ Holmes site and graded by
 * scripts/grade-photos.mjs (web size, unified colour, fine grain).
 * Gallery, photo marquee and featured cards all read from this file, so
 * swapping or adding a photo later is a one-line change.
 */
const base = import.meta.env.BASE_URL;

export type WorkPhoto = {
  /** URL (base-aware) */
  src: string;
  /** WebP twin of src, set only where the webp encode is actually smaller */
  webp?: string;
  alt: string;
  /** Caption shown in the gallery lightbox — written in trade language */
  caption: string;
  w: number;
  h: number;
  /** object-position for cover crops */
  focal?: string;
};

export const workPhotos: WorkPhoto[] = [
  {
    src: `${base}images/work/filtration-train.jpg`,
    webp: `${base}images/work/filtration-train.webp`,
    alt: "Three blue pressure vessels with digital control valves and a stainless UV sterilizer, piped in blue and black, beside a distribution board",
    caption: "Three-vessel filtration train with UV sterilization — commissioned and labelled.",
    w: 1536,
    h: 1024,
  },
  {
    src: `${base}images/work/booster-line.jpg`,
    alt: "Booster pump with pressure controller and gauge, blue filter housing, copper manifold and gate valve feeding black distribution piping",
    caption: "Booster line: pressure control, inline filtration, copper manifold.",
    w: 853,
    h: 1280,
    focal: "50% 38%",
  },
  {
    src: `${base}images/work/iprotect-db.jpg`,
    webp: `${base}images/work/iprotect-db.webp`,
    alt: "Wall-mounted iPROTECT pump protection controller below a locked distribution board, with blue and grey pipework below",
    caption: "iPROTECT pump protection + DB — dry-run and surge protection fitted.",
    w: 853,
    h: 1280,
    focal: "50% 30%",
  },
  {
    src: `${base}images/work/tanks-passage.jpg`,
    webp: `${base}images/work/tanks-passage.webp`,
    alt: "Two storage tanks and a bank of blue treatment vessels on a concrete platform along a side passage, booster pump at the foreground",
    caption: "Tanks, treatment line and booster set on the new platform — commissioned.",
    w: 1200,
    h: 1600,
    focal: "50% 55%",
  },
  {
    src: `${base}images/work/cartridge-rack.jpg`,
    webp: `${base}images/work/cartridge-rack.webp`,
    alt: "Stainless cartridge rack with UV sterilizer, big-blue filter housing and pressure gauge against a stone wall",
    caption: "Cartridge rack, UV and big-blue housing on commissioning day.",
    w: 960,
    h: 1280,
  },
  {
    src: `${base}images/work/pump-retrieval.jpg`,
    alt: "A-frame tripod with chain hoist rigged over a borehole wellhead on a concrete plinth",
    caption: "Pump retrieval rig over the wellhead — A-frame, chain hoist, plinth.",
    w: 1024,
    h: 1536,
  },
  {
    src: `${base}images/work/platform-formwork.jpg`,
    alt: "Slab formwork with rebar mesh and spacers prepared for a tank platform",
    caption: "Formwork and rebar set for the tank platform — before.",
    w: 1280,
    h: 575,
  },
  {
    src: `${base}images/work/tank-tower.jpg`,
    alt: "Elevated steel tank stand carrying a green storage tank, with a fresh pipework trench across the lawn",
    caption: "Elevated tank stand — pipework trenched and routed.",
    w: 1024,
    h: 1536,
  },
  {
    src: `${base}images/work/service-bakkie.jpg`,
    webp: `${base}images/work/service-bakkie.webp`,
    alt: "JJ Holmes branded service bakkie with insurance-approved service provider livery and contact numbers on the door",
    caption: "Insurance-approved service provider — on the road.",
    w: 1254,
    h: 706,
    focal: "50% 50%",
  },
  {
    src: `${base}images/work/fleet.jpg`,
    alt: "Two JJ Holmes branded work bakkies — the single-cab service rig with canopy and the double-cab — parked nose-to-nose on the lawn",
    caption: "The fleet, ready for the next call-out.",
    w: 1536,
    h: 656,
    focal: "50% 45%",
  },
];

/** The hero-grade bakkie crop (tighter band, brighter presence). */
export const heroBakkie = {
  src: `${base}images/work/hero-bakkie.jpg`,
  webp: `${base}images/work/hero-bakkie.webp`,
  alt: "JJ Holmes branded service bakkie — insurance-approved borehole pump service provider",
  w: 1254,
  h: 622,
};

/** Bakkie tile lands here once the owner's fixed file is processed. */
export const photoByName = (name: string) =>
  workPhotos.find((p) => p.src.includes(name));
