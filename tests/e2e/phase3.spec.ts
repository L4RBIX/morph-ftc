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
