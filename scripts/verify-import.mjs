import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { inlineMarkdownLinks, markdownBody } from './markdown-links.mjs'

/**
 * @typedef {{ source: string, destination: string, mode: 'copy' } |
 * { source: string, destination: string, mode: 'adaptation', reason: string, checks: string[] }} Material
 * @typedef {{ source: { repository: string, commit: string }, selection: { skills: string[], optionalUpstream: string[] }, materials: Material[] }} ImportManifest
 * @typedef {{ requiredSkills?: string[], requiredUpstream: string[], optionalUpstream?: string[], variants: Record<string, string[]> }} Skill
 * @typedef {{ name: string, destination: string, licenseFile: string }} Snapshot
 * @typedef {{ kind: string, id: string, mode: string }} TreeEntry
 */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** @param {unknown} value @returns {value is string} */
function isString(value) {
  return typeof value === 'string' && value.trim() !== ''
}

/** @param {unknown} value @returns {value is string[]} */
function isList(value) {
  return Array.isArray(value) && value.every(isString) && value.length === new Set(value).size
}

/** @param {unknown} value @returns {value is string} */
function isRelativePath(value) {
  return isString(value)
    && value === value.trim()
    && !/[\\:\p{Cc}]/u.test(value)
    && value.split('/').every((part) => part && part !== '.' && part !== '..' && !/[. ]$/.test(part) && part.toLowerCase() !== '.git')
}

/** @param {unknown} value @returns {ImportManifest} */
function parseManifest(value) {
  if (!isRecord(value) || value.schemaVersion !== 1) {
    throw new Error('Expected an import manifest with schemaVersion 1')
  }
  const { source, selection, materials } = value
  if (!isRecord(source) || !isString(source.repository) || typeof source.commit !== 'string' || !/^[a-f\d]{40}$/.test(source.commit)) {
    throw new Error('Expected source.repository and a full 40-character source.commit')
  }
  if (!isRecord(selection) || !isList(selection.skills) || selection.skills.length === 0 || !isList(selection.optionalUpstream)) {
    throw new Error('Expected unique selection.skills and selection.optionalUpstream lists')
  }
  if (!Array.isArray(materials) || materials.length === 0) {
    throw new Error('Expected a nonempty materials list')
  }

  /** @type {Material[]} */
  const parsed = []
  for (const [index, item] of materials.entries()) {
    if (!isRecord(item) || !isRelativePath(item.source) || !isRelativePath(item.destination)) {
      throw new Error(`materials[${index}]: expected safe relative source and destination paths`)
    }
    const { source, destination, mode, reason, checks } = item
    const target = destination.toLowerCase()
    for (const previous of parsed) {
      const other = previous.destination.toLowerCase()
      if (target === other || target.startsWith(`${other}/`) || other.startsWith(`${target}/`)) {
        throw new Error(`Overlapping destinations: ${previous.destination} and ${destination}`)
      }
    }
    if (mode === 'copy') {
      parsed.push({
        source,
        destination,
        mode,
      })
    }
    else if (mode === 'adaptation' && isString(reason) && Array.isArray(checks) && checks.length > 0 && checks.every(isString)) {
      parsed.push({
        source,
        destination,
        mode,
        reason,
        checks,
      })
    }
    else {
      throw new Error(`materials[${index}]: expected copy or adaptation with reason and checks`)
    }
  }
  return {
    source: {
      repository: source.repository,
      commit: source.commit,
    },
    selection: {
      skills: selection.skills,
      optionalUpstream: selection.optionalUpstream,
    },
    materials: parsed,
  }
}

/**
 * @param {ImportManifest} manifest
 * @param {Record<string, Skill>} catalog
 * @param {Snapshot[]} snapshots
 * @param {Map<string, TreeEntry>} tree
 */
function requiredCopies(manifest, catalog, snapshots, tree) {
  const skillNames = new Set(manifest.selection.skills)
  const upstreamNames = new Set()
  const optionalNames = new Set()
  const required = new Set()
  for (const name of skillNames) {
    if (!Object.hasOwn(catalog, name)) {
      throw new Error(`Unknown skill: ${name}`)
    }
    const entry = catalog[name]
    required.add(`skills/${name}`)
    for (const dependency of entry.requiredSkills ?? []) {
      skillNames.add(dependency)
    }
    for (const dependency of [...entry.requiredUpstream, ...Object.values(entry.variants).flat()]) {
      upstreamNames.add(dependency)
    }
    for (const dependency of entry.optionalUpstream ?? []) {
      optionalNames.add(dependency)
    }
  }

  for (const name of manifest.selection.optionalUpstream) {
    if (!optionalNames.has(name)) {
      throw new Error(`Optional upstream snapshot is unavailable for this selection: ${name}`)
    }
    upstreamNames.add(name)
  }
  for (const name of upstreamNames) {
    const snapshot = snapshots.find((item) => item.name === name)
    const license = snapshot && tree.get(`${snapshot.destination}/${snapshot.licenseFile}`)
    if (!snapshot || license?.kind !== 'blob' || license.mode === '120000') {
      throw new Error(`Pinned source is missing snapshot or license: ${name}`)
    }
    required.add(snapshot.destination)
  }
  return required
}

/** @param {string} root @param {string} relative */
function recipientEntry(root, relative) {
  let target = root
  const parts = relative.split('/')
  for (const [index, part] of parts.entries()) {
    target = path.join(target, part)
    const stat = lstatSync(target, { throwIfNoEntry: false })
    if (!stat) {
      return undefined
    }
    if (stat.isSymbolicLink() || (!stat.isFile() && !stat.isDirectory())) {
      throw new Error(`Unsupported recipient entry: ${relative}`)
    }
    if (index === parts.length - 1) {
      return {
        target,
        stat,
      }
    }
    if (!stat.isDirectory()) {
      throw new Error(`Expected directory on recipient path: ${relative}`)
    }
  }
}

/** @param {string} directory @param {string} prefix @returns {string[]} */
function directoryFiles(directory, prefix) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const relative = `${prefix}/${entry.name}`
      return entry.isDirectory() ? directoryFiles(path.join(directory, entry.name), relative) : [relative]
    })
}

/** @param {Buffer} original @param {string} target */
function adaptationDiff(original, target) {
  const directory = mkdtempSync(path.join(tmpdir(), 'toolkit-import-diff-'))
  try {
    const sourceFile = path.join(directory, 'source')
    writeFileSync(sourceFile, original)
    const result = spawnSync('git', ['--no-pager', 'diff', '--no-index', '--no-ext-diff', '--no-textconv', '--no-color', '--', sourceFile, target], {
      encoding: 'utf8',
      maxBuffer: 16 * 1_024 * 1_024,
    })
    if (result.error || (result.status !== 0 && result.status !== 1)) {
      throw new Error(`Could not compare adaptation: ${result.error?.message ?? result.stderr}`)
    }
    return result.stdout || 'No differences\n'
  }
  finally {
    rmSync(directory, {
      recursive: true,
      force: true,
    })
  }
}

/** @param {string} checkout @param {string} commit */
function gitSource(checkout, commit) {
  /** @param {...string} args */
  const git = (...args) => execFileSync('git', ['-C', checkout, ...args], {
    maxBuffer: 16 * 1_024 * 1_024,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  if (git('cat-file', '-t', commit).toString().trim() !== 'commit') {
    throw new Error(`Source revision is not a Git commit: ${commit}`)
  }
  const pinned = git('ls-tree', '-r', '-t', '-z', commit).toString().split('\0').filter(Boolean)
  const tree = new Map(pinned.map((row) => {
    const tab = row.indexOf('\t')
    const [mode, kind, id] = row.slice(0, tab).split(' ')
    return [row.slice(tab + 1), {
      mode,
      kind,
      id,
    }]
  }))
  /** @type {Map<string, Buffer>} */
  const blobs = new Map()
  /** @param {string} source */
  function readBlob(source) {
    const entry = tree.get(source)
    if (entry?.kind !== 'blob' || entry.mode === '120000') {
      throw new Error(`Expected a regular file in pinned source: ${source}`)
    }
    let bytes = blobs.get(entry.id)
    if (!bytes) {
      bytes = git('cat-file', 'blob', entry.id)
      blobs.set(entry.id, bytes)
    }
    return bytes
  }

  return {
    tree,
    readBlob,
  }
}

/** @param {string} root @param {string} manifestPath */
function releaseSource(root, manifestPath) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  if (!isRecord(manifest) || manifest.schemaVersion !== 1
    || typeof manifest.commit !== 'string' || !/^[a-f\d]{40}$/.test(manifest.commit)
    || !isRecord(manifest.files) || Object.keys(manifest.files).length === 0) {
    throw new Error('Invalid release manifest: expected schemaVersion 1, commit and files')
  }
  /** @type {Map<string, TreeEntry>} */
  const tree = new Map()
  /** @type {Map<string, Buffer>} */
  const blobs = new Map()
  const folded = new Map()
  for (const [name, digest] of Object.entries(manifest.files)) {
    if (!isRelativePath(name) || typeof digest !== 'string' || !/^[a-f\d]{64}$/.test(digest)) {
      throw new Error(`Invalid release manifest file: ${name}`)
    }
    const parts = name.split('/')
    for (let index = 1; index <= parts.length; index++) {
      const current = parts.slice(0, index).join('/')
      const kind = index === parts.length ? 'blob' : 'tree'
      const previous = folded.get(current.toLowerCase())
      if (previous && previous !== current) {
        throw new Error(`Case-colliding release path: ${current}`)
      }
      folded.set(current.toLowerCase(), current)
      if (tree.has(current) && tree.get(current)?.kind !== kind) {
        throw new Error(`File/directory collision in release: ${current}`)
      }
      tree.set(current, {
        kind,
        mode: kind === 'tree' ? '040000' : '100644',
        id: current,
      })
    }
  }
  const errors = []
  for (const [name, digest] of Object.entries(manifest.files)) {
    try {
      const entry = recipientEntry(root, name)
      if (!entry?.stat.isFile()) {
        errors.push(`Missing release file: ${name}`)
        continue
      }
      const bytes = readFileSync(entry.target)
      if (createHash('sha256').update(bytes).digest('hex') !== digest) {
        errors.push(`Modified release file: ${name}`)
      }
      else {
        blobs.set(name, bytes)
      }
    }
    catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
    }
  }
  for (const name of directoryFiles(root, '').map((name) => name.slice(1))) {
    if (!Object.hasOwn(manifest.files, name)) {
      errors.push(`Extra release file: ${name}`)
    }
  }
  if (errors.length > 0) {
    throw new Error(errors.join('\nERROR: '))
  }
  process.stdout.write(`Release source verification: ${blobs.size} files verified.\n`)
  return {
    commit: manifest.commit,
    tree,
    /** @param {string} name */
    readBlob(name) {
      const bytes = blobs.get(name)
      if (!bytes) {
        throw new Error(`Expected a regular file in release: ${name}`)
      }
      return bytes
    },
  }
}

/** @param {string} manifestPath @param {string} checkout @param {ReturnType<typeof releaseSource>} [release] */
function verify(manifestPath, checkout, release) {
  const recipient = realpathSync(path.dirname(manifestPath))
  const manifest = parseManifest(JSON.parse(readFileSync(manifestPath, 'utf8')))
  const { commit } = manifest.source
  if (release && release.commit !== commit) {
    throw new Error('Release commit does not match import source.commit')
  }
  const { tree, readBlob } = release ?? gitSource(checkout, commit)
  /** @type {Record<string, Skill>} */
  const catalog = JSON.parse(readBlob('catalog.json').toString()).skills
  /** @type {Snapshot[]} */
  const snapshots = JSON.parse(readBlob('upstream/manifest.json').toString()).sources
  const copies = requiredCopies(manifest, catalog, snapshots, tree)
  const errors = []
  for (const source of copies) {
    if (tree.get(source)?.kind !== 'tree' || !manifest.materials.some((item) => item.mode === 'copy' && item.source === source)) {
      errors.push(`Missing complete copy mapping: ${source}`)
    }
  }

  const copyMappings = manifest.materials.filter((item) => item.mode === 'copy')

  /**
   * @param {string} source
   * @param {string} destination
   * @param {Buffer} bytes
   */
  function checkCopiedLinks(source, destination, bytes) {
    for (const href of inlineMarkdownLinks(markdownBody(bytes.toString('utf8')))) {
      const pathname = href.split(/[?#]/, 1)[0]
      if (!pathname || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(pathname)) {
        continue
      }
      let relative
      try {
        relative = decodeURIComponent(pathname)
      }
      catch {
        continue
      }
      const sourceTarget = path.posix.resolve('/', path.posix.dirname(source), relative).slice(1)
      const destinations = copyMappings
        .filter((item) => sourceTarget === item.source || sourceTarget.startsWith(`${item.source}/`))
        .map((item) => item.destination + sourceTarget.slice(item.source.length))
      const actual = path.posix.resolve('/', path.posix.dirname(destination), relative).slice(1)
      if (tree.has(sourceTarget) && destinations.length > 0 && !destinations.includes(actual)) {
        errors.push(`Broken copied link: ${destination} → ${href}`)
      }
    }
  }

  let adaptations = 0
  for (const item of manifest.materials) {
    try {
      const source = tree.get(item.source)
      if (!source) {
        throw new Error(`Missing pinned source: ${item.source}`)
      }
      const target = recipientEntry(recipient, item.destination)
      if (!target) {
        throw new Error(`Missing recipient path: ${item.destination}`)
      }
      if (item.mode === 'adaptation') {
        if (!target.stat.isFile()) {
          throw new Error(`Expected adaptation file: ${item.destination}`)
        }
        const diff = adaptationDiff(readBlob(item.source), target.target)
        process.stdout.write(`REVIEW ${item.destination} (from ${item.source})\nReason: ${item.reason}\nChecks: ${item.checks.join(', ')}\n${diff}`)
        adaptations++
        continue
      }
      if (target.stat.isDirectory() !== (source.kind === 'tree')) {
        throw new Error(`File/directory mismatch: ${item.destination}`)
      }

      const files = source.kind === 'tree'
        ? [...tree].filter(([name, entry]) => name.startsWith(`${item.source}/`) && entry.kind !== 'tree').map(([name]) => name)
        : [item.source]
      const expected = new Set()
      for (const sourceName of files) {
        const destination = item.destination + sourceName.slice(item.source.length)
        expected.add(destination)
        try {
          const file = recipientEntry(recipient, destination)
          if (!file?.stat.isFile()) {
            errors.push(`Missing file: ${destination}`)
          }
          else {
            const original = readBlob(sourceName)
            if (!readFileSync(file.target).equals(original)) {
              errors.push(`Modified copy: ${destination}`)
            }
            else if (sourceName.endsWith('.md')) {
              checkCopiedLinks(sourceName, destination, original)
            }
          }
        }
        catch (error) {
          errors.push(error instanceof Error ? error.message : String(error))
        }
      }
      if (target.stat.isDirectory()) {
        for (const file of directoryFiles(target.target, item.destination)) {
          if (!expected.has(file)) {
            errors.push(`Extra file in copy: ${file}`)
          }
        }
      }
    }
    catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  for (const error of errors) {
    console.error(`ERROR: ${error}`)
  }
  if (errors.length > 0) {
    process.exitCode = 1
  }
  process.stdout.write(`Import verification: ${errors.length} errors; ${adaptations} adaptations for review.\n`)
}

try {
  const args = process.argv.slice(2)
  const releaseIndex = args.indexOf('--release-manifest')
  let releaseManifest
  if (releaseIndex !== -1) {
    releaseManifest = args[releaseIndex + 1]
    if (!releaseManifest || releaseManifest.startsWith('--')) {
      throw new Error('Expected a path after --release-manifest')
    }
    args.splice(releaseIndex, 2)
  }
  const [manifest, checkout, extra] = args
  if (!manifest || !checkout || extra !== undefined || (manifest === '--verify-source' && !releaseManifest)) {
    throw new Error('Usage: node verify-import.mjs <recipient-manifest.json|--verify-source> <toolkit-directory> [--release-manifest <files.json>]')
  }
  const source = path.resolve(checkout)
  const release = releaseManifest ? releaseSource(source, path.resolve(releaseManifest)) : undefined
  if (manifest !== '--verify-source') {
    verify(path.resolve(manifest), source, release)
  }
}
catch (error) {
  console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}
