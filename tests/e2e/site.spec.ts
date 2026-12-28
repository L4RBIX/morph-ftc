import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Browser, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

/** Machines without a graphics chip start with still images. There the tests ask for 3D the way a visitor would. */
const CHIP = process.platform === "darwin" && !process.env.SOFT;

/** Every test also fails on an uncaught error or a console error. */
const test = base.extend<{ quiet: string[] }, { browser: Browser }>({
  browser: [
    async ({ browser }, use) => {
      if (!CHIP) {
        const make = browser.newContext.bind(browser);
        browser.newContext = async (options) => {
          const context = await make(options);
          await context.addInitScript(() => sessionStorage.setItem("morph-3d", "on"));
          return context;
        };
      }
      await use(browser);
    },
    { scope: "worker" },
  ],
  quiet: [
    async ({ page }, use) => {
      const seen: string[] = [];
      page.on("pageerror", (e) => seen.push(e.stack ?? e.message));
      page.on("console", (m) => m.type() === "error" && seen.push(m.text()));
      await use(seen);
      expect(seen.filter((m) => !/404|503|400/.test(m))).toEqual([]);
    },
    { auto: true },
  ],
});
const ready = (page: Page, n = 1) => expect(page.locator('[data-state="ready"]')).toHaveCount(n, { timeout: 20_000 });
const PAGES = ["", "/robots", "/robots/enel-32717", "/robots/vespa-19705", "/explore", "/explore/single-turret", "/compare", "/build", "/lab", "/sources", "/submit", "/robots/evolution"];
/** Every robot with a model on the site. */
const ROBOTS = readdirSync("public/robots");
/** Two stills of a scene differ in more than a stray pixel. */
const changed = async (page: Page, before: Buffer) => expect.poll(async () => (await page.locator("canvas").first().screenshot()).equals(before)).toBe(false);

test.describe("home in every window", () => {
  // Where the robot ends inside its photograph, from 0 to 1.
  const [left, top, , bottom] = JSON.parse(readFileSync("src/content/robots/facts.json", "utf8"))["enel-32717"].outline.front as number[];
  // Laptops with the browser's own bars taken off, tablets both ways up, phones both ways up.
  const WINDOWS = [[1920, 1080], [1440, 900], [1366, 625], [1280, 600], [1180, 820], [1024, 768], [1000, 900], [1024, 1366], [820, 1180], [768, 1024], [600, 960], [390, 844], [844, 340], [667, 320]];
  for (const lang of ["en", "ru", "kk"])
    test(`the robot leaves the headline and the words readable, ${lang}`, async ({ page }) => {
      await page.goto(`/${lang}`);
      await page.evaluate(() => document.fonts.ready);
      for (const [width, height] of WINDOWS) {
        await page.setViewportSize({ width, height });
        const at = await page.evaluate(() => {
          const ink = (e: Element) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            const { left, top, right, bottom } = range.getBoundingClientRect();
            return { left, top, right, bottom };
          };
          const h1 = document.querySelector("h1")!;
          const photo = h1.nextElementSibling!.getBoundingClientRect();
          return {
            size: parseFloat(getComputedStyle(h1).fontSize),
            head: { right: Math.max(...[...h1.children].map((x) => ink(x).right)), bottom: h1.getBoundingClientRect().bottom },
            words: ink(document.querySelector("section a.btn")!.previousElementSibling!),
            photo: { left: photo.left, top: photo.top, width: photo.width, height: photo.height },
          };
        });
        const robot = { left: at.photo.left + left * at.photo.width, top: at.photo.top + top * at.photo.height, bottom: at.photo.top + bottom * at.photo.height };
        const where = `${width} x ${height}`;
        if (height > width) {
          expect(robot.top, `${where}: robot under the headline`).toBeGreaterThanOrEqual(at.head.bottom);
          expect(at.words.top, `${where}: words under the robot`).toBeGreaterThanOrEqual(robot.bottom);
        } else {
          // Side by side on a phone, a touch at the foot of the letters on anything larger.
          if (height < 480) expect(robot.left, `${where}: robot beside the headline`).toBeGreaterThanOrEqual(at.head.right);
          else expect(at.head.bottom - robot.top, `${where}: robot over the headline`).toBeLessThanOrEqual(0.25 * at.size);
          expect(robot.left, `${where}: robot beside the words`).toBeGreaterThanOrEqual(at.words.right);
          expect(at.words.top, `${where}: words under the headline`).toBeGreaterThanOrEqual(at.head.bottom);
        }
      }
    });
});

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
    for (const [name, path] of [["Robots", "robots"], ["Mechanisms", "explore"], ["Compare", "compare"], ["Build", "build"], ["Lab", "lab"], ["Sources", "sources"]]) {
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
  test("the photograph hands over to the live robot, which comes apart with the scroll", async ({ page }) => {
    await page.goto("/en");
    await ready(page);
    const pin = page.locator("[data-nav-clear]");
    await expect(pin).toHaveAttribute("data-theme", "dark");
    for (const [i, title] of ["One robot", "Four mecanum", "Arms that", "One path", "A ring gear", "A single flywheel"].entries()) {
      await page.evaluate((y) => scrollTo({ top: y * innerHeight, behavior: "instant" }), i + 1);
      await expect(page.locator('article[data-on="true"]')).toContainText(title);
    }
    await expect(pin).toHaveAttribute("data-theme", "light");
    await expect(page.locator('section[data-live="true"]')).toHaveCount(1);
  });
  test("the rail jumps to a chapter", async ({ page }) => {
    await page.goto("/en");
    await ready(page);
    await page.evaluate(() => scrollTo({ top: innerHeight * 2, behavior: "instant" }));
    await expect(page.locator('article[data-on="true"]')).toContainText("Four mecanum");
    await page.locator("nav").getByRole("link", { name: "Turret", exact: true }).click();
    await expect(page.locator('article[data-on="true"]')).toContainText("A ring gear", { timeout: 8000 });
  });
});

test.describe("submit a robot", () => {
  const fill = async (page: Page) => {
    await page.getByLabel("Team name").fill("Test Team");
    await page.getByLabel("Team number").fill("1x2");
    await page.getByLabel("City and country").fill("Somewhere");
    await page.getByLabel(/^Team email/).fill("team@example.test");
    await page.getByLabel("Robot name").fill("Tester");
    await page.getByLabel("Link to the CAD").fill("https://example.test/cad");
    await page.getByLabel(/^How does it collect/).fill("It collects, stores and throws one ball at a time.");
  };
  test("says what is missing and keeps the draft, but never the permission", async ({ page }) => {
    await page.goto("/en/submit");
    await fill(page);
    await expect(page.getByLabel("Team number")).toHaveValue("12");
    await page.getByLabel(/^A coach or mentor/).check();
    await page.getByRole("button", { name: "Send the robot" }).click();
    await expect(page.getByText("Fields to check: 2")).toBeVisible();
    await expect(page.getByRole("radio", { name: /^Show our robot in 3D/ })).toBeFocused();
    await page.reload();
    await expect(page.getByLabel("Robot name")).toHaveValue("Tester");
    await expect(page.getByLabel(/^A coach or mentor/)).not.toBeChecked();
  });
  test("asks for terms only when the model may be shown, and offers the text if the server cannot take it", async ({ page }) => {
    let sent: Record<string, unknown> = {};
    await page.route("**/api/submit", (r) => ((sent = r.request().postDataJSON()), r.fulfill({ status: 503, json: { error: "unavailable" } })));
    await page.goto("/en/submit");
    await fill(page);
    await page.getByRole("radio", { name: /^Only describe it/ }).check();
    await expect(page.getByLabel("On what terms?")).toHaveCount(0);
    await page.getByRole("radio", { name: /^Show our robot in 3D/ }).check();
    await page.getByLabel("On what terms?").selectOption("cc-by");
    await page.getByLabel(/^Credit line/).fill("Test Team 12");
    await page.getByLabel(/^The robot is our team/).check();
    await page.getByLabel(/^A coach or mentor/).check();
    await page.getByRole("button", { name: "Send the robot" }).click();
    await expect(page.getByText("The form could not be delivered.")).toBeVisible();
    expect(sent).toMatchObject({ robot: "Tester", use: "model", licence: "cc-by", may: true, adult: true });
    const file = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save as a file" }).click();
    expect((await file).suggestedFilename()).toBe("morph-robot-12.txt");
  });
  test("the server refuses a robot without permission", async ({ request }) => {
    const r = await request.post("/api/submit", { data: { team: "Test Team", number: "1", robot: "Tester" } });
    expect(r.status()).toBe(400);
    expect((await r.json()).fields).toMatchObject({ may: "confirm", use: "choose" });
  });
});

test.describe("robots", () => {
  test("filters narrow the hall, live in the address and can be cleared", async ({ page }) => {
    await page.goto("/en/robots");
    const cards = page.locator('main li a[href*="/robots/"]');
    await page.getByRole("group", { name: "Shelves" }).getByRole("button", { name: /^All/ }).click();
    const all = await cards.count();
    expect(all).toBeGreaterThan(10);
    await page.getByRole("combobox", { name: "Season" }).selectOption("biobuzz");
    await expect(page).toHaveURL(/season=biobuzz/);
    const some = await cards.count();
    expect(some).toBeLessThan(all);
    await page.reload();
    await expect(cards).toHaveCount(some);
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(cards).toHaveCount(all);
  });
  test("opens on this season, and every shelf has its own address", async ({ page }) => {
    await page.goto("/en/robots");
    const cards = page.locator('main li a[href*="/robots/"]'), shelf = (name: RegExp) => page.getByRole("group", { name: "Shelves" }).getByRole("button", { name });
    await expect(shelf(/^BIOBUZZ/)).toHaveAttribute("aria-pressed", "true");
    await expect(cards.filter({ hasText: "ENEL" })).toHaveCount(1);
    await expect(cards.filter({ hasText: "Crabby" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Hornet" })).toBeVisible();
    await shelf(/^Archive/).click();
    await expect(page).toHaveURL(/shelf=archive/);
    await page.reload();
    await expect(cards.filter({ hasText: "Crabby" })).toHaveCount(1);
    await expect(cards.filter({ hasText: "ENEL" })).toHaveCount(0);
    await shelf(/^Starter/).click();
    await expect(cards.filter({ hasText: "Kaboom" })).toHaveCount(1);
  });
  test("one team, two seasons: both robots stand on one timeline", async ({ page }) => {
    await page.goto("/en/robots/evolution");
    await expect(page.getByRole("row", { name: /^Exit angle/ })).toContainText("41° to 67°");
    await page.getByRole("link", { name: "Open in Compare" }).click();
    await expect(page).toHaveURL(/a=artemis-19705&b=vespa-19705/);
  });
  test("a filter from the address that matches nothing says so", async ({ page }) => {
    await page.goto("/en/robots?season=powerplay&launcher=turret");
    await expect(page.getByText("No robot here matches.")).toBeVisible();
  });
  test("field notes link to the team that wrote them", async ({ page }) => {
    await page.goto("/en/robots");
    await page.getByRole("button", { name: /^Sorting/ }).click();
    await expect(page.getByRole("button", { name: /^Sorting/ })).toHaveAttribute("aria-pressed", "true");
    const out = page.locator('main a[href^="https://"]:visible');
    expect(await out.count()).toBeGreaterThan(2);
  });
  for (const slug of ROBOTS)
    test(`${slug} stands on its stage, comes apart and shows each mechanism`, async ({ page }) => {
      await page.goto(`/en/robots/${slug}`);
      await ready(page);
      const canvas = page.locator("canvas").first();
      let was = await canvas.screenshot();
      await page.getByRole("button", { name: "Take apart" }).click();
      await changed(page, was);
      await page.getByRole("button", { name: "Take apart" }).click();
      const parts = page.locator("main ol button[aria-expanded]");
      for (let i = 0; i < (await parts.count()); i++) {
        await page.waitForTimeout(500);
        was = await canvas.screenshot();
        await parts.nth(i).click();
        await expect(parts.nth(i)).toHaveAttribute("aria-expanded", "true");
        await changed(page, was);
      }
      // Whose CAD it is, and where it can be found.
      if (slug !== "enel-32717") await expect(page.locator("#source a").first()).toHaveAttribute("href", /^https:/);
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
  test("dragging turns the model, and a camera button brings it back", async ({ page }) => {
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
    const turned = await c.screenshot();
    expect(turned.equals(a)).toBe(false);
    await page.getByRole("button", { name: "Angle", exact: true }).click();
    await changed(page, turned);
  });
  test("a mechanism can be seen on every real robot that has it, and as a principle", async ({ page }) => {
    await page.goto("/en/explore/single-turret");
    await ready(page);
    const on = page.getByRole("combobox", { name: "Shown on" });
    await expect(page.getByText("CAD by ThunderBolts 32717, BIOBUZZ")).toBeVisible();
    await on.selectOption({ label: "VESPA" });
    await ready(page);
    await expect(page.getByText("CAD by WXYZ 19705, BIOBUZZ")).toBeVisible();
    await on.selectOption({ label: "The principle, drawn" });
    await ready(page);
    await expect(page.getByText("Concept model.")).toBeVisible();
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
  test("two whole robots: one mechanism on both, and a link that brings the same view back", async ({ browser }) => {
    const ctx = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    await page.goto("/en/compare?q=robots&a=enel-32717&b=vespa-19705");
    await ready(page, 2);
    await page.getByRole("slider", { name: "Cycle position" }).fill("300");
    await page.getByRole("button", { name: "Side", exact: true }).click();
    await page.getByRole("combobox", { name: "Show" }).selectOption("intake");
    await page.getByRole("button", { name: "Open the side" }).click();
    await page.getByRole("button", { name: "Copy link" }).click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    for (const part of ["a=enel-32717", "b=vespa-19705", "t=30", "view=side", "open=1", "show=intake"]) expect(link).toContain(part);
    await page.goto(link);
    await expect(page.getByRole("button", { name: "Side", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("combobox", { name: "Show" })).toHaveValue("intake");
    await expect(page.getByRole("slider", { name: "Cycle position" })).toHaveValue("300");
    await ctx.close();
  });
  test("a real robot can stand next to a drawn principle", async ({ page }) => {
    await page.goto("/en/compare?q=sorting&a=vespa-19705&b=active-sorting");
    await ready(page, 2);
    await page.getByRole("combobox", { name: "Question" }).selectOption("shooter");
    await expect(page).toHaveURL(/q=shooter&a=vespa-19705/);
    await ready(page, 2);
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
    for (const part of ["Selected mechanisms", "Fixed shooter", "Rationale", "Limitations", "Real robots", "Questions to answer", "Suggested experiments", "Sources", "https://"]) expect(text).toContain(part);
    // The address carries the whole state.
    await page.reload();
    await expect(page.getByRole("combobox", { name: "Shooter" })).toHaveValue("fixed-shooter");
    await expect(page.getByRole("radio", { name: "This is the first" })).toBeChecked();
  });
  test("the ball's path stays inside its drawing, below both bars, at any setting", async ({ page }) => {
    await page.goto("/en/lab");
    const drawing = page.locator('svg[viewBox="0 0 900 520"]').first(), sliders = page.locator("section", { has: drawing }).first().locator("input[type=range]");
    const clear = () =>
      drawing.evaluate((el) => {
        el.scrollIntoView({ block: "start", behavior: "instant" });
        const top = Math.min(...[...el.querySelectorAll("circle, polyline, text")].map((x) => x.getBoundingClientRect().top));
        return top - el.getBoundingClientRect().top;
      });
    expect(await clear()).toBeGreaterThan(0);
    for (const key of ["End", "Home"]) {
      for (let i = 0; i < (await sliders.count()); i++) await sliders.nth(i).press(key);
      expect(await clear(), key).toBeGreaterThan(0);
    }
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
  test("without a graphics chip the photograph comes first and 3D is a choice", async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.removeItem("morph-3d");
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: WebGLContextAttributes) {
        return options?.failIfMajorPerformanceCaveat ? null : (get as (...a: unknown[]) => unknown).call(this, type, options);
      } as typeof get;
    });
    await page.goto("/en/robots/enel-32717");
    await expect(page.getByRole("alert").filter({ hasText: "without a graphics chip" })).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.getByRole("button", { name: "Show 3D anyway" }).click();
    await ready(page);
  });
  test("a model that fails to load offers a retry", async ({ page, quiet }) => {
    await page.route("**/*.glb*", (r) => r.abort());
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

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true });
  for (const path of ["/ru/robots/enel-32717", "/kk/robots/dino-buzz-27572", "/ru/explore/single-turret", "/kk/compare"])
    test(`Play is on the first screen: ${path}`, async ({ page }) => {
      await page.goto(path);
      const play = page.locator('button[class*="play"]').first();
      await expect(play).toBeInViewport({ ratio: 1 });
    });
  test("Compare shows numbers when asked", async ({ page }) => {
    await page.goto("/en/compare");
    const labels = page.getByRole("button", { name: "Labels" }), list = page.locator('ol[class*="legend"]').first();
    await expect(labels).toHaveAttribute("aria-pressed", "false");
    await expect(list).toBeHidden();
    await labels.tap();
    await expect(labels).toHaveAttribute("aria-pressed", "true");
    await expect(list).toBeVisible();
  });
});

test.describe("on a phone held sideways", () => {
  test.use({ viewport: { width: 844, height: 340 }, isMobile: true, hasTouch: true });
  test("Compare stands side by side, names stay below the menu", async ({ page }) => {
    await page.goto("/ru/compare");
    const [a, b] = await page.locator("[data-robot]").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    expect(b.left).toBeGreaterThanOrEqual(a.right - 1);
    expect(b.bottom).toBeLessThanOrEqual(340);
    for (const path of ["/ru/robots/enel-32717", "/ru/explore/single-turret"]) {
      await page.goto(path);
      const bar = await page.locator("header").first().boundingBox(), name = await page.locator("h1").first().boundingBox();
      expect(name!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 2);
    }
  });
});
