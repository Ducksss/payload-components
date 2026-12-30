import { defineConfig } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import path from 'node:path'

const baseURL = 'http://127.0.0.1:3230'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.ts',
  timeout: 60_000,
  expect: { timeout: 12_000 },
  workers: 1,
  use: {
    baseURL,
    browserName: 'chromium',
    reducedMotion: 'reduce',
    // Linux Chromium adds RGB fringes to neutral glyphs with LCD antialiasing.
    // Use grayscale text antialiasing so the pixel check measures the site's colors.
    launchOptions: { args: ['--disable-lcd-text'] },
  },
  webServer: {
    command: 'pnpm db:setup && pnpm exec next start -H 127.0.0.1 -p 3230',
    env: {
      SANDBOX_ORIGIN: baseURL,
      CRON_SECRET: 'disposable-cleanup-test',
      // Repeating the suite against one build must not inherit other runs' guest sessions.
      SANDBOX_DATABASE_URL:
        'file:' + path.resolve('.next', `sandbox-test-${randomBytes(12).toString('hex')}.db`),
      SANDBOX_DATABASE_TOKEN: '',
      PAYLOAD_SECRET: randomBytes(32).toString('hex'),
    },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
