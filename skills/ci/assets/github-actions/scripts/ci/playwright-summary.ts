import { appendFile, readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { z } from 'zod'

const reportSchema = z.object({
  stats: z.object({
    expected: z.number().int().nonnegative(),
    unexpected: z.number().int().nonnegative(),
    flaky: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
    duration: z.number().finite().nonnegative(),
  }),
  errors: z.array(z.unknown()),
})

export function playwrightSummary(report: unknown, title: string): string {
  const { stats, errors } = reportSchema.parse(report)
  const total = stats.expected + stats.unexpected + stats.flaky + stats.skipped
  const heading = title.replace(/[\r\n]/g, ' ')
  return [
    `## ${heading}`,
    '',
    '| Total | Passed | Failed | Flaky | Skipped | Run errors | Duration |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    `| ${total} | ${stats.expected} | ${stats.unexpected} | ${stats.flaky} | ${stats.skipped} | ${errors.length} | ${(stats.duration / 1_000).toFixed(2)} s |`,
    '',
    'Flaky tests passed on retry. Run errors include failures outside individual tests.',
    'Download this job’s test-results artifact for the HTML report and failure traces.',
    '',
  ].join('\n')
}

async function main() {
  const file = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE
  const summaryFile = process.env.GITHUB_STEP_SUMMARY
  const title = process.env.PLAYWRIGHT_SUMMARY_TITLE
  if (!file || !summaryFile || !title) {
    throw new Error('PLAYWRIGHT_JSON_OUTPUT_FILE, GITHUB_STEP_SUMMARY and PLAYWRIGHT_SUMMARY_TITLE are required')
  }
  const report: unknown = JSON.parse(await readFile(file, 'utf8'))
  await appendFile(summaryFile, `${playwrightSummary(report, title)}\n`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main()
}
