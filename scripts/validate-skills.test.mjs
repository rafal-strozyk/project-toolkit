import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import process from 'node:process'
// eslint-disable-next-line test/no-import-node-test -- The validator suite runs with Node alone.
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const validator = 'scripts/validate-skills.mjs'
const generated = new Set(['.git', '.idea', '.cache', 'node_modules', 'dist', 'coverage', 'test-results', 'playwright-report', '.visual-artifacts'])

/**
 * @param {import('node:test').TestContext} context Test that owns the temporary copy.
 * @returns {string} Path to an isolated copy of the validator and its inputs.
 */
function copyToolkit(context) {
  const directory = mkdtempSync(join(tmpdir(), 'toolkit-validator-'))
  context.after(() => rmSync(directory, {
    recursive: true,
    force: true,
  }))

  cpSync(root, directory, {
    recursive: true,
    filter: (source) => !generated.has(basename(source)),
  })
  return directory
}

/**
 * @param {string} directory Temporary toolkit directory.
 * @param {number} expectedStatus Expected validator exit code.
 * @returns {{ stdout: string, stderr: string }} Output of the validator.
 */
function validate(directory, expectedStatus) {
  const { status, error, stdout, stderr } = spawnSync(process.execPath, [validator], {
    cwd: directory,
    encoding: 'utf8',
  })
  assert.ifError(error)
  assert.equal(status, expectedStatus, stdout + stderr)
  return {
    stdout,
    stderr,
  }
}

test('accepts an intact toolkit', (context) => {
  const { stdout, stderr } = validate(copyToolkit(context), 0)
  assert.match(stdout, /\b0 errors;/)
  assert.doesNotMatch(stderr, /^ERROR:/m)
})

test('reports a broken local link', (context) => {
  const directory = copyToolkit(context)
  appendFileSync(join(directory, 'README.md'), '\n[Broken link](missing-fixture.md)\n')

  const { stderr } = validate(directory, 1)
  assert.match(stderr, /^ERROR: README\.md: missing local link missing-fixture\.md$/m)
})

test('reports local links outside the toolkit', (context) => {
  const directory = copyToolkit(context)
  appendFileSync(join(directory, 'README.md'), [
    '',
    '[Existing parent](..)',
    '[Absolute file](file:///tmp/fixture.md)',
    '[Absolute path](/tmp/fixture.md)',
    '',
  ].join('\n'))

  const { stderr } = validate(directory, 1)
  assert.ok(stderr.includes('local link outside the toolkit ..'))
  assert.ok(stderr.includes('local link outside the toolkit file:///tmp/fixture.md'))
  assert.ok(stderr.includes('local link outside the toolkit /tmp/fixture.md'))
})

test('reports a broken link in a newly added root document', (context) => {
  const directory = copyToolkit(context)
  writeFileSync(join(directory, 'NEW-DOC.md'), '[Broken link](missing-fixture.md#section)\n')

  const { stderr } = validate(directory, 1)
  assert.match(stderr, /^ERROR: NEW-DOC\.md: missing local link missing-fixture\.md#section$/m)
})

test('accepts GitHub-style heading anchors and explicit HTML anchors', (context) => {
  const directory = copyToolkit(context)
  writeFileSync(join(directory, 'ANCHORS.md'), [
    '## **Żółć**, _API_ i `foo_bar`!',
    '## **Żółć**, _API_ i `foo_bar`!',
    '',
    'Setext heading',
    '--------------',
    '',
    '<a name="custom"></a>',
    '',
    '[Same file](#custom)',
    '[Setext heading](#setext-heading)',
  ].join('\n'))
  appendFileSync(join(directory, 'README.md'), '\n[Second heading](ANCHORS.md#%C5%BC%C3%B3%C5%82%C4%87-api-i-foo_bar-1)\n')

  validate(directory, 0)
})

test('reports missing anchors in the same file and in another Markdown file', (context) => {
  const directory = copyToolkit(context)
  writeFileSync(join(directory, 'ANCHORS.md'), [
    '~~~md',
    '## Code example',
    '~~~',
    '<!-- <a name="hidden"></a> -->',
    '[Code heading](#code-example)',
    '[Missing section](README.md#removed-section)',
    '[Commented anchor](#hidden)',
  ].join('\n'))

  const { stderr } = validate(directory, 1)
  assert.match(stderr, /^ERROR: ANCHORS\.md: missing Markdown anchor #code-example$/m)
  assert.match(stderr, /^ERROR: ANCHORS\.md: missing Markdown anchor README\.md#removed-section$/m)
  assert.match(stderr, /^ERROR: ANCHORS\.md: missing Markdown anchor #hidden$/m)
})

test('reports missing required catalog fields', (context) => {
  const directory = copyToolkit(context)
  const file = join(directory, 'catalog.json')
  const catalog = JSON.parse(readFileSync(file, 'utf8'))
  const fields = ['requiredUpstream', 'variants', 'conventions']
  for (const field of fields) {
    assert.ok(Reflect.deleteProperty(catalog.skills.axios, field))
  }
  writeFileSync(file, JSON.stringify(catalog))

  const { stderr } = validate(directory, 1)
  for (const field of fields) {
    assert.ok(stderr.includes(`ERROR: catalog.json: skills.axios.${field}: missing or invalid required field\n`))
  }
  assert.doesNotMatch(stderr, /TypeError/)
})

test('reports a missing catalog entry for a required skill', (context) => {
  const directory = copyToolkit(context)
  const file = join(directory, 'catalog.json')
  const catalog = JSON.parse(readFileSync(file, 'utf8'))
  assert.ok(Reflect.deleteProperty(catalog.skills, 'api-contracts'))
  writeFileSync(file, JSON.stringify(catalog))

  const { stderr } = validate(directory, 1)
  assert.match(stderr, /^ERROR: axios: missing skill dependency api-contracts$/m)
})

test('reports a change to a tracked upstream file', (context) => {
  const directory = copyToolkit(context)
  const file = 'upstream/vuejs-ai/vue-best-practices/SKILL.md'
  appendFileSync(join(directory, file), '\nFixture content.\n')

  const { stderr } = validate(directory, 1)
  assert.match(stderr, /^ERROR: upstream\/vuejs-ai\/vue-best-practices\/SKILL\.md: upstream integrity mismatch$/m)
})
