import { defineConfig, devices } from '@playwright/test';

const PORT = 5173;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    locale: 'fr-CH',
    timezoneId: 'Europe/Zurich',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Development server with MSW mocks, so the flows run before every endpoint exists.
    command: 'pnpm dev --strictPort',
    port: PORT,
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_MOCKS: 'true' },
  },
});
