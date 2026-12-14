import { existsSync, readFileSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const CI = Boolean(process.env.CI);

// Locally, the app under test uses the Neon `e2e` branch from
// .env.e2e.local, never the production data in .env.local. Variables
// already in the environment win, so CI sets the same names from secrets.
function e2eEnv(): Record<string, string> {
  const file = ".env.e2e.local";
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, "utf8")
      .split("\n")
      .map((line) => line.match(/^([A-Z0-9_]+)=(.*)$/))
      .filter((match) => match !== null)
      .map(([, key, value]) => [key, value.replace(/^"|"$/g, "")]),
  );
}

// E2E never calls the real Claude API: lib/fakeClaude.ts answers instead.
const env = {
  ...e2eEnv(),
  ...process.env,
  TAILORFIT_FAKE_CLAUDE: "1",
} as Record<string, string>;

export default defineConfig({
  testDir: "e2e",
  // A stray test.only fails CI instead of silently skipping the rest.
  forbidOnly: CI,
  timeout: 60_000,
  retries: CI ? 1 : 0,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run db:migrate && npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
    timeout: 240_000,
    env,
  },
});
