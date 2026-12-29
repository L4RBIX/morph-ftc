import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("filter by actual heading coverage and preserve it on reload", async ({ page }) => {
  await page.goto("/en/robots?shelf=all");
  await page.getByRole("button", { name: "Filters", exact: true }).tap();
  await page.getByRole("combobox", { name: "Aiming" }).selectOption("full");
  await expect(page).toHaveURL(/aim=full/);
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Aiming" })).toHaveValue("full");
  await expect(page.locator('main li a[href*="/robots/artemis-19705"]').first()).toBeVisible();
});

test("one touch changes both shooter lanes without collapsing either model", async ({ page }) => {
  await page.goto("/en/compare?q=shooter&a=adjustable-gap&b=soft-wheels");
  const nectar = page.getByRole("button", { name: "NECTAR", exact: true });
  await nectar.tap();
  await expect(nectar).toHaveAttribute("aria-pressed", "true");
  const canvases = page.locator("canvas");
  await expect(canvases).toHaveCount(2);
  for (const canvas of await canvases.all()) {
    await expect.poll(async () => (await canvas.boundingBox())?.height ?? 0).toBeGreaterThan(140);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("a part lights up, the side panel comes off, and both stay reachable by touch", async ({ page }) => {
  await page.goto("/en/explore/floating-wheel");
  const canvas = page.locator('[data-state="ready"] canvas').first();
  await expect(canvas).toBeVisible();
  const pick = page.getByRole("combobox", { name: "Highlight part" });
  await pick.scrollIntoViewIfNeeded();
  const shot = async () => (await canvas.screenshot()).toString("base64");
  await page.waitForTimeout(400);
  const plain = await shot();
  await pick.selectOption("wheel");
  await expect.poll(shot).not.toBe(plain);
  await pick.selectOption("");
  await page.getByRole("button", { name: "Remove side panel", exact: true }).tap();
  await expect(page.getByRole("button", { name: "Refit side panel", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test.describe("on a small laptop", () => {
  test.use({ viewport: { width: 1366, height: 768 }, hasTouch: false });
  for (const lang of ["en", "ru", "kk"])
    test(`part labels stay clear of the headings, ${lang}`, async ({ page }) => {
      for (const id of ["adjustable-hood", "endless-turret", "single-turret", "floating-wheel", "adjustable-gap", "soft-wheels", "twin-wheels", "catapult"]) {
        await page.goto(`/${lang}/explore/${id}`);
        await expect(page.locator('[data-state="ready"][data-labels="true"] canvas').first()).toBeVisible();
        await page.waitForTimeout(400);
        const hits = await page.evaluate(() => {
          const words = [...document.querySelectorAll("[data-keep-clear] > *")].map((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return range.getBoundingClientRect();
          });
          return [...document.querySelectorAll("[data-leader]")].filter((l) => {
            const a = l.getBoundingClientRect();
            return a.width > 0 && words.some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom);
          }).map((l) => l.textContent);
        });
        expect(hits, id).toEqual([]);
      }
    });
});
