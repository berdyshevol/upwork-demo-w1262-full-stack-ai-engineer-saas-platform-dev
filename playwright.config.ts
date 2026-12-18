import { defineConfig, devices } from '@playwright/test';

// PORT is overridable because another service may already hold :3000 on the
// build machine, and reuseExistingServer would then silently test that app.
const port = Number(process.env.PORT ?? 3000);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm dev --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // The shared AI fallback is OFF in tests: a test run must never queue a
    // job on the author's key.
    env: { DEMO_LLM_URL: '' },
  },
});
