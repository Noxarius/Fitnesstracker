import { defineConfig } from '@playwright/test'

export default defineConfig({
  testMatch: '*.spec.ts',
  outputDir: 'ergebnis/fehler',
  fullyParallel: true,
  workers: 4,
  timeout: 40_000,
  expect: { timeout: 7_000 },
  reporter: 'list',
  use: {
    actionTimeout: 8_000,
    baseURL: 'http://localhost:5199',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    // Browser auf Deutsch, damit Datumsfelder wie auf dem Handy aussehen
    launchOptions: { args: ['--lang=de-CH'] },
    locale: 'de-CH',
    timezoneId: 'Europe/Zurich',
    screenshot: 'only-on-failure',
  },
})
