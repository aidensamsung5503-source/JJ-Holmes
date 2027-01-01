/** probe10 — band-max colour sampling from current OG (text on dark bg) */
import sharp from "sharp";

const { data, info } = await sharp("public/opengraph.jpg").raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;

function bandMax(label, y0, y1, x0, x1) {
  let best = null, bl = -1;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * W + x) * C;
    const l = data[i] + data[i + 1] + data[i + 2];
    if (l > bl) { bl = l; best = [data[i], data[i + 1], data[i + 2]]; }
  }
  console.log(`${label}: rgb(${best.join(",")}) #${best.map(v => v.toString(16).padStart(2, "0")).join("")}`);
}
// scan for the aqua rule row: strongest row between y 300..360 at x 60..160
let ruleY = -1, ruleMax = -1;
for (let y = 300; y < 360; y++) {
  let s = 0;
  for (let x = 60; x < 170; x++) { const i = (y * W + x) * C; s += data[i] + data[i + 1] + data[i + 2]; }
  if (s > ruleMax) { ruleMax = s; ruleY = y; }
}
console.log("aqua rule row:", ruleY);

bandMax("headline 'Clean' white", 360, 420, 60, 700);
bandMax("periwinkle line", 430, 490, 60, 1100);
bandMax("subline", 510, 545, 60, 1100);
bandMax("domain", 555, 590, 60, 600);
bandMax("chip", 35, 65, 600, 1170);
bandMax("rule", ruleY - 2, ruleY + 3, 60, 170);

// vertical extents of text blocks (columns of bright pixels) to pin baselines
function rowProfile(y0, y1, x0, x1, thresh) {
  const rows = [];
  for (let y = y0; y < y1; y++) {
    let n = 0;
    for (let x = x0; x < x1; x++) { const i = (y * W + x) * C; if (data[i] + data[i + 1] + data[i + 2] > thresh) n++; }
    rows.push([y, n]);
  }
  return rows.filter(r => r[1] > 3).map(r => r[0]);
}
console.log("logo rows (bright x<560):", rowProfile(20, 260, 40, 560, 380).join(","));
console.log("chip rows:", rowProfile(30, 80, 600, 1170, 200).join(","));
console.log("rule rows:", rowProfile(300, 360, 60, 170, 150).join(","));
console.log("headline rows:", rowProfile(350, 500, 60, 1100, 250).join(","));
console.log("subline rows:", rowProfile(500, 550, 60, 1100, 120).join(","));
console.log("domain rows:", rowProfile(550, 595, 60, 600, 120).join(","));

// left x of text blocks
function colProfile(x0, x1, y0, y1, thresh) {
  const cols = [];
  for (let x = x0; x < x1; x++) {
    let n = 0;
    for (let y = y0; y < y1; y++) { const i = (y * W + x) * C; if (data[i] + data[i + 1] + data[i + 2] > thresh) n++; }
    cols.push([x, n]);
  }
  return cols.filter(r => r[1] > 2).map(r => r[0]);
}
console.log("logo cols:", colProfile(0, 600, 20, 260, 380).slice(0, 3).join(","), "...last:", Math.max(...colProfile(0, 700, 20, 260, 380)));
console.log("rule cols:", colProfile(0, 400, 310, 340, 150).slice(0, 3).join(","), "...last:", Math.max(...colProfile(0, 400, 310, 340, 150)));
console.log("headline cols start:", colProfile(0, 400, 350, 500, 250).slice(0, 3).join(","));
console.log("chip cols start:", colProfile(500, 900, 30, 80, 200).slice(0, 3).join(","));
console.log("chip cols end:", Math.max(...colProfile(500, 1199, 30, 80, 200)));
