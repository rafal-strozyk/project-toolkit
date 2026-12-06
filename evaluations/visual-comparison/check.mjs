import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { appendFile, cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const root = fileURLToPath(new URL('../../', import.meta.url))
const run = promisify(execFile)
/** @param {string} file */
async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'))
}

/** @param {string} path */
async function evidence(path) {
  const files = await readdir(path)
  return Promise.all(files.sort().map(async (name) => [name, await readFile(join(path, name))]))
}

async function main() {
  const fontPath = process.argv[2]
  assert.ok(fontPath, 'Pass the path to a local WOFF2 font as the first argument')
  const font = await readFile(fontPath)
  assert.equal(font.toString('ascii', 0, 4), 'wOF2', 'Expected a WOFF2 font')

  const server = createServer((request, response) => {
    if (request.url === '/fixture.woff2') {
      response.writeHead(200, { 'Content-Type': 'font/woff2' }).end(font)
      return
    }
    const fontFace = request.url === '/missing-font'
      ? ''
      : '@font-face { font-family: Fixture; src: url(/fixture.woff2) format("woff2"); }'
    const padding = request.url === '/B' ? 24 : 12
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Visual fixture</title>
<style>
  ${fontFace}
  body { margin: 0; background: white; }
  .hero { padding: ${padding}px; background: #dce5f1; font-family: Fixture, serif; }
  h1 { margin: 0; font-size: 24px; }
</style>
<main><section class="hero"><h1>Visual fixture</h1></section></main>
`)
  })
  const directory = await mkdtemp(join(tmpdir(), 'toolkit-visual-'))
  const artifacts = join(directory, '.visual-artifacts/migration')
  const source = join(directory, 'visual-references/migration/source')
  const stageA = join(artifacts, 'A')
  const stageB = join(artifacts, 'B')
  const runner = join(artifacts, 'runner')

  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', () => resolve(undefined))
    })
    const address = server.address()
    assert.ok(address && typeof address !== 'string')
    const url = `http://127.0.0.1:${address.port}`
    await cp(join(root, 'skills/migration/assets/visual-comparison'), directory, { recursive: true })
    await symlink(join(root, 'node_modules'), join(directory, 'node_modules'), 'junction')
    await appendFile(join(directory, 'comparison.config.ts'), `
comparison.requiredFonts.push('24px Fixture')
comparison.viewports = [{ width: 320, height: 480 }, { width: 800, height: 600 }]
const fixturePath = process.env.VISUAL_FIXTURE_PATH ?? '/'
for (const capture of comparison.captures) {
  capture.path = fixturePath
}
if (process.env.VISUAL_FIXTURE_OVERLAP === '1') {
  comparison.directories.A = '.visual-artifacts/migration/runner'
}
if (fixturePath === '/missing-font') {
  comparison.directories.source = 'visual-references/migration/missing-font'
}
`)

    /**
     * @param {'source' | 'A' | 'B'} stage
     * @param {string} path
     * @param {RegExp} [failure]
     * @param {boolean} [overlap]
     */
    async function capture(stage, path, failure, overlap = false) {
      const execute = () => run(process.execPath, [
        join(root, 'node_modules/@playwright/test/cli.js'),
        'test',
        '--config=playwright.visual.config.ts',
      ], {
        cwd: directory,
        timeout: 150_000,
        env: {
          ...process.env,
          VISUAL_STAGE: stage,
          VISUAL_REVISION: `fixture-${stage}`,
          VISUAL_SOURCE_URL: url,
          VISUAL_TARGET_URL: url,
          VISUAL_FIXTURE_PATH: path,
          VISUAL_FIXTURE_OVERLAP: overlap ? '1' : '0',
        },
      })
      if (failure) {
        await assert.rejects(execute, (error) => {
          assert.ok(error instanceof Error && 'stdout' in error && 'stderr' in error)
          assert.match(`${error.stdout}\n${error.stderr}`, failure)
          return true
        })
      }
      else {
        await execute()
      }
    }

    await capture('source', '/')
    const sourceReport = await readJson(join(source, 'comparison.json'))
    assert.deepEqual(sourceReport.comparisons, [])
    const originalSource = await evidence(source)
    assert.equal(originalSource.length, 9)

    await capture('A', '/')
    const reportA = await readJson(join(stageA, 'comparison.json'))
    assert.equal(reportA.comparisons.length, 4)
    for (const row of reportA.comparisons) {
      assert.equal(row.changedPixels, 0)
      assert.deepEqual(row.environmentDifferences, [])
    }
    const originalA = await evidence(stageA)
    await capture('A', '/', /EEXIST/)
    assert.deepEqual(await evidence(source), originalSource)
    assert.deepEqual(await evidence(stageA), originalA)

    const image = join(source, 'page-320x480.png')
    const originalImage = await readFile(image)
    await appendFile(image, 'tampered')
    await capture('B', '/B', /Evidence integrity: source\/page-320x480/)
    assert.equal(existsSync(stageB), false)
    await writeFile(image, originalImage)

    const metadataFile = join(source, 'page-320x480.json')
    const metadata = await readJson(metadataFile)
    metadata.locale = 'en-US'
    await writeFile(metadataFile, JSON.stringify(metadata))
    const sourceWithDifferentLocale = await evidence(source)

    await capture('B', '/B')
    const reportB = await readJson(join(stageB, 'comparison.json'))
    assert.equal(reportB.status, 'manual-review-required')
    assert.equal(reportB.comparisons.length, 12)
    for (const row of reportB.comparisons) {
      if (row.right === 'A') {
        assert.equal(row.changedPixels, 0)
      }
      else {
        assert.ok(row.changedPixels > 0)
      }
      const differentLocale = row.left === 'source' && row.capture === 'page' && row.viewport.width === 320
      assert.deepEqual(row.environmentDifferences, differentLocale ? ['locale'] : [])
    }
    assert.deepEqual(await evidence(source), sourceWithDifferentLocale)
    assert.deepEqual(await evidence(stageA), originalA)

    await mkdir(runner, { recursive: true })
    const sentinel = join(runner, 'evidence.txt')
    await writeFile(sentinel, 'keep this evidence')
    await capture('source', '/', /directories must be distinct/, true)
    assert.equal(await readFile(sentinel, 'utf8'), 'keep this evidence')

    await capture('source', '/missing-font', /Declared web font must load: 24px Fixture/)
    assert.equal(existsSync(join(directory, 'visual-references/migration/missing-font/comparison.json')), false)
    process.stdout.write('Visual comparison: source/A/B, evidence protection, environment differences and webfont checks passed.\n')
  }
  finally {
    server.close()
    await rm(directory, {
      recursive: true,
      force: true,
    })
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
