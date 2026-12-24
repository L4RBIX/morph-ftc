// Measures the production build: node scripts/perf.mjs [base]   Writes docs/performance.json
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const kb = (n) => Math.round(n / 1024);
const out = {};
for (const [name, path] of [["home", "/en"], ["architecture", "/en/explore/single-turret"], ["compare", "/en/compare"], ["lab", "/en/lab"], ["sources", "/en/sources"]]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  const kind = {}, bytes = { script: 0, model: 0, font: 0, image: 0, other: 0 };
  cdp.on("Network.responseReceived", (e) => (kind[e.requestId] = /\.glb/.test(e.response.url) ? "model" : { Script: "script", Font: "font", Image: "image" }[e.type] ?? "other"));
  cdp.on("Network.loadingFinished", (e) => (bytes[kind[e.requestId] ?? "other"] += e.encodedDataLength));
  await page.addInitScript(() => {
    window.__m = { lcp: 0, cls: 0, draws: 0, long: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__m.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__m.cls += e.value))).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__m.long += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
    for (const k of ["drawElements", "drawArrays", "drawElementsInstanced"]) {
      const f = WebGL2RenderingContext.prototype[k];
      WebGL2RenderingContext.prototype[k] = function (...a) { window.__m.draws++; return f.apply(this, a); };
    }
  });
  const t0 = Date.now();
  await page.goto(base + path, { waitUntil: "load" });
  const has3d = ["home", "architecture", "compare"].includes(name);
  if (has3d) await page.waitForSelector('[data-state="ready"]');
  const readyMs = has3d ? Date.now() - t0 : null;
  await page.waitForTimeout(2500);
  const idle0 = await page.evaluate(() => window.__m.draws);
  await page.waitForTimeout(2000);
  const m = await page.evaluate(() => window.__m);
  const row = { readyMs, lcpMs: Math.round(m.lcp), cls: +m.cls.toFixed(3), blockingMs: Math.round(m.long), kb: Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, kb(v)])), idleDrawCallsIn2s: m.draws - idle0 };
  // Frame pacing while something moves.
  if (has3d) {
    if (name !== "home") await page.getByRole("button", { name: "Play", exact: true }).click();
    row.motion = await page.evaluate((home) => new Promise((done) => {
      const d = []; let last = performance.now(); const start = last;
      const step = (t) => { d.push(t - last); last = t;
        if (home) scrollTo({ top: ((t - start) / 5000) * innerHeight * 6, behavior: "instant" });
        if (t - start < 5000) requestAnimationFrame(step);
        else { d.sort((a, b) => a - b); done({ medianFps: Math.round(1000 / d[d.length >> 1]), p95FrameMs: +d[Math.floor(d.length * 0.95)].toFixed(1), frames: d.length }); } };
      requestAnimationFrame(step);
    }), name === "home");
  }
  out[name] = row;
  await ctx.close();
}
await browser.close();
writeFileSync("docs/performance.json", JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out));
