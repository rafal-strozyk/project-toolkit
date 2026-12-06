import { defineConfig } from '@playwright/test'
import { comparison } from './comparison.config'
import { directories } from './evidence-paths'

export default defineConfig({
  testDir: '.',
  testMatch: 'compare.visual.ts',
  timeout: 120_000,
  workers: 1,
  retries: 0,
  reporter: 'list',
  outputDir: directories.runner,
  use: {
    browserName: 'chromium',
    locale: comparison.locale,
    timezoneId: comparison.timezoneId,
    deviceScaleFactor: comparison.deviceScaleFactor,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
})
