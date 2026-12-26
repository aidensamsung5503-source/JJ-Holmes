/* Visual verify: screenshots (desktop fold/full, mobile) + overflow check.
   Usage: node visual-verify.cjs <url> <outdir> */
const http = require("http");
const fs = require("fs");
const path = require("path");

const url = process.argv[2];
const outdir = process.argv[3] || ".";
if (!url) { console.error("no url"); process.exit(1); }
fs.mkdirSync(outdir, { recursive: true });

function fetchJson(path_) {
  return new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port: 9222, path: path_ }, (r) => {
      let b = "";
      r.on("data", (c) => (b += c));
      r.on("end", () => res(JSON.parse(b)));
    }).on("error", rej);
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  let targets = null;
  for (let i = 0; i < 30; i++) {
    try { targets = await fetchJson("/json"); break; } catch { await sleep(500); }
  }
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise((res) => {
    const i = ++id;
    pending.set(i, (m) => {
      if (m.error) console.error("CDP", method, "error:", JSON.stringify(m.error).slice(0, 300));
      res(m);
    });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  async function evalJs(expr) {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    return r.result && r.result.result ? r.result.result.value : undefined;
  }

  await send("Page.enable");
  const shots = [
    { name: "desktop-fold", w: 1440, h: 900, mobile: false, full: false },
    { name: "desktop-full", w: 1440, h: 900, mobile: false, full: true },
    { name: "mobile-fold", w: 390, h: 844, mobile: true, full: false },
    { name: "mobile-full", w: 390, h: 844, mobile: true, full: true },
  ];
  const results = [];
  for (const s of shots) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: s.w, height: s.h, deviceScaleFactor: 1, mobile: s.mobile,
    });
    await send("Page.navigate", { url: url + "&v=" + Date.now() });
    await sleep(4200);
    // force lazy sections in
    await evalJs(`(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120));
      }
      window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 400));
    })()`);
    const cap = await send("Page.captureScreenshot", {
      format: "jpeg", quality: 72, captureBeyondViewport: !!s.full,
    });
    const file = path.join(outdir, s.name + ".jpg");
    fs.writeFileSync(file, Buffer.from(cap.result.data, "base64"));
    const overflow = await evalJs(`(() => {
      const d = document.documentElement;
      const over = d.scrollWidth - d.clientWidth;
      let worst = null;
      if (over > 2) {
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.right > d.clientWidth + 2 && r.width > 30) {
            if (!worst || r.right > worst.right) worst = { right: r.right, cls: (el.className || "").toString().slice(0, 60), tag: el.tagName };
          }
        }
      }
      return { over, worst };
    })()`);
    results.push({ name: s.name, file, overflow });
  }
  console.log(JSON.stringify(results, null, 1));
  process.exit(0);
}
main().catch((e) => { console.error("VERIFY ERROR:", e.message || e); process.exit(1); });
