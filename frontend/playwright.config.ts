import { defineConfig, devices } from "@playwright/test";

/**
 * E2E config. We run the Next dev server and point the app's API base at its own
 * origin, then intercept `/api/predict` in each test to return deterministic
 * responses. This lets us exercise every results path (confident, low-confidence,
 * wild-canid) with real uploaded image files, without needing the TensorFlow
 * backend running. (Real-model inference is covered by the backend test suite.)
 */
export default defineConfig({
  testDir: "./e2e",
  outputDir: "./e2e/test-results",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "e2e/playwright-report", open: "never" }]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
    env: {
      // Same-origin API base so intercepted /api/predict needs no CORS handling.
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:3000",
    },
  },
});
