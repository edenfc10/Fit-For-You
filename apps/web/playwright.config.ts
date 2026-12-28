import { defineConfig } from "@playwright/test";

/**
 * Runs the production build against the local Supabase, with the fake stylist: nothing
 * here reaches Google or sends a real email. Needs `npm run db:start` and `npm run build`.
 */
const server = (port: number, env: Record<string, string>) => ({
  command: `npx next start -p ${port}`,
  url: `http://localhost:${port}`,
  env,
  reuseExistingServer: false,
});

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:3100",
    channel: "chrome", // Already installed on GitHub's runners, so nothing to download.
    locale: "he-IL",
    trace: "retain-on-failure",
  },
  webServer: [
    server(3100, { STYLIST_PROVIDER: "fake", AI_DAILY_LIMIT_PER_USER: "4" }),
    // As in production with no key: the stylist must say it is unavailable.
    server(3101, { STYLIST_PROVIDER: "", GEMINI_API_KEY: "" }),
  ],
});
