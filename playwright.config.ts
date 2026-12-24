import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.KAMON_TEST_PORT ?? 9301);
if (!Number.isInteger(port) || port < 9301 || port > 9324) throw new Error("KAMON_TEST_PORT must be within 9301–9324");
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  use: {
    baseURL,
    locale: "en-US",
    colorScheme: "light",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1216, height: 900 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1216, height: 900 } } },
  ],
  webServer: {
    command: `pnpm exec vite --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
