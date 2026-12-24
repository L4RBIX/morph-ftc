// Quick screenshots: node scripts/shot.mjs <outDir> <w>x<h> name=url [name=url...]   env WAIT, SCROLL, MOBILE
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const [, , out, size, ...jobs] = process.argv;
const [w, h] = size.split("x").map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(process.env.MOBILE ? { isMobile: true, hasTouch: true } : {}), reducedMotion: process.env.RM ? "reduce" : "no-preference" });
const one = async (job) => {
  const i = job.indexOf("=");
  const name = job.slice(0, i), url = job.slice(i + 1);
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && console.log(name, "console:", m.text().slice(0, 300)));
  page.on("pageerror", (e) => console.log(name, "error:", e.message.slice(0, 300)));
  await page.goto(url.startsWith("http") ? url : `http://localhost:3000${url}`, { waitUntil: "load", timeout: 40000 });
  await page.waitForTimeout(+(process.env.WAIT ?? 1800));
  for (const y of (process.env.SCROLL ?? "0").split(",").map(Number)) {
    if (y) { await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(+(process.env.SETTLE ?? 900)); }
    await page.screenshot({ path: `${out}/${name}${y ? "-" + y : ""}.jpg`, type: "jpeg", quality: 80 });
  }
  await page.close();
};
// Three pages at a time keeps the GPU free for other work on this machine.
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(one));
await browser.close();
