import { defineConfig } from "@playwright/test";
const dev = process.env.TEST_DEV === "1";
const baseURL = "http://127.0.0.1:" + (dev ? "5174" : "4173");
export default defineConfig({
  testDir: "tests/e2e",
  workers: 2,
  use: {
    baseURL,
    viewport: { width: 1272, height: 720 },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command:
      "npm run " +
      (dev ? "dev" : "preview") +
      " -- --bypass-lock --host 127.0.0.1 --strictPort --port " +
      (dev ? "5174" : "4173"),
    url: baseURL,
    reuseExistingServer: false,
  },
});
