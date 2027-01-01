/** probe9 — sample exact colours from current opengraph.jpg + favicon.png */
import sharp from "sharp";

const px = async (file, x, y) => {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * info.channels;
  return [data[i], data[i + 1], data[i + 2]];
};
const hex = (c) => `#${c.map(v => v.toString(16).padStart(2, "0")).join("")}`;

const og = "public/opengraph.jpg";
for (const [label, x, y] of [
  ["bg top-left", 30, 20], ["bg top-right", 1170, 20], ["bg mid", 600, 315],
  ["bg bottom-left", 30, 610], ["bg bottom-right", 1170, 610], ["bg under logo", 300, 220],
  ["headline white (Clean)", 100, 390], ["periwinkle (engineered)", 100, 460],
  ["subline", 100, 525], ["domain aqua", 100, 565], ["aqua rule", 100, 328],
  ["chip text", 700, 52],
]) {
  const c = await px(og, x, y);
  console.log(`OG ${label} @${x},${y}: ${hex(c)}`);
}

const fb = "public/favicon.png";
const { data, info } = await sharp(fb).raw().toBuffer({ resolveWithObject: true });
console.log("favicon", info.width + "x" + info.height, "ch", info.channels);
const P = (x, y) => {
  const i = (y * info.width + x) * info.channels;
  return [data[i], data[i + 1], data[i + 2], info.channels === 4 ? data[i + 3] : 255];
};
for (const [label, x, y] of [
  ["corner(2,2)", 2, 2], ["edge-mid(10,128)", 10, 128], ["center", 128, 128],
  ["spray area", 128, 55], ["JJ area", 128, 170], ["inside tile(30,30)", 30, 30],
]) {
  console.log(`FB ${label}: rgba(${P(x, y).join(",")})`);
}
