import type { Page } from '@playwright/test'
import process from 'node:process'

export type Stage = 'source' | 'A' | 'B'

export interface Viewport {
  width: number
  height: number
}

export interface Capture {
  id: string
  path: string
  sourcePath?: string
  selector?: string
  sourceSelector?: string
  readySelector: string
  sourceReadySelector?: string
  measure: string[]
  sourceMeasure?: string[]
  prepare?: (page: Page, stage: Stage) => Promise<void>
}

// Values below are illustrative. Match the project and agreed comparison scope.
export const comparison = {
  sourceURL: process.env.VISUAL_SOURCE_URL ?? 'http://127.0.0.1:4174',
  targetURL: process.env.VISUAL_TARGET_URL ?? 'http://127.0.0.1:4173',
  directories: {
    source: 'visual-references/migration/source',
    A: '.visual-artifacts/migration/A',
    B: '.visual-artifacts/migration/B',
  },
  viewports: [{
    width: 390,
    height: 844,
  }, {
    width: 1_440,
    height: 900,
  }],
  locale: 'pl-PL',
  timezoneId: 'Europe/Warsaw',
  deviceScaleFactor: 1,
  // Require declared @font-face web fonts (not system fonts), e.g. '16px "Brand Sans"'.
  requiredFonts: [] as string[],
  captures: [
    {
      id: 'page',
      path: '/',
      readySelector: 'main',
      measure: ['main', 'h1'],
    },
    {
      id: 'hero',
      path: '/',
      selector: '.hero',
      readySelector: '.hero',
      measure: ['.hero', 'h1'],
    },
  ] satisfies Capture[],
}
