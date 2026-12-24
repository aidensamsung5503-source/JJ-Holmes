/**
 * Builds public/opengraph.jpg (1200×630) — the branded WhatsApp/Facebook
 * share card. Composited deterministically with sharp (no AI text): the
 * graded fleet photo, a dark scrim, the light logo and crisp type.
 */
import sharp from "sharp";

const W = 1200;
const H = 630;
const FLEET = new URL("../public/images/work/fleet.jpg", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const LOGO = new URL("../public/logo-light.png", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const OUT = new URL("../public/opengraph.jpg", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

const base = await sharp(FLEET)
  .resize(W, H, { fit: "cover", position: "attention" })
  .toBuffer();

// Left-anchored dark scrim so the logo and type read over the daylight photo.
const scrim = Buffer.from(
  `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="s" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="black" stop-opacity="0.82" />
        <stop offset="55%" stop-color="black" stop-opacity="0.45" />
        <stop offset="100%" stop-color="black" stop-opacity="0.12" />
      </linearGradient>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="70%" stop-color="black" stop-opacity="0" />
        <stop offset="100%" stop-color="black" stop-opacity="0.55" />
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#s)" />
    <rect width="${W}" height="${H}" fill="url(#b)" />
    <rect x="64" y="330" width="64" height="5" fill="#5452E0" />
    <text x="64" y="412" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="800" fill="#ffffff">JJ Holmes</text>
    <text x="64" y="464" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="600" fill="#ffffff" opacity="0.92">Borehole Pumps</text>
    <text x="64" y="530" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#ffffff" opacity="0.78">Borehole, pump &amp; solar water systems — Gauteng and surrounding areas</text>
    <text x="64" y="574" font-family="Arial, Helvetica, sans-serif" font-size="21" fill="#9c9af0">jjholmesboreholepumps.co.za</text>
  </svg>`,
);

const logo = await sharp(LOGO).resize({ width: 380 }).toBuffer();
const logoMeta = await sharp(logo).metadata();

await sharp(base)
  .composite([
    { input: scrim, blend: "over" },
    { input: logo, blend: "over", top: 56, left: 60 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(OUT);

const out = await sharp(OUT).metadata();
console.log(`opengraph.jpg written: ${out.width}x${out.height}`);
