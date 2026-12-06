import type { Stage } from './comparison.config'
import { realpathSync } from 'node:fs'
import path from 'node:path'
import { comparison } from './comparison.config'

function canonical(directory: string): string {
  try {
    return realpathSync(directory)
  }
  catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return path.join(canonical(path.dirname(directory)), path.basename(directory))
    }
    throw error
  }
}

function contains(parent: string, child: string) {
  const relative = path.relative(parent, child)
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))
}

// Validate at config load, before Playwright can clean its output directory.
const entries = Object.entries({
  ...comparison.directories,
  runner: '.visual-artifacts/migration/runner',
})
  .map(([key, directory]) => [key, canonical(path.resolve(directory))] as const)
for (const [index, entry] of entries.entries()) {
  for (const other of entries.slice(index + 1)) {
    if (contains(entry[1], other[1]) || contains(other[1], entry[1])) {
      throw new Error('Source, A, B and runner directories must be distinct and must not contain each other')
    }
  }
}

export const directories = Object.fromEntries(entries) as Record<Stage | 'runner', string>
