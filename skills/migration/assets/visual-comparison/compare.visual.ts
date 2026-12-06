import type { Capture, Stage, Viewport } from './comparison.config'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { expect, test } from '@playwright/test'
import { compareImages } from './compare-images'
import { comparison } from './comparison.config'
import { directories } from './evidence-paths'

function stageFromEnvironment(): Stage {
  const stage = process.env.VISUAL_STAGE
  if (stage !== 'source' && stage !== 'A' && stage !== 'B') {
    throw new Error('Set VISUAL_STAGE to source, A or B')
  }
  return stage
}

const stage = stageFromEnvironment()
const revision = process.env.VISUAL_REVISION
if (revision === undefined || revision.trim() === '') {
  throw new Error('Set VISUAL_REVISION to the captured code revision or a precise working-tree description')
}

const hash = (buffer: Uint8Array) => createHash('sha256').update(buffer).digest('hex')

function names(capture: Capture, viewport: Viewport) {
  return `${capture.id}-${viewport.width}x${viewport.height}`
}

const pairs: [Stage, Stage][] = stage === 'A'
  ? [['source', 'A']]
  : stage === 'B' ? [['source', 'A'], ['source', 'B'], ['A', 'B']] : []

test(`generates ${stage} visual evidence (manual review)`, async ({ page, context, browser }, testInfo) => {
  const captures: Capture[] = comparison.captures
  const ids = new Set<string>()
  for (const capture of captures) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(capture.id) || ids.has(capture.id)) {
      throw new Error(`Invalid or duplicate capture id: ${capture.id}`)
    }
    ids.add(capture.id)
  }
  const viewportKeys = comparison.viewports.map((viewport) => `${viewport.width}x${viewport.height}`)
  if (new Set(viewportKeys).size !== viewportKeys.length || !captures.length || !viewportKeys.length) {
    throw new Error('Use nonempty captures and unique viewports')
  }
  // Fail before capture if required evidence is missing or inconsistent with its recorded hash.
  for (const baseline of new Set(pairs.flat().filter((value) => value !== stage))) {
    for (const viewport of comparison.viewports) {
      for (const capture of captures) {
        const name = names(capture, viewport)
        const image = await readFile(path.join(directories[baseline], `${name}.png`))
        const metadata = JSON.parse(await readFile(path.join(directories[baseline], `${name}.json`), 'utf8')) as { imageSha256?: string }
        expect(metadata.imageSha256, `Evidence integrity: ${baseline}/${name}`).toBe(hash(image))
      }
    }
  }
  await mkdir(path.dirname(directories[stage]), { recursive: true })
  // No auto-update of source/A/B. Existing (even partial) runs require an explicit decision.
  await mkdir(directories[stage])
  const reports = []
  const diffPage = await context.newPage()
  try {
    for (const viewport of comparison.viewports) {
      for (const capture of captures) {
        await page.setViewportSize(viewport)
        const pathname = stage === 'source' ? capture.sourcePath ?? capture.path : capture.path
        const url = new URL(pathname, stage === 'source' ? comparison.sourceURL : comparison.targetURL).href
        await page.goto(url)
        await capture.prepare?.(page, stage)
        const ready = stage === 'source' ? capture.sourceReadySelector ?? capture.readySelector : capture.readySelector
        await expect(page.locator(ready)).toBeVisible()
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all(Array.from(document.images).filter((image) => image.currentSrc).map(async (image) => image.decode()))
        })
        for (const font of comparison.requiredFonts) {
          const loaded = await page.evaluate(async (font) => {
            const faces = await document.fonts.load(font)
            return faces.length > 0 && faces.every((face) => face.status === 'loaded')
          }, font)
          expect(loaded, `Declared web font must load: ${font}`).toBe(true)
        }
        const selector = stage === 'source' ? capture.sourceSelector ?? capture.selector : capture.selector
        const options = {
          animations: 'disabled',
          caret: 'hide',
          scale: 'css',
        } as const
        const image = selector !== undefined && selector !== ''
          ? await page.locator(selector).screenshot(options)
          : await page.screenshot({
              ...options,
              fullPage: true,
            })
        const selectors = stage === 'source' ? capture.sourceMeasure ?? capture.measure : capture.measure
        const metrics = await page.evaluate((selectors) => ({
          scroll: {
            x: scrollX,
            y: scrollY,
          },
          elements: selectors.map((selector) => {
            const element = document.querySelector(selector)
            if (!element) {
              throw new Error(`Missing measured element: ${selector}`)
            }
            const rect = element.getBoundingClientRect()
            const style = getComputedStyle(element)
            return {
              selector,
              x: rect.x + scrollX,
              y: rect.y + scrollY,
              width: rect.width,
              height: rect.height,
              fontFamily: style.fontFamily,
              fontSize: style.fontSize,
              lineHeight: style.lineHeight,
            }
          }),
        }), selectors)
        const name = names(capture, viewport)
        const metadata = {
          stage,
          revision,
          url,
          capture: capture.id,
          selector: selector ?? 'full-page',
          viewport,
          deviceScaleFactor: comparison.deviceScaleFactor,
          locale: comparison.locale,
          timezoneId: comparison.timezoneId,
          requiredFonts: comparison.requiredFonts,
          platform: process.platform,
          browser: browser.version(),
          screenshot: options,
          imageSha256: hash(image),
          ...metrics,
        }
        await writeFile(path.join(directories[stage], `${name}.png`), image, { flag: 'wx' })
        await writeFile(path.join(directories[stage], `${name}.json`), `${JSON.stringify(metadata, null, 2)}\n`, { flag: 'wx' })
        for (const [left, right] of pairs) {
          const leftFile = path.join(directories[left], `${name}.png`)
          const rightFile = path.join(directories[right], `${name}.png`)
          const [expected, actual] = await Promise.all([readFile(leftFile), readFile(rightFile)])
          const result = await compareImages(diffPage, expected, actual)
          const { diff, ...counts } = result
          const diffFile = `diff-${left}-${right}-${name}.png`
          await writeFile(path.join(directories[stage], diffFile), diff, { flag: 'wx' })
          const leftMetadata = JSON.parse(await readFile(path.join(directories[left], `${name}.json`), 'utf8')) as Record<string, unknown>
          const rightMetadata = JSON.parse(await readFile(path.join(directories[right], `${name}.json`), 'utf8')) as Record<string, unknown>
          const environmentDifferences = ['viewport', 'deviceScaleFactor', 'locale', 'timezoneId', 'platform', 'browser', 'screenshot']
            .filter((key) => leftMetadata[key] === undefined || rightMetadata[key] === undefined
              || JSON.stringify(leftMetadata[key]) !== JSON.stringify(rightMetadata[key]))
          reports.push({
            capture: capture.id,
            viewport,
            left,
            right,
            leftFile,
            rightFile,
            leftSha256: hash(expected),
            rightSha256: hash(actual),
            diffFile,
            leftMetadata,
            rightMetadata,
            environmentDifferences,
            ...counts,
            changedRatio: counts.changedPixels / counts.comparedPixels,
          })
        }
      }
    }
    await writeFile(path.join(directories[stage], 'comparison.json'), `${JSON.stringify({
      stage,
      revision,
      status: 'manual-review-required',
      comparisons: reports,
    }, null, 2)}\n`, { flag: 'wx' })
    testInfo.annotations.push({
      type: 'visual evidence; not UI acceptance',
      description: directories[stage],
    })
  }
  finally {
    await diffPage.close()
  }
})
