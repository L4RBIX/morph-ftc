// Measures the production build: node scripts/perf.mjs [base] [fast|slow|soft]   Adds to docs/performance.json
//   fast  this computer as it is
//   slow  a stand-in for a school laptop: processor slowed 4 times, 10 Mbit/s, 40 ms. The graphics chip is not slowed.
//   soft  the worst case: no graphics chip, the processor draws every pixel (SwiftShader), 1366 x 768. MORPH shows
//         photographs there and asks first, so this measures the visitor who switches 3D on anyway.
// Chrome's Energy Saver holds every page, even an empty one, at 30 frames a second on a low battery, so it is off in the
// throwaway profile used here.
// ONLY="home,lab" measures those pages, OUT=<file> writes elsewhere. Both are for putting an older version next to this one.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg, tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000", mode = process.argv[3] ?? "fast", file = process.env.OUT ?? "docs/performance.json", only = process.env.ONLY?.split(",");
const PAGES = [
  ["home", "/en"], ["robots", "/en/robots"], ["robot", "/en/robots/enel-32717"], ["mechanism", "/en/explore/single-turret"],
  ["compare robots", "/en/compare?q=robots&a=enel-32717&b=vespa-19705"], ["compare principles", "/en/compare?q=sorting&a=passive-sorting&b=active-sorting"],
  ["build", "/en/build"], ["lab", "/en/lab"], ["sources", "/en/sources"],
];
const STAGE = ["home", "robot", "mechanism", "compare robots", "compare principles"];
// Keep the historical suite unchanged for before/after comparisons.
if (process.env.PHASE3) {
  const advanced = [
    ["compliant", "/en/explore/soft-wheels"],
    ["continuous", "/en/explore/endless-turret"],
    ["compare gaps", "/en/compare?q=shooter&a=adjustable-gap&b=soft-wheels&set.ball=1"],
  ];
  PAGES.push(...advanced);
  STAGE.push(...advanced.map(([name]) => name));
}
if (process.env.FIDELITY) {
  const subjects = ["adjustable-hood", "fixed-hood", "soft-wheels", "adjustable-gap", "floating-wheel", "twin-wheels", "endless-turret", "catapult"];
  PAGES.push(...subjects.map(id => [id, "/en/explore/" + id]));
  STAGE.push(...subjects);
}
const kb = (n) => Math.round(n / 1024);
const out = {}, before = loadavg()[0];
const soft = mode === "soft", slow = mode === "slow";
const profile = mkdtempSync(join(tmpdir(), "morph-perf-"));
writeFileSync(join(profile, "Local State"), JSON.stringify({ performance_tuning: { battery_saver_mode: { state: 0 } } }));
const ctx = await chromium.launchPersistentContext(profile, {
  channel: "chrome",
  args: soft ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--use-angle=metal"],
  viewport: slow || soft ? { width: 1366, height: 768 } : { width: 1440, height: 900 },
  deviceScaleFactor: slow || soft ? 1 : 2,
});
for (const [name, path] of PAGES.filter(([n]) => (only ? only.includes(n) : !soft || ["home", "robot", "compare robots"].includes(n)))) {
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache"); // every page is a first visit
  if (slow) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 5e6 / 8 });
  }
  const kind = {}, bytes = { script: 0, model: 0, font: 0, image: 0, other: 0 };
  cdp.on("Network.responseReceived", (e) => (kind[e.requestId] = /\.glb/.test(e.response.url) ? "model" : { Script: "script", Font: "font", Image: "image" }[e.type] ?? "other"));
  cdp.on("Network.loadingFinished", (e) => (bytes[kind[e.requestId] ?? "other"] += e.encodedDataLength));
  if (soft) await page.addInitScript(() => sessionStorage.setItem("morph-3d", "on"));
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
  const t0 = Date.now(), has3d = STAGE.includes(name);
  await page.goto(base + path, { waitUntil: "load" });
  const first = bytes.script;
  // On the home page a photograph stands in front until the first scroll; "ready" means the model behind it can take over.
  if (has3d) await page.waitForSelector('[data-state="ready"]', { state: "attached" });
  if (process.env.FIDELITY && path === "/en/explore/" + name) {
    const label = "The principle, drawn";
    const button = page.getByRole("button", { name: label, exact: true });
    const select = page.locator("select").filter({ has: page.locator("option", { hasText: label }) });
    if (await button.count()) await button.click();
    if (await select.count()) await select.selectOption({ label });
    await page.locator('[data-state="ready"] canvas').first().waitFor();
  }
  const readyMs = has3d ? Date.now() - t0 : null;
  if (name.startsWith("compare")) await page.waitForFunction(() => document.querySelectorAll('[data-state="ready"]').length > 1);
  await page.waitForTimeout(1500);
  const idle0 = await page.evaluate(() => window.__m.draws);
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => window.__m);
  // scriptFirst: before the page has loaded. The rest is the 3D code and pages behind the menu, fetched in the background.
  const row = { readyMs, lcpMs: Math.round(m.lcp), cls: +m.cls.toFixed(3), blockingMs: Math.round(m.long), kb: { scriptFirst: kb(first), ...Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, kb(v)])) }, idleDrawCalls: m.draws - idle0 };
  // Frame pacing while something moves.
  if (has3d) {
    if (name !== "home") await page.getByRole("button", { name: "Play", exact: true }).first().click();
    row.motion = await page.evaluate((home) => new Promise((done) => {
      const d = [], d0 = window.__m.draws; let last = performance.now(); const start = last;
      const step = (t) => { d.push(t - last); last = t;
        if (home) scrollTo({ top: ((t - start) / 4000) * innerHeight * 6, behavior: "instant" });
        if (t - start < 4000) requestAnimationFrame(step);
        else { d.sort((a, b) => a - b); done({ medianFps: Math.round(1000 / d[d.length >> 1]), p95FrameMs: +d[Math.floor(d.length * 0.95)].toFixed(1), frames: d.length, drawCallsPerFrame: Math.round((window.__m.draws - d0) / d.length) }); } };
      requestAnimationFrame(step);
    }), name === "home");
  }
  out[name] = row;
  await page.close();
}
await ctx.close();
const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const power = execFileSync("pmset", ["-g", "batt"]).toString().includes("AC Power") ? "mains" : "battery";
writeFileSync(file, JSON.stringify({ ...all, [mode]: { date: new Date().toISOString(), power, loadBefore: +before.toFixed(1), pages: out } }, null, 1) + "\n");
console.table(Object.fromEntries(Object.entries(out).map(([k, r]) => [k, { ready: r.readyMs, lcp: r.lcpMs, cls: r.cls, first: r.kb.scriptFirst, script: r.kb.script, model: r.kb.model, image: r.kb.image, idle: r.idleDrawCalls, fps: r.motion?.medianFps, p95: r.motion?.p95FrameMs, draws: r.motion?.drawCallsPerFrame }])));
