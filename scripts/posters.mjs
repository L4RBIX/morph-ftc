// Transparent stills of every mechanism, used as loading and no-WebGL fallbacks.
// Needs the dev server: node scripts/posters.mjs [id ...]
import { chromium } from "@playwright/test";
import sharp from "sharp";
const ALL = ["fixed-shooter", "single-turret", "dual-turret", "adjustable-hood", "roller-intake", "deployable-intake", "flower-intake", "passive-sorting", "active-sorting", "serial-feed", "indexed-feed", "direct-feed", "mecanum", "tank"];
const ids = process.argv.length > 2 ? process.argv.slice(2) : ALL;
const base = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
const one = async (id) => {
  const page = await ctx.newPage();
  await page.goto(`${base}/reference/viewer?${id === "enel" ? "x=8.2&y=4.6&z=8.8&fov=25" : `m=${id}&p=0&c=1`}&bg=none`);
  await page.addStyleTag({ content: "nextjs-portal{display:none}html,body{background:transparent!important}" });
  await page.waitForSelector("canvas");
  await page.waitForTimeout(id === "enel" ? 2000 : 700);
  await sharp(await page.screenshot({ omitBackground: true })).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/posters/${id}.webp`);
  await page.close();
};
for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(one));
await browser.close();
