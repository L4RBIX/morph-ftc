// Memory while moving through the site: node scripts/memory.mjs <base url> <out.json> <route> [route ...]
// Loads one page, then client-side navigates in a loop, so leaks show up as growth between equal visits.
// heap = JS heap after a forced GC. renderer / gpu = resident size of Chrome's own processes.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [base, out, ...routes] = process.argv.slice(2);
const LOOPS = Number(process.env.LOOPS ?? 4);
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--use-angle=metal"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const cdp = await page.context().newCDPSession(page);
const top = await browser.newBrowserCDPSession();
await cdp.send("Performance.enable");
const rss = async () => {
  const { processInfo } = await top.send("SystemInfo.getProcessInfo");
  const list = execFileSync("ps", ["-o", "pid=,rss=", "-p", processInfo.map((p) => p.id).join(",")]).toString();
  const size = Object.fromEntries(list.trim().split("\n").map((l) => l.trim().split(/\s+/).map(Number)));
  const of = (type) => Math.round(processInfo.filter((p) => p.type === type).reduce((a, p) => a + (size[p.id] ?? 0), 0) / 1024);
  return { rendererMb: of("renderer"), gpuMb: of("GPU") };
};
const rows = [];
await page.goto(base + routes[0], { waitUntil: "load" });
for (let loop = 0; loop < LOOPS; loop++) {
  for (const r of routes) {
    // A real link click, so the app router keeps its state the way it does for a visitor.
    await page.evaluate((href) => {
      const a = Object.assign(document.createElement("a"), { href });
      document.body.append(a);
      if (window.next?.router) window.next.router.push(href);
      else a.click();
      a.remove();
    }, r);
    await page.waitForURL((u) => u.pathname + u.search === r, { timeout: 60000 });
    await page.waitForFunction(() => !document.querySelector('[data-state="loading"]'), null, { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await cdp.send("HeapProfiler.collectGarbage");
    const { metrics } = await cdp.send("Performance.getMetrics");
    const heap = metrics.find((m) => m.name === "JSHeapUsedSize").value;
    const row = { loop, route: r, heapMb: +(heap / 1048576).toFixed(1), ...(await rss()), canvases: await page.locator("canvas").count() };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
}
await browser.close();
writeFileSync(out, JSON.stringify({ base, date: new Date().toISOString(), rows }, null, 1));
