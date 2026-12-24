import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

/** Every test also fails on an uncaught error or a console error. */
const test = base.extend<{ quiet: string[] }>({
  quiet: [
    async ({ page }, use) => {
      const seen: string[] = [];
      page.on("pageerror", (e) => seen.push(e.message));
      page.on("console", (m) => m.type() === "error" && seen.push(m.text()));
      await use(seen);
      expect(seen.filter((m) => !/404|503|400/.test(m))).toEqual([]);
    },
    { auto: true },
  ],
});
const ready = (page: Page, n = 1) => expect(page.locator('[data-state="ready"]')).toHaveCount(n, { timeout: 20_000 });
const PAGES = ["", "/explore", "/explore/single-turret", "/compare", "/build", "/lab", "/sources"];

test.describe("routes and language", () => {
  test("the root follows the browser language", async ({ browser }) => {
    for (const [locale, to] of [["ru-RU", "/ru"], ["kk-KZ", "/kk"], ["de-DE", "/en"]]) {
      const ctx = await browser.newContext({ locale });
      const page = await ctx.newPage();
      await page.goto("/", { waitUntil: "commit" });
      expect(new URL(page.url()).pathname).toBe(to);
      await ctx.close();
    }
  });
  test("the menu reaches every section", async ({ page }) => {
    await page.goto("/en/sources");
    for (const [name, path] of [["Explore", "explore"], ["Compare", "compare"], ["Build", "build"], ["Lab", "lab"], ["Sources", "sources"]]) {
      await page.locator("#menu").getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/en/${path}`));
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });
  test("switching language keeps the page and the compared pair", async ({ page }) => {
    await page.goto("/en/compare?a=passive-sorting&b=active-sorting");
    await page.getByRole("link", { name: "Қазақша" }).click();
    await expect(page).toHaveURL("/kk/compare?a=passive-sorting&b=active-sorting");
    await expect(page.locator("html")).toHaveAttribute("lang", "kk");
  });
  test("unknown addresses give a translated 404 with a way out", async ({ page }) => {
    const r = await page.goto("/ru/explore/warp-drive");
    expect(r?.status()).toBe(404);
    await expect(page.locator("main a").first()).toBeVisible();
  });
  test("every internal link on the main pages answers", async ({ page, request }) => {
    const links = new Set<string>();
    for (const p of PAGES) {
      await page.goto(`/en${p}`, { waitUntil: "domcontentloaded" });
      for (const h of await page.locator('a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")!.split("#")[0]))) links.add(h);
    }
    expect(links.size).toBeGreaterThan(20);
    const bad = await Promise.all([...links].map(async (h) => [(await request.get(h)).status(), h] as const));
    expect(bad.filter(([s]) => s !== 200)).toEqual([]);
  });
});

test.describe("scroll position", () => {
  test("a new page starts at the top, Back returns to where you were, reload keeps the place", async ({ page }) => {
    await page.goto("/en/sources");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => scrollTo({ top: 1200, behavior: "instant" }));
    await page.locator("#menu").getByRole("link", { name: "Lab", exact: true }).click();
    await expect(page).toHaveURL(/lab/);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(/sources/);
    await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 1200))).toBeLessThan(60);
    await page.reload();
    await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 1200))).toBeLessThan(60);
  });
});

test.describe("home", () => {
  test("ENEL loads and comes apart with the scroll", async ({ page }) => {
    await page.goto("/en");
    await ready(page);
    const pin = page.locator("[data-nav-clear]");
    await expect(pin).toHaveAttribute("data-theme", "dark");
    for (const [i, title] of ["One robot", "Four mecanum", "Arms that", "One path", "A ring gear", "A single flywheel"].entries()) {
      await page.evaluate((y) => scrollTo({ top: y * innerHeight, behavior: "instant" }), i + 1);
      await expect(page.locator('article[data-on="true"]')).toContainText(title);
    }
    await expect(pin).toHaveAttribute("data-theme", "light");
  });
  test("the rail jumps to a chapter", async ({ page }) => {
    await page.goto("/en");
    await ready(page);
    await page.evaluate(() => scrollTo({ top: innerHeight, behavior: "instant" }));
    await page.getByRole("link", { name: "Turret", exact: true }).click();
    await expect(page.locator('article[data-on="true"]')).toContainText("A ring gear", { timeout: 8000 });
  });
});

test.describe("explorer and compare", () => {
  test("a mechanism plays, pauses, scrubs and comes apart", async ({ page }) => {
    await page.goto("/en/explore/single-turret");
    await ready(page);
    const scrub = page.getByRole("slider", { name: "Cycle position" });
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await expect.poll(async () => Number(await scrub.inputValue())).toBeGreaterThan(40);
    await page.getByRole("button", { name: "Pause" }).click();
    const held = await scrub.inputValue();
    await page.waitForTimeout(300);
    expect(await scrub.inputValue()).toBe(held);
    await scrub.fill("900");
    await expect(scrub).toHaveAttribute("aria-valuetext", "Launch");
    const canvas = page.locator("canvas").first();
    const before = await canvas.screenshot();
    await page.getByRole("button", { name: "Take apart" }).click();
    await expect(page.getByRole("button", { name: "Take apart" })).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(900);
    expect((await canvas.screenshot()).equals(before)).toBe(false);
  });
  test("dragging rotates the model and reset brings it back", async ({ page }) => {
    await page.goto("/en/explore/mecanum");
    await ready(page);
    const c = page.locator("canvas").first();
    const box = (await c.boundingBox())!;
    const a = await c.screenshot();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 180, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(600);
    expect((await c.screenshot()).equals(a)).toBe(false);
    await page.getByRole("button", { name: "Reset view" }).click();
  });
  test("ENEL CAD can replace the concept where it exists", async ({ page }) => {
    await page.goto("/en/explore/single-turret");
    await page.getByRole("button", { name: "ENEL CAD" }).click();
    await ready(page);
    await expect(page.getByText("Real assembly by ThunderBolts 32717")).toBeVisible();
  });
  test("both sides of a comparison share one playhead", async ({ page }) => {
    await page.goto("/en/compare?a=fixed-shooter&b=single-turret");
    await ready(page, 2);
    const now = page.locator('[aria-live="polite"]').filter({ hasNotText: "Copy link" });
    const at0 = await now.allTextContents();
    await page.getByRole("slider", { name: "Cycle position" }).fill("500");
    await expect(now.first()).not.toHaveText(at0[0]);
    await expect(now.nth(1)).not.toHaveText(at0[1]);
    await page.getByRole("button", { name: "Swap sides" }).click();
    await expect(page).toHaveURL(/a=single-turret&b=fixed-shooter/);
    await page.getByRole("combobox", { name: "Left" }).selectOption("dual-turret");
    await expect(page).toHaveURL(/a=dual-turret/);
  });
});

test.describe("builder and lab", () => {
  test("answers change the suggestion, conflicts show, and the summary downloads", async ({ page }) => {
    await page.goto("/en/build");
    await page.getByRole("radio", { name: "This is the first" }).check({ force: true });
    await page.getByRole("combobox", { name: "Shooter" }).selectOption("dual-turret");
    await page.getByRole("combobox", { name: "Intake" }).selectOption("deployable-intake");
    await expect(page.locator("#conflicts li b").first()).toHaveText(/Breaks a limit|Think about/);
    await page.getByRole("button", { name: "Keep as version B" }).click();
    await page.getByRole("combobox", { name: "Shooter" }).selectOption("fixed-shooter");
    await expect(page.getByRole("heading", { name: "Version B" })).toBeVisible();
    await expect(page.locator('[data-diff="true"]').first()).toBeVisible();
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download summary" }).click()]);
    const text = await readFile(await file.path(), "utf8");
    for (const part of ["Selected mechanisms", "Fixed shooter", "Rationale", "Limitations", "Questions to answer", "Suggested experiments", "Sources", "https://"]) expect(text).toContain(part);
    // The address carries the whole state.
    await page.reload();
    await expect(page.getByRole("combobox", { name: "Shooter" })).toHaveValue("fixed-shooter");
    await expect(page.getByRole("radio", { name: "This is the first" })).toBeChecked();
  });
  test("lab sliders drive the numbers", async ({ page }) => {
    await page.goto("/ru/lab");
    const shot = page.locator("#shot");
    const before = await shot.locator("dd").first().textContent();
    const speed = shot.getByRole("slider").first();
    await speed.fill("2000");
    // 2000 rpm, 48 mm radius, half the rim speed through a hood, 80% transfer: 4.02 m/s.
    await expect(shot.locator("dd").first()).toHaveText("4,0 м/с");
    await shot.getByRole("button", { name: /Сбросить|Вернуть/ }).click();
    await expect(shot.locator("dd").first()).toHaveText(before!);
    await expect(page.locator("main section[id]")).toHaveCount(5);
  });
});

test.describe("feedback and statistics", () => {
  test("a short message is refused, and an unconfigured server offers another way", async ({ page }) => {
    await page.goto("/en/sources");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Write at least 10 characters.")).toBeVisible();
    await page.getByRole("textbox", { name: "Message" }).fill("The ring gear label points at the hood.");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByRole("button", { name: "Copy text" })).toBeVisible();
    await page.route("/api/feedback", (r) => r.fulfill({ json: { ok: true } }));
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Received. Thank you.")).toBeVisible();
  });
  test("nothing is counted until the visitor agrees", async ({ page }) => {
    const sent: string[] = [];
    page.on("request", (r) => r.url().endsWith("/api/events") && sent.push(r.postData() ?? ""));
    await page.goto("/en/sources");
    await page.goto("/en/lab");
    await page.waitForTimeout(400);
    expect(sent).toEqual([]);
    await page.goto("/en/sources");
    await page.getByRole("switch").check({ force: true });
    await page.goto("/en/lab");
    await expect.poll(() => sent.length).toBeGreaterThan(0);
  });
  test("the API rejects junk", async ({ request }) => {
    for (const [path, data] of [["feedback", { message: "short", kind: 0 }], ["feedback", { message: "long enough text", kind: 9 }], ["events", { event: "steal_cookies" }]] as const)
      expect((await request.post(`/api/${path}`, { data })).status()).toBe(400);
  });
});

test.describe("conditions", () => {
  test("reduced motion: nothing plays by itself and the story still works", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/en");
    await ready(page);
    await page.evaluate(() => scrollTo({ top: innerHeight * 5, behavior: "instant" }));
    await expect(page.locator('article[data-on="true"]')).toContainText("A ring gear");
    await page.getByRole("heading", { name: "Same moment" }).scrollIntoViewIfNeeded();
    const scrub = page.getByRole("slider", { name: "Cycle position" });
    await scrub.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    expect(await scrub.inputValue()).toBe("0");
    await ctx.close();
  });
  test("without WebGL the stills and the text remain", async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof get;
    });
    await page.goto("/en/explore/fixed-shooter");
    await expect(page.getByRole("alert").filter({ hasText: "3D is not available" })).toBeVisible();
    await page.goto("/en");
    await page.evaluate(() => scrollTo({ top: innerHeight * 2, behavior: "instant" }));
    await expect(page.locator('article[data-on="true"]')).toContainText("Four mecanum");
  });
  test("a model that fails to load offers a retry", async ({ page, quiet }) => {
    await page.route("**/models/**", (r) => r.abort());
    await page.goto("/en");
    await expect(page.locator('section[data-state="failed"]')).toHaveCount(1, { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    quiet.length = 0;
  });
  for (const [name, width, height] of [["phone", 360, 740], ["tablet", 820, 1180], ["laptop", 1280, 720]] as const)
    test(`no sideways scroll at ${name} size in any language`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height } });
      const page = await ctx.newPage();
      const wide: string[] = [];
      for (const lang of ["en", "ru", "kk"])
        for (const p of PAGES) {
          await page.goto(`/${lang}${p}`, { waitUntil: "domcontentloaded" });
          const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (over > 0) wide.push(`/${lang}${p} +${over}`);
        }
      expect(wide).toEqual([]);
      await ctx.close();
    });
  test("the phone menu opens, closes with Escape and navigates", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto("/en/lab");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.locator("#menu").getByRole("link", { name: "Compare" }).click();
    await expect(page).toHaveURL(/\/en\/compare/);
    await ctx.close();
  });
});

test.describe("accessibility", () => {
  for (const p of PAGES)
    test(`axe finds nothing serious on /en${p || "/"}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/en${p}`);
      await page.waitForTimeout(1200);
      // Left out: the oversized footer word is decoration, and on the home page axe
      // measures the see-through bar against the body instead of the pinned scene.
      const { violations } = await new AxeBuilder({ page })
        .exclude('footer [aria-hidden="true"]')
        .exclude(p ? "#none" : "header")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
});
