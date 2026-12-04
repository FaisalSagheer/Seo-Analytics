import { defineConfig, devices } from "@playwright/test";
import { BASE_URL, PORT, serverEnv, USERS } from "./e2e/env";

/**
 * End-to-end tests. `npm run test:e2e` resets the e2e database (E2E_DATABASE_URL), seeds it,
 * starts the app on its own port and runs every spec in e2e/.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 3,
  // A dev server compiles each page on first visit, so the first hit can be slow
  timeout: 90_000,
  expect: { timeout: 20_000 },
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: BASE_URL,
    // Traces cost a lot of CPU, so locally they're off (add --trace on to debug). In CI a retried
    // test records one, so a flaky failure can be inspected from the uploaded artifact
    trace: process.env.CI ? "on-first-retry" : "off",
    screenshot: "only-on-failure",
  },
  projects: [
    // Signs each role in once and saves the session for the tests to reuse
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], storageState: USERS.agency.state },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: process.env.CI ? `npm run build && npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
    url: `${BASE_URL}/sign-in`,
    reuseExistingServer: false,
    // In CI this includes the production build
    timeout: process.env.CI ? 600_000 : 240_000,
    env: serverEnv(),
  },
});
