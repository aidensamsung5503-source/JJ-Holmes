/**
 * JJ Holmes — real-job photo pipeline.
 * Reads the owner's retouched snapshots from Desktop\tat, applies the
 * "de-AI" grade so the mixed raw/retouched set reads as one photographer:
 *   1. resize to web size (no upscaling)
 *   2. saturation pull-back + gentle contrast (calms the AI gloss)
 *   3. soft vignette (unifies edges; dims FULL 3's shadow corner)
 *   4. fine film grain (the single most effective de-AI trick)
 *   5. mozjpeg compression to ~100–250 KB
 * Writes into public/images/work/ and prints the output dimensions.
 */
import sharp from "sharp";
import { readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SOURCE_DIR = "C:\\Users\\User\\Desktop\\tat";
const OUT_DIR = new URL("../public/images/work/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** name map: source file (prefix match) → web name + long edge */
const MAP = [
  { match: "filter setup", out: "filtration-train.jpg", edge: 1600 },
  { match: "1.jpeg", out: "booster-line.jpg", edge: 1280 },
  { match: "Control box", out: "iprotect-db.jpg", edge: 1280 },
  { match: "FULL 3", out: "tanks-passage.jpg", edge: 1600 },
  { match: "full setup", out: "cartridge-rack.jpg", edge: 1280 },
  { match: "Mechial", out: "pump-retrieval.jpg", edge: 1600 },
  { match: "Platfrom", out: "platform-formwork.jpg", edge: 1280 },
  { match: "Pump high", out: "tank-tower.jpg", edge: 1600 },
  { match: "comapny car", out: "service-bakkie.jpg", edge: 1600 },
];

const files = readdirSync(SOURCE_DIR);

function vignetteSvg(w, h) {
  return Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="v" cx="50%" cy="46%" r="78%">
          <stop offset="55%" stop-color="black" stop-opacity="0" />
          <stop offset="100%" stop-color="black" stop-opacity="0.24" />
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#v)" />
    </svg>`,
  );
}

async function processOne(entry) {
  const src = files.find((f) => f.startsWith(entry.match));
  if (!src) throw new Error(`source not found for ${entry.match}`);

  const img = sharp(join(SOURCE_DIR, src)).rotate(); // honour EXIF
  const meta = await img.metadata();
  const long = Math.max(meta.width, meta.height);
  const scale = Math.min(1, entry.edge / long);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);

  // fine grain: neutral-grey noise around 128, soft-light blended
  const noise = Buffer.alloc(w * h * 3);
  for (let i = 0; i < noise.length; i++) noise[i] = 112 + ((Math.random() * 32) | 0);

  const out = await img
    .resize(w, h)
    .modulate({ saturation: 0.86, brightness: 1.0 })
    .linear(1.05, -9) // gentle S-contrast, lifted blacks
    .composite([
      { input: vignetteSvg(w, h), blend: "over" },
      { input: noise, raw: { width: w, height: h, channels: 3 }, blend: "soft-light" },
    ])
    .jpeg({ quality: 74, mozjpeg: true })
    .toFile(join(OUT_DIR, entry.out));

  return { src, out: entry.out, w, h, kb: Math.round(out.size / 1024) };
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
