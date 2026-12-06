import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
// eslint-disable-next-line test/no-import-node-test -- The import verifier runs with Node and Git alone.
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const script = path.join(root, 'scripts/verify-import.mjs')

/** @param {...string} args */
const git = (...args) => execFileSync('git', ['-C', root, ...args])

/** @param {import('node:test').TestContext} context */
function recipient(context) {
  const directory = mkdtempSync(path.join(tmpdir(), 'toolkit-import-recipient-'))
  context.after(() => rmSync(directory, {
    recursive: true,
    force: true,
  }))
  execFileSync('git', ['init', '--quiet', directory])
  const manifest = JSON.parse(readFileSync(path.join(root, 'templates/toolkit-import.example.json'), 'utf8'))
  // Use the available HEAD so the fixture works in a shallow checkout.
  manifest.source.commit = git('rev-parse', 'HEAD').toString().trim()

  /** @param {string} source @param {string} destination */
  function copy(source, destination) {
    const target = path.join(directory, destination)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, git('show', `${manifest.source.commit}:${source}`))
  }
  for (const { source, destination, mode } of manifest.materials) {
    if (mode === 'adaptation') {
      copy(source, destination)
      continue
    }
    const files = git('--literal-pathspecs', 'ls-tree', '-r', '-z', '--name-only', manifest.source.commit, '--', source)
      .toString()
      .split('\0')
      .filter(Boolean)
    assert.ok(files.length > 0)
    for (const file of files) {
      copy(file, destination + file.slice(source.length))
    }
  }

  return {
    directory,
    manifest,
  }
}

/**
 * @param {ReturnType<typeof recipient>} fixture
 * @param {number} status
 */
function verify({ directory, manifest }, status) {
  const file = path.join(directory, 'toolkit-import.json')
  writeFileSync(file, JSON.stringify(manifest))
  const result = spawnSync(process.execPath, [script, file, root], {
    cwd: directory,
    encoding: 'utf8',
  })
  assert.ifError(result.error)
  assert.equal(result.status, status, result.stdout + result.stderr)
  return result
}

test('accepts a pinned import and presents a local adaptation for review', (context) => {
  const fixture = recipient(context)
  appendFileSync(path.join(fixture.directory, 'eslint.config.js'), '\n// Local override\n')
  fixture.manifest.materials.at(-1).checks = ['node -e "require(\'node:fs\').writeFileSync(\'unexpected\', \'ran\')"']

  const { stdout, stderr } = verify(fixture, 0)
  assert.match(stdout, /REVIEW eslint\.config\.js/)
  assert.match(stdout, /^\+\/\/ Local override$/m)
  assert.match(stdout, /0 errors; 1 adaptations for review/)
  assert.equal(stderr, '')
  assert.equal(existsSync(path.join(fixture.directory, 'unexpected')), false)
})

test('reports a missing reference in a copied skill', (context) => {
  const fixture = recipient(context)
  rmSync(path.join(fixture.directory, 'skills/axios/references/request-tracking.md'))

  assert.match(verify(fixture, 1).stderr, /Missing file: skills\/axios\/references\/request-tracking\.md/)
})

test('reports a modified copy and an extra file', (context) => {
  const fixture = recipient(context)
  appendFileSync(path.join(fixture.directory, 'skills/axios/SKILL.md'), '\nLocal changes\n')
  writeFileSync(path.join(fixture.directory, 'skills/axios/LOCAL.md'), 'Extra material')

  const { stderr } = verify(fixture, 1)
  assert.match(stderr, /Modified copy: skills\/axios\/SKILL\.md/)
  assert.match(stderr, /Extra file in copy: skills\/axios\/LOCAL\.md/)
})

test('requires a complete mapping for a skill dependency and a snapshot license', (context) => {
  const fixture = recipient(context)
  fixture.manifest.materials = fixture.manifest.materials.filter((/** @type {{source: string}} */ mapping) => mapping.source !== 'skills/api-contracts')
  rmSync(path.join(fixture.directory, 'upstream/antfu/pnpm/LICENSE.md'))

  const { stderr } = verify(fixture, 1)
  assert.match(stderr, /Missing complete copy mapping: skills\/api-contracts/)
  assert.match(stderr, /Missing file: upstream\/antfu\/pnpm\/LICENSE\.md/)
})

test('reports a required link broken by destination mapping', (context) => {
  const fixture = recipient(context)
  const dependency = fixture.manifest.materials.find((/** @type {{source: string}} */ mapping) => mapping.source === 'skills/api-contracts')
  dependency.destination = 'skills/contract-copy'
  renameSync(path.join(fixture.directory, 'skills/api-contracts'), path.join(fixture.directory, dependency.destination))

  assert.match(verify(fixture, 1).stderr, /Broken copied link: skills\/axios\/SKILL\.md/)
})

test('rejects a destination outside the recipient', (context) => {
  const fixture = recipient(context)
  fixture.manifest.materials[0].destination = '../outside'

  assert.match(verify(fixture, 1).stderr, /expected safe relative source and destination paths/)
})

/** @param {import('node:test').TestContext} context */
function releaseFixture(context) {
  const directory = mkdtempSync(path.join(tmpdir(), 'toolkit-release-import-'))
  context.after(() => rmSync(directory, {
    recursive: true,
    force: true,
  }))
  const source = path.join(directory, 'source')
  const destination = path.join(directory, 'recipient')
  const commit = 'a'.repeat(40)
  const contents = {
    'catalog.json': JSON.stringify({ skills: { demo: {
      requiredUpstream: [],
      variants: {},
    } } }),
    'upstream/manifest.json': JSON.stringify({ sources: [] }),
    'skills/demo/SKILL.md': '# Demo\n[Reference](references/example.md)\n',
    'skills/demo/references/example.md': '# Reference\n',
  }
  const files = Object.fromEntries(Object.entries(contents).map(([name, content]) => {
    const target = path.join(source, name)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
    if (name.startsWith('skills/')) {
      const copy = path.join(destination, name)
      mkdirSync(path.dirname(copy), { recursive: true })
      writeFileSync(copy, content)
    }
    return [name, createHash('sha256').update(content).digest('hex')]
  }))
  const manifest = {
    schemaVersion: 1,
    commit,
    files,
  }
  const releasePath = path.join(directory, 'files.json')
  const importPath = path.join(destination, 'toolkit-import.json')
  writeFileSync(importPath, JSON.stringify({
    schemaVersion: 1,
    source: {
      repository: 'https://example.com/toolkit',
      commit,
    },
    selection: {
      skills: ['demo'],
      optionalUpstream: [],
    },
    materials: [{
      source: 'skills/demo',
      destination: 'skills/demo',
      mode: 'copy',
    }],
  }))
  return {
    source,
    destination,
    manifest,
    /** @param {boolean} [sourceOnly] */
    run(sourceOnly = true) {
      writeFileSync(releasePath, JSON.stringify(manifest))
      return spawnSync(process.execPath, [script, sourceOnly ? '--verify-source' : importPath, source, '--release-manifest', releasePath], { encoding: 'utf8' })
    },
  }
}

test('verifies a release without Git metadata and checks recipient copies', (context) => {
  const fixture = releaseFixture(context)
  const result = fixture.run()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /4 files verified/)
  assert.equal(fixture.run(false).status, 0)
  appendFileSync(path.join(fixture.destination, 'skills/demo/SKILL.md'), 'Changed')
  rmSync(path.join(fixture.destination, 'skills/demo/references/example.md'))
  writeFileSync(path.join(fixture.destination, 'skills/demo/extra.md'), 'Extra')
  const invalid = fixture.run(false)
  assert.equal(invalid.status, 1)
  assert.match(invalid.stderr, /Modified copy/)
  assert.match(invalid.stderr, /Missing file/)
  assert.match(invalid.stderr, /Extra file in copy/)
})

test('rejects modified, missing and additional release files before reading metadata', (context) => {
  const fixture = releaseFixture(context)
  writeFileSync(path.join(fixture.source, 'catalog.json'), 'invalid JSON')
  rmSync(path.join(fixture.source, 'skills/demo/SKILL.md'))
  writeFileSync(path.join(fixture.source, '.extra'), 'Extra')
  const result = fixture.run(false)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Modified release file: catalog.json/)
  assert.match(result.stderr, /Missing release file: skills\/demo\/SKILL.md/)
  assert.match(result.stderr, /Extra release file: .extra/)
  assert.doesNotMatch(result.stdout, /Import verification/)
})

test('rejects a release commit different from the recipient manifest', (context) => {
  const fixture = releaseFixture(context)
  fixture.manifest.commit = 'b'.repeat(40)
  const result = fixture.run(false)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Release commit does not match/)
})

test('rejects unsafe paths, hashes and conflicting paths in release manifests', (context) => {
  const fixture = releaseFixture(context)
  const original = { ...fixture.manifest.files }
  for (const [name, digest] of [
    ['../outside', 'a'.repeat(64)],
    ['catalog.json', 'invalid'],
    ['skills/demo', 'a'.repeat(64)],
    ['Skills/other.md', 'a'.repeat(64)],
  ]) {
    fixture.manifest.files = {
      ...original,
      [name]: digest,
    }
    const result = fixture.run()
    assert.equal(result.status, 1, result.stdout)
    assert.match(result.stderr, /Invalid release manifest file|collision|Case-colliding/)
  }
})

test('rejects symbolic links in the release source', (context) => {
  const fixture = releaseFixture(context)
  const target = path.join(fixture.source, 'skills/demo/references')
  const outside = path.join(fixture.destination, 'skills/demo/references')
  rmSync(target, { recursive: true })
  symlinkSync(outside, target, process.platform === 'win32' ? 'junction' : 'dir')
  const result = fixture.run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Unsupported recipient entry/)
})
