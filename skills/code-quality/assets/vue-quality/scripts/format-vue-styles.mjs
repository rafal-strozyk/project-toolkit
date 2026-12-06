import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import * as prettier from 'prettier'
import { parse } from 'vue/compiler-sfc'

const write = process.argv.includes('--write')
const sourceRoot = path.resolve('src')
const requested = process.argv.slice(2).filter((argument) => argument !== '--write')
const files = requested.length > 0
  ? requested.map((file) => path.resolve(file))
  : (await readdir(sourceRoot, { recursive: true })).map((file) => path.join(sourceRoot, file))

for (const file of files) {
  if (!file.startsWith(`${sourceRoot}${path.sep}`) || !file.endsWith('.vue')) {
    continue
  }
  const source = await readFile(file, 'utf8')
  const { descriptor, errors } = parse(source, { filename: file })
  if (errors.length > 0) {
    throw new Error(`Cannot parse ${file}: ${errors.join(', ')}`)
  }
  let formatted = source
  for (const style of [...descriptor.styles].reverse()) {
    if (style.src || style.lang !== 'scss') {
      continue
    }
    const options = await prettier.resolveConfig(file)
    const content = `\n${await prettier.format(style.content, {
      ...options,
      parser: 'scss',
    })}`
    formatted = formatted.slice(0, style.loc.start.offset) + content + formatted.slice(style.loc.end.offset)
  }
  if (formatted === source) {
    continue
  }
  if (write) {
    await writeFile(file, formatted)
  }
  else {
    console.error(`SCSS formatting: ${path.relative(process.cwd(), file)}`)
    process.exitCode = 1
  }
}
