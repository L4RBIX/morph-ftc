// Transparent stills of every mechanism, used as loading and no-WebGL fallbacks.
// Needs the dev server: node scripts/posters.mjs [id ...]
import { chromium } from "@playwright/test";
import sharp from "sharp";
const ALL = ["fixed-shooter", "single-turret", "dual-turret", "adjustable-hood", "roller-intake", "deployable-intake", "flower-intake", "passive-sorting", "active-sorting", "serial-feed", "indexed-feed", "direct-feed", "mecanum", "tank", "enel", "og"];
const ids = process.argv.length > 2 ? process.argv.slice(2) : ALL;
const base = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
const share = async () => {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(`${base}/en`);
  await page.addStyleTag({ content: "nextjs-portal,header,[class*=hero]{display:none!important}" });
  await page.waitForSelector('[data-state="ready"]');
  await page.waitForTimeout(1200);
  await sharp(await page.screenshot()).jpeg({ quality: 84 }).toFile("public/og.jpg");
  await page.close();
};
const one = async (id) => {
  if (id === "og") return share();
  const page = await ctx.newPage();
  await page.goto(`${base}/reference/viewer?${id === "enel" ? "x=8.4&y=2.3&z=7.6&ty=1.62&fov=25" : `m=${id}&p=0&c=1`}&bg=none`);
  await page.addStyleTag({ content: "nextjs-portal{display:none}html,body{background:transparent!important}" });
  await page.waitForSelector("canvas");
  await page.waitForTimeout(id === "enel" ? 2000 : 700);
  await sharp(await page.screenshot({ omitBackground: true })).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/posters/${id}.webp`);
  await page.close();
};
for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(one));
await browser.close();
