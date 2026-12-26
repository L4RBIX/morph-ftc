import { defineConfig } from "@playwright/test";

const PORT = 3111;
// SOFT=1 draws without the graphics chip, the way a build server does.
// Runs against the production build in the installed Chrome. Three workers keep the GPU usable.
const CHIP = process.platform === "darwin" && !process.env.SOFT;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 3,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  // Without a graphics chip the robots draw at a few frames a second. The checks are the same, they only take longer.
  timeout: CHIP ? 45_000 : 180_000,
  // Software rendering or a busy GPU can take a few seconds to draw a pose.
  expect: { timeout: CHIP ? 10_000 : 30_000 },
  use: {
    baseURL: process.env.BASE ?? `http://localhost:${PORT}`,
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    locale: "en-US",
    screenshot: "only-on-failure",
    launchOptions: { args: CHIP ? ["--use-angle=metal"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  webServer: process.env.BASE ? undefined : { command: "node scripts/serve.mjs", url: `http://localhost:${PORT}/en`, env: { PORT: String(PORT), HOSTNAME: "localhost" }, reuseExistingServer: true },
});
