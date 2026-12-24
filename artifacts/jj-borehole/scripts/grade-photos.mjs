/**
 * JJ Holmes — real-job photo pipeline.
 * Reads the owner's retouched snapshots from Desktop\tat, applies the
 * "de-AI" grade so the mixed raw/retouched set reads as one photographer:
 *   1. optional crop (bands / focal windows), then resize (no upscaling)
 *   2. saturation pull-back + gentle contrast (calms the AI gloss)
 *   3. soft vignette (unifies edges; dims FULL 3's shadow corner)
 *   4. fine film grain (the single most effective de-AI trick)
 *   5. mozjpeg compression to ~100–350 KB
 * Writes into public/images/work/ and prints the output dimensions.
 */
import sharp from "sharp";
import { readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SOURCE_DIR = "C:\\Users\\User\\Desktop\\tat";
const OUT_DIR = new URL("../public/images/work/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** name map: source file (prefix match) → web name + crop + long edge */
const MAP = [
  { match: "filter setup", out: "filtration-train.jpg", edge: 1600 },
  { match: "1.jpeg", out: "booster-line.jpg", edge: 1280 },
  { match: "Control box", out: "iprotect-db.jpg", edge: 1280 },
  { match: "FULL 3", out: "tanks-passage.jpg", edge: 1600 },
  { match: "full setup", out: "cartridge-rack.jpg", edge: 1280 },
  { match: "Mechial", out: "pump-retrieval.jpg", edge: 1600 },
  { match: "Platfrom", out: "platform-formwork.jpg", edge: 1280 },
  { match: "Pump high", out: "tank-tower.jpg", edge: 1600 },
  // fixed bakkie: tight bands around the vehicle — background AI artifacts cut
  {
    match: "final car",
    out: "hero-bakkie.jpg",
    edge: 1254,
    crop: { top: 352, height: 622 }, // vehicle band, tight (hero)
    strength: "strong", // extra de-AI: this one gets more grain/desat
  },
  {
    match: "final car",
    out: "service-bakkie.jpg",
    edge: 1254,
    crop: { top: 300, height: 706 }, // slightly more context (gallery)
    strength: "strong",
  },
  // the fleet: real two-bakkie shot with owner-corrected door numbers,
  // bottom lawn trimmed, standard de-AI grade
  {
    match: "fleet numbers",
    out: "fleet.jpg",
    edge: 1536,
    crop: { top: 0, height: 820 },
  },
];

const files = readdirSync(SOURCE_DIR);

function vignetteSvg(w, h, extra = 0) {
  const edge = Math.min(0.24 + extra, 0.4);
  return Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="v" cx="50%" cy="46%" r="78%">
          <stop offset="55%" stop-color="black" stop-opacity="0" />
          <stop offset="100%" stop-color="black" stop-opacity="${edge}" />
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#v)" />
    </svg>`,
  );
}

async function processOne(entry) {
  const src = files.find((f) => f.startsWith(entry.match));
  if (!src) throw new Error(`source not found for ${entry.match}`);

  let img = sharp(join(SOURCE_DIR, src)).rotate(); // honour EXIF
  let meta = await img.metadata();
  let w = meta.width;
  let h = meta.height;

  if (entry.crop) {
    img = img.extract({ left: 0, top: entry.crop.top, width: w, height: entry.crop.height });
    h = entry.crop.height;
  }

  const long = Math.max(w, h);
  const scale = Math.min(1, entry.edge / long);
  w = Math.round(w * scale);
  h = Math.round(h * scale);
  img = img.resize(w, h);

  const strong = entry.strength === "strong";
  // fine grain: neutral-grey noise around 128, soft-light blended
  const spread = strong ? 44 : 32; // wider spread = more visible grain
  const noise = Buffer.alloc(w * h * 3);
  for (let i = 0; i < noise.length; i++) noise[i] = (128 - spread / 2) + ((Math.random() * spread) | 0);

  // One graded pipeline, two encodes: mozjpeg for the <img> fallback,
  // webp for the <picture> source (~25-30% lighter).
  const graded = img
    .modulate({ saturation: strong ? 0.8 : 0.86, brightness: 1.0 })
    .linear(strong ? 1.06 : 1.05, strong ? -11 : -9); // gentle S-contrast, lifted blacks
  const layers = [
    { input: vignetteSvg(w, h, strong ? 0.08 : 0), blend: "over" },
    { input: noise, raw: { width: w, height: h, channels: 3 }, blend: "soft-light" },
  ];

  const out = await graded
    .clone()
    .composite(layers)
    .jpeg({ quality: strong ? 76 : 74, mozjpeg: true })
    .toFile(join(OUT_DIR, entry.out));
  const webpName = entry.out.replace(/\.jpg$/, ".webp");
  const outW = await graded
    .clone()
    .composite(layers)
    .webp({ quality: 70 })
    .toFile(join(OUT_DIR, webpName));

  return { src, out: entry.out, webp: webpName, w, h, kb: Math.round(out.size / 1024), kbW: Math.round(outW.size / 1024) };
}

mkdirSync(OUT_DIR, { recursive: true });
const results = [];
for (const entry of MAP) {
  results.push(await processOne(entry));
}
writeFileSync(
  new URL("./graded-photos.json", import.meta.url),
  JSON.stringify(results, null, 2),
);
console.table(results);
