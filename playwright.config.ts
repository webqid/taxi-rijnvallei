import { defineConfig, devices } from '@playwright/test'

// Set BASE_URL to test a server that is already running (start it with
// CONTACT_DRY_RUN=1 so the tests send no e-mail, and REVIEW_LINK_KEY=e2e-sleutel
// for the review e-mail tests); otherwise `pnpm dev` is started on port 3000.
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        url: baseURL,
        // E-mails are logged instead of sent; the key lets the review e-mail tests send.
        env: { CONTACT_DRY_RUN: '1', REVIEW_LINK_KEY: 'e2e-sleutel' },
        reuseExistingServer: !process.env.CI,
      },
})
