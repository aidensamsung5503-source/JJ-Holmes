/** probe8 — extract the two embedded Calibri TrueType subsets from raw bytes */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const buf = readFileSync(path.join(ROOT, "_local", "Company Letterhead.pdf"));
const OUT = path.join(ROOT, "_local", "extracted");

function extractObjStream(num) {
  const s = buf.toString("latin1");
  const re = new RegExp(`${num} 0 obj[\\s\\S]*?stream\\r?\\n`);
  const m = s.match(re);
  if (!m) return null;
  const start = m.index + m.index; // placeholder
  const idx = s.indexOf(m[0]);
  const dataStart = idx + m[0].length;
  const end = s.indexOf("endstream", dataStart);
  let data = Buffer.from(s.slice(dataStart, end), "latin1");
  // trailing EOL before endstream
  if (data[data.length - 1] === 0x0a) data = data.subarray(0, data.length - 1);
  if (data[data.length - 1] === 0x0d) data = data.subarray(0, data.length - 1);
  return data;
}

for (const num of [52, 54]) {
  let data = extractObjStream(num);
  if (!data) { console.log(`obj ${num}: not found`); continue; }
  console.log(`obj ${num}: ${data.length} bytes, starts 0x${data.subarray(0, 4).toString("hex")}`);
  // check for FlateDecode in the dict
  const dictStart = buf.toString("latin1").lastIndexOf(`${num} 0 obj`);
  const dict = buf.toString("latin1").slice(dictStart, dictStart + 400);
  if (/FlateDecode/.test(dict)) {
    try { data = zlib.inflateSync(data); console.log(`  inflated -> ${data.length} bytes`); } catch (e) { console.log("  inflate failed:", e.message); }
  }
  const sig = data.subarray(0, 4).toString("hex");
  const ok = sig === "00010000" || data.subarray(0, 4).toString("latin1") === "true" || data.subarray(0, 4).toString("latin1") === "OTTO";
  console.log(`  sig=${sig} looksTrueType=${ok}`);
  if (ok) {
    const f = path.join(OUT, `calibri-subset-${num}.ttf`);
    writeFileSync(f, data);
    console.log(`  -> ${f}`);
  }
}
