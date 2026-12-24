// Reference capture: wheel-scrolls a live page and saves screenshots + facts.
// usage: node scripts/probe.mjs <url> <outDir> <w> <h> <steps> [mobile]
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
const [, , url, out, w, h, steps, mobile] = process.argv;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu"] });
const ctx = await browser.newContext({
  viewport: { width: +w, height: +h },
  deviceScaleFactor: 1,
  ...(mobile ? { isMobile: true, hasTouch: true } : {}),
});
const page = await ctx.newPage();
const reqs = [];
page.on("response", (r) => {
  const t = r.headers()["content-type"] || "";
  if (/\.(glb|gltf|ktx2|hdr|exr|bin|drc|woff2?|riv|mp4|webm|json|js)(\?|$)/.test(r.url()))
    reqs.push([r.status(), t.split(";")[0], r.headers()["content-length"] || "", r.url().slice(0, 160)].join(" "));
});
const t0 = Date.now();
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
for (const ms of (process.env.LOADS || "400,1500,3000,6000").split(",").map(Number)) {
  await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
  await page.screenshot({ path: `${out}/load-${ms}.jpg`, type: "jpeg", quality: 70 });
}
const facts = await page.evaluate(() => {
  const seen = new Map();
  for (const el of document.querySelectorAll("h1,h2,h3,p,a,button,span,li")) {
    const t = (el.innerText || "").trim();
    if (!t || t.length > 160 || el.children.length > 3) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    const k = [s.fontFamily.split(",")[0], s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing, s.color].join("|");
    if (!seen.has(k)) seen.set(k, []);
    if (seen.get(k).length < 4) seen.get(k).push(`${el.tagName}@${Math.round(r.x)},${Math.round(r.y + scrollY)} ${t.slice(0, 60)}`);
  }
  return {
    title: document.title,
    height: document.documentElement.scrollHeight,
    bg: getComputedStyle(document.body).backgroundColor,
    canvases: [...document.querySelectorAll("canvas")].map((c) => [c.width, c.height, c.className]),
    libs: ["gsap", "ScrollTrigger", "lenis", "Lenis", "THREE", "__THREE__", "__NEXT_DATA__", "__NUXT__"].filter((k) => k in window).concat(document.documentElement.className),
    type: [...seen.entries()],
    sections: [...document.querySelectorAll("section,main>div,footer,header")].map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName}.${String(e.className).slice(0, 60)} y${Math.round(r.y + scrollY)} h${Math.round(r.height)} ${getComputedStyle(e).position}`; }).slice(0, 50),
  };
});
await page.mouse.move(+w / 2, +h / 2);
const n = +steps;
for (let i = 1; i <= n; i++) {
  const total = Math.max(facts.height - +h, +h * 6);
  const dy = total / n;
  if (mobile) await page.evaluate((d) => window.scrollBy(0, d), dy);
  else for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, dy / 6); await page.waitForTimeout(50); }
  await page.waitForTimeout(600);
  const y = await page.evaluate(() => Math.round(scrollY));
  await page.screenshot({ path: `${out}/s${String(i).padStart(2, "0")}-${y}.jpg`, type: "jpeg", quality: 70 });
}
writeFileSync(`${out}/facts.json`, JSON.stringify({ ...facts, reqs }, null, 1));
console.log(out, facts.title, facts.height, facts.libs, facts.canvases, ((Date.now() - t0) / 1000).toFixed(1) + "s");
await browser.close();
