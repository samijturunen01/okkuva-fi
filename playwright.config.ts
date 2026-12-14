import { defineConfig, devices } from '@playwright/test'
import { E2E_ENV, PORT, PROD_ENV, PROD_PORT } from './tests/env.ts'

/**
 * Selaintestit (TESTING.md §2, §5–§9). Profiilit: desktop-chromium (1440 × 900), mobile-chromium
 * (Pixel 7) ja mobile-webkit (iPhone 13). WebKit ajetaan CI:ssä (Linux); tällä Windows-koneella
 * Playwrightin WebKit ei käynnisty (puuttuvat järjestelmäkirjastot) → PW_WEBKIT=1 pakottaa sen.
 */
const processEnv = Object.fromEntries(Object.entries(process.env).filter((e): e is [string, string] => typeof e[1] === 'string'))
const withWebkit = Boolean(process.env.CI || process.env.PW_WEBKIT)

export default defineConfig({
  testDir: 'tests',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    locale: 'fi-FI',
    timezoneId: 'Europe/Helsinki',
  },
  webServer: [
    {
      command: `node scripts/build.mjs && node scripts/serve-dist.mjs --dir dist-e2e --port ${PORT} --base /`,
      env: { ...processEnv, ...E2E_ENV },
      url: `http://127.0.0.1:${PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
    {
      command: `node scripts/build.mjs && node scripts/serve-dist.mjs --dir dist-prod --port ${PROD_PORT} --base /`,
      env: { ...processEnv, ...PROD_ENV },
      url: `http://127.0.0.1:${PROD_PORT}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
  ],
  projects: [
    {
      name: 'desktop-chromium',
      testIgnore: /production\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile-chromium',
      testIgnore: /production\.spec\.ts|responsive\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    ...(withWebkit
      ? [{ name: 'mobile-webkit', testIgnore: /production\.spec\.ts|responsive\.spec\.ts/, use: { ...devices['iPhone 13'] } }]
      : []),
    {
      name: 'production',
      testMatch: /production\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, baseURL: `http://127.0.0.1:${PROD_PORT}` },
    },
  ],
})
