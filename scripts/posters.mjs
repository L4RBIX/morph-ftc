// Transparent stills of every mechanism for the Mechanisms page, and the loading stills of the concept models.
// Needs a dev server: BASE=http://localhost:3000 node scripts/posters.mjs [<id> | index:<id> | og ...]
//   <id>        public/posters/<id>.webp         the concept model as its own page frames it
//   index:<id>  public/posters/index/<id>.webp   for the Mechanisms page: on a real robot where there is one
//   og          public/og.jpg                    the picture other sites show for a link to MORPH
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const CONCEPT = ["endless-turret", "soft-wheels", "fixed-hood", "adjustable-gap", "floating-wheel", "twin-wheels", "catapult", "fixed-shooter", "single-turret", "dual-turret", "adjustable-hood", "roller-intake", "deployable-intake", "flower-intake", "passive-sorting", "active-sorting", "serial-feed", "indexed-feed", "direct-feed", "mecanum", "tank", "swerve"];
/** Moment of the five stages at which a real robot says most. Mechanisms with an inspection bench are not here: see src/content/inspection.ts. */
const REAL = { "fixed-shooter": 0.05, "single-turret": 0.5, "roller-intake": 0.46, "deployable-intake": 0.3, "flower-intake": 0.05, "passive-sorting": 0.5, "active-sorting": 0.5, "serial-feed": 0.5, "indexed-feed": 0.5, "direct-feed": 0.5, mecanum: 0, tank: 0, swerve: 0 };
const jobs = process.argv.length > 2 ? process.argv.slice(2) : [...CONCEPT, ...CONCEPT.map((id) => `index:${id}`), "og"];
const base = process.env.BASE ?? "http://localhost:3000";
mkdirSync("public/posters/index", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });

/** Floor shadow and floor lines are wider than the picture. Let them run out before the edge; the model itself stays. */
async function soften(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, reach = 0.12 * w;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [r, g, b, a] = data.subarray(i, i + 4);
      const shadow = a < 250 && Math.max(r, g, b) <= 40, line = a < 130 && Math.abs(r - 141) < 16 && Math.abs(g - 140) < 16 && Math.abs(b - 135) < 16;
      if (!a || !(shadow || line)) continue;
      const t = Math.min(1, Math.min(x, w - 1 - x, y, h - 1 - y) / reach);
      data[i + 3] *= t * t * (3 - 2 * t);
    }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } });
}

async function shoot(url, file, scale, settle) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: scale });
  await page.goto(`${base}/reference/viewer?${url}`);
  await page.addStyleTag({ content: "nextjs-portal{display:none}html,body{background:transparent!important}" });
  await page.waitForSelector('[data-state="ready"] canvas', { timeout: 20000 });
  await page.waitForTimeout(settle);
  await (await soften(await page.screenshot({ omitBackground: true }))).webp({ quality: 82, alphaQuality: 90 }).toFile(file);
  await page.close();
}
async function share() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${base}/en`);
  await page.addStyleTag({ content: "nextjs-portal,header{display:none!important}" });
  await page.waitForTimeout(2500);
  await sharp(await page.screenshot()).jpeg({ quality: 86 }).toFile("public/og.jpg");
  await page.close();
}
const one = (job) => {
  if (job === "og") return share();
  if (!job.startsWith("index:")) return shoot(`m=${job}&p=0&c=1&bg=none`, `public/posters/${job}.webp`, 1, 700);
  const id = job.slice(6), file = `public/posters/index/${id}.webp`;
  return id in REAL ? shoot(`real=1&whole=1&m=${id}&p=${REAL[id]}&c=1&bg=none`, file, 4 / 3, 1600) : shoot(`m=${id}&p=0&c=0&bg=none&scale=1`, file, 4 / 3, 900);
};
// Two at a time: each one holds a GPU context.
for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(one));
await browser.close();
