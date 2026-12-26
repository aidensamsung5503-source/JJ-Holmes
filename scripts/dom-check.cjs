/* DOM spot-check: theme, layout, stats band, button colors. */
const http = require("http");
function fj(p) {
  return new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port: 9222, path: p }, (r) => {
      let b = "";
      r.on("data", (c) => (b += c));
      r.on("end", () => res(JSON.parse(b)));
    }).on("error", rej);
  });
}
(async () => {
  const t = (await fj("/json")).find((x) => x.type === "page");
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const p = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); }
  };
  const send = (me, pa = {}) => new Promise((r) => { const i = ++id; p.set(i, r); ws.send(JSON.stringify({ id: i, method: me, params: pa })); });
  await send("Page.enable");
  await send("Page.navigate", { url: "http://localhost:4173/JJ-Holmes/?site=1&preview=1984&layout=bento" });
  await new Promise((r) => setTimeout(r, 4200));
  const r = await send("Runtime.evaluate", {
    expression: `(() => {
      const body = document.body.innerText;
      const stats = [...document.querySelectorAll('[data-stat-cell]')].map((c) => (c.innerText || '').replace(/\\n/g, ' | '));
      const btn = document.querySelector('.btn-primary');
      const bs = btn ? getComputedStyle(btn) : null;
      const pill = document.querySelector('[data-active-nav], .bg-primary');
      return {
        theme: document.documentElement.dataset.theme,
        layout: document.documentElement.dataset.layout,
        has9700: body.includes('9,700'),
        statsBand: stats,
        btnBg: bs ? bs.backgroundColor : null,
        btnColor: bs ? bs.color : null,
        marqueeColor: (() => { const m = document.querySelector('.border-t ul li'); return m ? getComputedStyle(m).color : null; })(),
      };
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  console.log(JSON.stringify(r.result.result.value, null, 1));
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
