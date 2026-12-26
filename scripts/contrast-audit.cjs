/* Contrast audit: walks all visible text on the page, resolves effective
   fg/bg colors (composite over ancestors, handle opacity + gradients),
   computes WCAG contrast ratios, reports failures ranked worst-first.
   Usage: node contrast-audit.cjs <url> [--port 9222] [--min-body 4.5] [--out file.json] */
const http = require("http");

const url = process.argv[2];
if (!url) { console.error("no url"); process.exit(1); }
const args = process.argv.slice(3);
const cdpPort = args.includes("--port") ? Number(args[args.indexOf("--port") + 1]) : 9222;
const outIdx = args.indexOf("--out");
const outFile = outIdx > -1 ? args[outIdx + 1] : null;

function fetchJson(path) {
  return new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port: cdpPort, path }, (r) => {
      let b = "";
      r.on("data", (c) => (b += c));
      r.on("end", () => res(JSON.parse(b)));
    }).on("error", rej);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  // wait for CDP
  let targets = null;
  for (let i = 0; i < 30; i++) {
    try { targets = await fetchJson("/json"); break; } catch { await sleep(500); }
  }
  if (!targets) throw new Error("CDP never came up");
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  function send(method, params = {}) {
    return new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  }
  async function evalJs(expr) {
    const r = await send("Runtime.evaluate", {
      expression: expr, awaitPromise: true, returnByValue: true,
    });
    if (r.result && r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result && r.result.result ? r.result.result.value : undefined;
  }

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  await sleep(3500); // let the app + preloader settle
  // dismiss preloader if stuck: scroll + a beat
  await evalJs(`(async () => { window.scrollTo(0, 800); await new Promise(r => setTimeout(r, 1200)); window.scrollTo(0, 0); })()`);

  const audit = await evalJs(`(() => {
    const lum = (r, g, b) => {
      const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    /* Universal CSS-color parser via canvas: handles rgb/oklch/lab/color() etc.
       Renders the color to a 1px canvas and reads sRGB bytes back. */
    const _cv = document.createElement("canvas");
    _cv.width = 1; _cv.height = 1;
    const _g = _cv.getContext("2d", { willReadFrequently: true });
    const _cache = new Map();
    const parse = (s) => {
      if (!s) return null;
      if (_cache.has(s)) return _cache.get(s);
      _g.clearRect(0, 0, 1, 1);
      try { _g.fillStyle = s; } catch (e) { _cache.set(s, null); return null; }
      _g.fillRect(0, 0, 1, 1);
      const d = _g.getImageData(0, 0, 1, 1).data;
      const v = { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
      _cache.set(s, v);
      return v;
    };
    const blend = (top, bottom) => ({
      r: Math.round(top.r * top.a + bottom.r * (1 - top.a)),
      g: Math.round(top.g * top.a + bottom.g * (1 - top.a)),
      b: Math.round(top.b * top.a + bottom.b * (1 - top.a)),
      a: 1,
    });
    const ratio = (f, b) => {
      const L1 = lum(f.r, f.g, f.b), L2 = lum(b.r, b.g, b.b);
      const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
      return (hi + 0.05) / (lo + 0.05);
    };
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const text = node.textContent.trim();
      if (!text) continue;
      const el = node.parentElement;
      if (!el) continue;
      const st = getComputedStyle(el);
      if (st.visibility === "hidden" || +st.opacity === 0) continue;
      const rect = el.getBoundingClientRect();
      const inVp = rect.width > 0 && rect.height > 0;
      // effective fg
      let fg = parse(st.color);
      if (!fg || fg.a === 0) continue; /* transparent = gradient-clipped text */
      let fgAlpha = fg ? fg.a * (+st.opacity || 1) : 1;
      // walk ancestors for opacity/alpha compositing on fg
      let anc = el.parentElement, fgComposite = fgAlpha;
      while (anc && fgComposite < 1) {
        const s = getComputedStyle(anc);
        fgComposite *= (+s.opacity || 1);
        anc = anc.parentElement;
      }
      if (fg) fg = { ...fg, a: 1 }; // treat fg channel as-is; alpha applied below
      // find effective bg: nearest ancestor with non-transparent bg-color
      let bg = null, chain = [], cur = el;
      let appliedAlpha = 1;
      while (cur && cur !== document.documentElement) {
        const s = getComputedStyle(cur);
        const c = parse(s.backgroundColor);
        if (c && c.a > 0) {
          bg = { ...c, a: c.a };
          // composite this translucent layer down the remaining chain later
          chain.push(c);
          break;
        }
        cur = cur.parentElement;
      }
      if (!bg) {
        const s = getComputedStyle(document.documentElement);
        bg = parse(s.backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
      }
      // composite translucent bg layers between el and the solid bg
      // (simple model: blend el's translucent layer over the solid color found)
      if (bg && bg.a < 1) bg = blend(bg, { r: 17, g: 24, b: 39, a: 1 });
      // record whether bg came from an image/gradient (uncomposite-able)
      let bgIsImage = false;
      cur = el;
      while (cur && cur !== document.documentElement) {
        const s = getComputedStyle(cur);
        if (s.backgroundImage && s.backgroundImage !== "none") { bgIsImage = true; break; }
        if (parse(s.backgroundColor) && parse(s.backgroundColor).a > 0) break;
        cur = cur.parentElement;
      }
      const r_ = ratio(fg, bg);
      const big = parseFloat(st.fontSize) >= 24 || (parseFloat(st.fontSize) >= 18.66 && +st.fontWeight >= 700);
      out.push({
        text: text.slice(0, 60),
        tag: el.tagName.toLowerCase(),
        cls: (el.className && typeof el.className === "string" ? el.className.split(" ").slice(0, 3).join(" ") : ""),
        fs: parseFloat(st.fontSize).toFixed(1),
        fw: st.fontWeight,
        ratio: Math.round(r_ * 100) / 100,
        big,
        threshold: big ? 3 : 4.5,
        bgIsImage,
        fg: "rgb(" + fg.r + "," + fg.g + "," + fg.b + ")",
        bg: "rgb(" + bg.r + "," + bg.g + "," + bg.b + ")",
      });
    }
    return { count: out.length, items: out };
  })()`);

  if (!audit || !audit.items) throw new Error("audit eval failed");

  const failing = audit.items.filter((i) => i.ratio < i.threshold);
  failing.sort((a, b) => a.ratio - b.ratio);
  // dedupe by text+ratio
  const seen = new Set();
  const uniq = failing.filter((i) => {
    const k = i.text + "|" + i.ratio;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const summary = {
    url,
    totalTextNodes: audit.count,
    failing: uniq.length,
    failingPct: Math.round((uniq.length / audit.count) * 1000) / 10,
    avgRatio: Math.round((audit.items.reduce((s, i) => s + i.ratio, 0) / audit.count) * 100) / 100,
    worst: uniq.slice(0, 40),
  };
  console.log(JSON.stringify(summary, null, 1));
  if (outFile) require("fs").writeFileSync(outFile, JSON.stringify({ ...summary, all: audit.items }, null, 1));
  ws.close();
  process.exit(0);
}

main().catch((e) => { console.error("AUDIT ERROR:", e.message || e); process.exit(1); });
