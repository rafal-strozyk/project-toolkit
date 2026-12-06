import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

/**
 * @typedef {{
 *   from?: string,
 *   version?: string,
 *   dependencies?: Record<string, Dependency>,
 *   devDependencies?: Record<string, Dependency>,
 *   optionalDependencies?: Record<string, Dependency>,
 * }} Dependency
 */

const root = fileURLToPath(new URL('../', import.meta.url))
/** @type {{ versions: Record<string, string>, transitiveExceptions: Record<string, Record<string, string>> }} */
const { versions, transitiveExceptions } = JSON.parse(readFileSync(join(root, 'tested-versions.json'), 'utf8'))
const lockfiles = [...new Set(execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
}).split('\0').filter((file) => basename(file) === 'pnpm-lock.yaml'))].sort()
const dependencyFields = /** @type {const} */ (['dependencies', 'devDependencies', 'optionalDependencies'])
/** @type {Set<string>} */
const errors = new Set()

for (const lockfile of lockfiles) {
  const cwd = join(root, dirname(lockfile))
  /** @type {Dependency[]} */
  const projects = JSON.parse(execFileSync('pnpm', ['list', '--ignore-workspace', '--lockfile-only', '--depth', 'Infinity', '--json'], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 20 * 1_024 * 1_024,
    shell: process.platform === 'win32',
  }))
  const exceptions = transitiveExceptions[lockfile] ?? {}

  /** @param {Dependency} project @param {boolean} direct */
  function checkDependencies(project, direct) {
    for (const field of dependencyFields) {
      for (const [key, dependency] of Object.entries(project[field] ?? {})) {
        const name = dependency.from ?? key
        const expected = versions[name]
        if (direct && !Object.hasOwn(versions, name)) {
          errors.add(`${lockfile}: add a tested version for direct dependency ${name}`)
        }
        else if (Object.hasOwn(versions, name) && dependency.version !== expected
          && (direct || !Object.hasOwn(exceptions, name) || dependency.version !== exceptions[name])) {
          errors.add(`${lockfile}: ${name} resolved to ${dependency.version}, expected ${expected}`)
        }
        checkDependencies(dependency, false)
      }
    }
  }

  for (const project of projects) {
    checkDependencies(project, true)
  }
}

if (errors.size > 0) {
  process.exitCode = 1
  for (const error of errors) {
    process.stderr.write(`${error}\n`)
  }
}
else {
  process.stdout.write(`Tested versions match across ${lockfiles.length} lockfiles.\n`)
}
