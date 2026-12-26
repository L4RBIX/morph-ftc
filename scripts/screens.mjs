// Pictures for VISUAL_QA_REPORT.md and the README: node scripts/screens.mjs [base]
// Same pages, window sizes and scroll positions as docs/baseline-phase1, so every "before" has its "after".
// Writes docs/screenshots/<window width>/<page>[-<scroll>].jpg. "window" is a 1366 x 768 laptop with the browser's own bars taken off.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const PAGES = {
  home: "/en", robots: "/en/robots", robot: "/en/robots/enel-32717", explore: "/en/explore", arch: "/en/explore/single-turret",
  compare: "/en/compare", "compare-aim": "/en/compare?a=fixed-shooter&b=single-turret", build: "/en/build", lab: "/en/lab", sources: "/en/sources",
  starter: "/en/robots?shelf=starter", archive: "/en/robots?shelf=archive", evolution: "/en/robots/evolution", submit: "/en/submit",
};
const SIZES = [
  [1366, 768, { home: [0, 2300, 3600], arch: [0, 2300, 3600], compare: [0, 2300], robot: [0, 2300], default: [0] }],
  [1920, 1080, { home: [0, 2500], arch: [0, 2500], compare: [0], robots: [0], robot: [0] }],
  [1366, 625, { home: [0, 625], compare: [0], robot: [0], arch: [0] }, "window"],
  [820, 1180, { home: [0, 1180], compare: [0], robots: [0], robot: [0], arch: [0] }],
  [390, 844, { home: [0, 1800], arch: [0, 1800], compare: [0, 1800], default: [0] }],
];
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const problems = [];
const jobs = SIZES.flatMap(([w, h, spots, folder = w]) => Object.entries(PAGES).filter(([n]) => spots[n] ?? spots.default).map(([name, path]) => ({ w, h, folder, name, path, at: spots[name] ?? spots.default })));
async function take({ w, h, folder, name, path, at }) {
  const phone = w < 700;
  const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone });
  page.on("pageerror", (e) => problems.push(`${name} ${w}: ${e.message.slice(0, 200)}`));
  await page.goto(base + path, { waitUntil: "load" });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  if (await page.locator("[data-state]").count()) await page.waitForSelector('[data-state="ready"]', { state: "attached", timeout: 20000 }).catch(() => problems.push(`${name} ${w}: no model`));
  for (const y of at) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `docs/screenshots/${folder}/${name}${y ? `-${y}` : ""}.jpg`, type: "jpeg", quality: 82 });
  }
  const wider = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wider > 0) problems.push(`${name} ${w}: ${wider} px wider than the window`);
  await page.close();
}
for (const { folder } of jobs) mkdirSync(`docs/screenshots/${folder}`, { recursive: true });
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(take));
await browser.close();
console.log(problems.join("\n") || `${jobs.length} pages, no problems`);
