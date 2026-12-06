import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { inlineMarkdownLinks, markdownBody } from './markdown-links.mjs'

/**
 * @typedef {{ name: string, commit: string, destination: string, licenseFile: string, integrity?: Record<string, string> }} Source
 * @typedef {{ schemaVersion: number, integrityFormat: string, sources: Source[] }} Manifest
 * @typedef {{ requiredSkills?: string[], requiredUpstream: string[], optionalUpstream?: string[], variants: Record<string, string[]>, conventions: string[] }} Selection
 * @typedef {{ schemaVersion: number, skills?: Record<string, Selection> }} Catalog
 */

const root = fileURLToPath(new URL('../', import.meta.url))
const rootDirectory = path.resolve(root)
const skillsRoot = path.join(root, 'skills')
const upstreamRoot = path.join(root, 'upstream')
/** @type {Manifest} */
const manifest = JSON.parse(readFileSync(path.join(upstreamRoot, 'manifest.json'), 'utf8'))
/** @type {string[]} */
const errors = []
/** @type {string[]} */
const warnings = []
/** @param {string} file */
const relative = (file) => path.relative(root, file).split(path.sep).join('/')

/**
 * @param {string} directory
 * @param {string[]} excludedDirectories
 * @returns {string[]} Paths of files in the directory tree.
 */
function walk(directory, excludedDirectories = []) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !entry.isDirectory() || !excludedDirectories.includes(entry.name))
    .flatMap((entry) => {
      const target = path.join(directory, entry.name)
      return entry.isDirectory() ? walk(target, excludedDirectories) : [target]
    })
}

/** @type {Map<string, Set<string>>} */
const anchorsByFile = new Map()

/** @param {string} file */
function markdownAnchors(file) {
  const cached = anchorsByFile.get(file)
  if (cached) {
    return cached
  }

  const body = markdownBody(readFileSync(file, 'utf8'))
  const headings = new Set()
  for (const match of body.matchAll(/^ {0,3}#{1,6}[\t ]+(\S.*)$|^ {0,3}(\S[^\r\n]*)\r?\n {0,3}(?:=+|-+)[\t ]*\r?$/gm)) {
    const base = (match[1] ?? match[2])
      .trim()
      .replace(/[\t ]+#+$/, '')
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]*>/g, '')
      .replace(/(?<![\p{L}\p{N}])(_{1,3})(?=\S)(.*?)\1(?![\p{L}\p{N}])/gu, '$2')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '')
      .replaceAll(' ', '-')

    let anchor = base
    for (let suffix = 1; headings.has(anchor); suffix++) {
      anchor = `${base}-${suffix}`
    }
    headings.add(anchor)
  }

  const anchors = new Set(headings)
  for (const match of body.matchAll(/<a\b[^>]*?\s(?:name|id)\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*>/gi)) {
    anchors.add(match[1] ?? match[2])
  }
  anchorsByFile.set(file, anchors)
  return anchors
}

/**
 * @param {string} file
 * @param {boolean} upstream
 */
function checkLinks(file, upstream) {
  const body = markdownBody(readFileSync(file, 'utf8'))
  const messages = upstream ? warnings : errors
  for (const href of inlineMarkdownLinks(body)) {
    if (/^(?:file:|\/(?!\/)|[a-z]:[\\/])/i.test(href)) {
      messages.push(`${relative(file)}: local link outside the toolkit ${href}`)
      continue
    }
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) {
      continue
    }
    let target
    let anchor
    try {
      const hash = href.indexOf('#')
      const pathname = (hash < 0 ? href : href.slice(0, hash)).split('?')[0]
      target = pathname ? path.resolve(path.dirname(file), decodeURIComponent(pathname)) : file
      anchor = hash < 0 ? '' : decodeURIComponent(href.slice(hash + 1))
    }
    catch {
      messages.push(`${relative(file)}: invalid URL ${href}`)
      continue
    }
    if (target !== rootDirectory && !target.startsWith(`${rootDirectory}${path.sep}`)) {
      messages.push(`${relative(file)}: local link outside the toolkit ${href}`)
      continue
    }
    if (!existsSync(target)) {
      messages.push(`${relative(file)}: missing local link ${href}`)
      continue
    }
    if (anchor && target.endsWith('.md') && !markdownAnchors(target).has(anchor)) {
      messages.push(`${relative(file)}: missing Markdown anchor ${href}`)
    }
  }
}

const localSkills = readdirSync(skillsRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== 'upstream')
const guide = readFileSync(path.join(root, 'README.md'), 'utf8')

for (const entry of localSkills) {
  const file = path.join(skillsRoot, entry.name, 'SKILL.md')
  if (!existsSync(file)) {
    errors.push(`${entry.name}: missing SKILL.md`)
    continue
  }
  const body = readFileSync(file, 'utf8')
  const frontmatter = body.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1]
  const name = frontmatter?.match(/^name:[\t ]*(\S[^\r\n]*)$/m)?.[1]
  const description = frontmatter?.match(/^description:[\t ]*(\S[^\r\n]*)$/m)?.[1]
  if (name !== entry.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name ?? '') || name.length > 64) {
    errors.push(`${relative(file)}: invalid or mismatched name`)
  }
  if (!description?.trim()) {
    errors.push(`${relative(file)}: missing description`)
  }
  if (!guide.includes(`skills/${entry.name}/SKILL.md`)) {
    errors.push(`${relative(file)}: missing guide entry`)
  }
}

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.md')) {
    checkLinks(path.join(root, entry.name), false)
  }
}
for (const directory of ['evaluations', 'templates']) {
  const files = walk(path.join(root, directory), ['.git', 'node_modules'])
  for (const file of files.filter((file) => file.endsWith('.md'))) {
    checkLinks(file, false)
  }
}
for (const file of [...walk(skillsRoot), ...walk(upstreamRoot)].filter((file) => file.endsWith('.md'))) {
  const upstream = file.startsWith(`${upstreamRoot}${path.sep}`)
    && relative(file) !== 'upstream/README.md'
  // License evidence is preserved as-is, including links outside the imported subset.
  if (path.basename(file) === 'UPSTREAM-README.md') {
    continue
  }
  checkLinks(file, upstream)
}

if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.sources)) {
  errors.push('Unsupported upstream manifest format')
}
if (manifest.integrityFormat !== 'sha256-utf8-lf') {
  errors.push('Unsupported integrity format')
}
const tracked = new Set()
for (const source of manifest.sources) {
  if (!/^[a-f0-9]{40}$/.test(source.commit)) {
    errors.push(`${source.name}: invalid commit`)
  }
  const destination = path.resolve(root, source.destination)
  const boundary = path.relative(upstreamRoot, destination)
  if (boundary.startsWith('..') || path.isAbsolute(boundary)) {
    errors.push(`${source.name}: destination outside upstream`)
    continue
  }
  if (!existsSync(path.join(destination, 'SKILL.md'))
    || !existsSync(path.join(destination, source.licenseFile))) {
    errors.push(`${source.name}: missing skill or license evidence`)
  }
  if (!source.integrity || Object.keys(source.integrity).length === 0) {
    errors.push(`${source.name}: missing integrity inventory`)
    continue
  }
  for (const [name, expected] of Object.entries(source.integrity)) {
    const file = path.resolve(destination, name)
    const inside = path.relative(destination, file)
    if (inside.startsWith('..') || path.isAbsolute(inside)) {
      errors.push(`${source.name}: invalid integrity path ${name}`)
      continue
    }
    tracked.add(file)
    if (!existsSync(file)) {
      errors.push(`${relative(file)}: missing imported file`)
      continue
    }
    const actual = createHash('sha256')
      .update(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'))
      .digest('hex')
    if (actual !== expected) {
      errors.push(`${relative(file)}: upstream integrity mismatch`)
    }
  }
  if (existsSync(destination)) {
    for (const file of walk(destination)) {
      if (!tracked.has(file)) {
        errors.push(`${relative(file)}: untracked upstream file`)
      }
    }
  }
}

/** @type {Catalog} */
const catalog = JSON.parse(readFileSync(path.join(root, 'catalog.json'), 'utf8'))
if (catalog.schemaVersion !== 1 || !catalog.skills) {
  errors.push('Unsupported catalog format')
}
for (const entry of localSkills) {
  const selection = catalog.skills?.[entry.name]
  if (!selection) {
    errors.push(`${entry.name}: missing catalog entry`)
    continue
  }
  const invalidFields = [
    ['requiredUpstream', Array.isArray(selection.requiredUpstream)],
    ['variants', selection.variants && typeof selection.variants === 'object' && !Array.isArray(selection.variants)],
    ['conventions', Array.isArray(selection.conventions)],
  ].filter(([, valid]) => !valid)
  if (invalidFields.length > 0) {
    for (const [field] of invalidFields) {
      errors.push(`catalog.json: skills.${entry.name}.${field}: missing or invalid required field`)
    }
    continue
  }
  for (const dependency of selection.requiredSkills ?? []) {
    if (!catalog.skills?.[dependency] || !existsSync(path.join(skillsRoot, dependency, 'SKILL.md'))) {
      errors.push(`${entry.name}: missing skill dependency ${dependency}`)
    }
  }
  const required = [...selection.requiredUpstream, ...Object.values(selection.variants).flat()]
  for (const dependency of required) {
    if (!manifest.sources.some((source) => source.name === dependency)) {
      errors.push(`${entry.name}: missing upstream dependency ${dependency}`)
    }
  }
  for (const dependency of selection.optionalUpstream ?? []) {
    if (!manifest.sources.some((source) => source.name === dependency)) {
      errors.push(`${entry.name}: missing optional upstream dependency ${dependency}`)
    }
  }
  for (const reference of selection.conventions) {
    const target = path.resolve(skillsRoot, entry.name, reference)
    if (!target.startsWith(`${path.join(skillsRoot, entry.name)}${path.sep}`) || !existsSync(target)) {
      errors.push(`${entry.name}: missing or invalid convention ${reference}`)
    }
  }
}
for (const name of Object.keys(catalog.skills ?? {})) {
  if (!localSkills.some((entry) => entry.name === name)) {
    errors.push(`${name}: catalog points to missing skill`)
  }
}

for (const warning of warnings) {
  console.warn(`UPSTREAM WARNING: ${warning}`)
}
for (const error of errors) {
  console.error(`ERROR: ${error}`)
}
console.log(`${localSkills.length} local skills; ${manifest.sources.length} imported skills; ${tracked.size} imported files checked.`)
console.log(`${errors.length} errors; ${warnings.length} upstream link warnings. External links and API semantics are not checked.`)
process.exitCode = errors.length > 0 ? 1 : 0
