import { defineConfig } from "@playwright/test";

// The Playwright specs in tests/ run against the prerendered build, served by
// scripts/serve-dist.mjs on :4173 (PW_BASE_URL overrides). Scoping testDir keeps
// copies of the specs elsewhere, such as old worktrees under .claude/, out of the run.
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { browserName: "chromium" },
});
