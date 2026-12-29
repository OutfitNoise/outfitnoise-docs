import { defineConfig, devices } from "@playwright/test";

const ci = Boolean(process.env.CI);
const port = 3100;

/** The tests run against the finished build: "pnpm build && pnpm test:e2e". */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: 0,
  workers: ci ? 2 : 4,
  reporter: ci ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, locale: "en-GB", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: "pnpm start", url: `http://localhost:${port}/api/health`, env: { PORT: String(port) }, reuseExistingServer: false },
});
