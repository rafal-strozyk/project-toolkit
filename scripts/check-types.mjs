import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const strict = ['--strict', '--noEmit', '--types', 'node']

/**
 * @param {string} checker Type checker entry point within node_modules.
 * @param {string[]} args Compiler arguments.
 */
function check(checker, args) {
  execFileSync(process.execPath, [join(root, 'node_modules', checker), ...args], {
    cwd: root,
    stdio: 'inherit',
  })
}

/**
 * @param {string} file Markdown path relative to the repository root.
 * @param {('ts' | 'vue')[]} languages Expected fenced blocks, in document order.
 * @returns {string[]} Contents of the fenced blocks.
 */
function snippets(file, languages) {
  const source = readFileSync(join(root, file), 'utf8')
  const blocks = [...source.matchAll(/^```(ts|vue)\r?\n([\s\S]*?)^```[\t ]*\r?$/gm)]
  if (blocks.length !== languages.length || blocks.some((block, index) => block[1] !== languages[index])) {
    throw new Error(`Update the typecheck fixture for ${file}: expected blocks ${languages.join(', ')}`)
  }
  return blocks.map((block) => block[2])
}

const tsc = 'typescript/bin/tsc'
const nodeFlags = ['--ignoreConfig', ...strict, '--module', 'NodeNext', '--allowJs', '--checkJs']
check(tsc, [
  ...nodeFlags,
  'scripts/check-types.mjs',
  'evaluations/visual-comparison/check.mjs',
  'scripts/check-evaluations.mjs',
  'scripts/check-tested-versions.mjs',
  'scripts/lint-staged.config.js',
  'scripts/validate-skills.mjs',
  'scripts/validate-skills.test.mjs',
  'scripts/verify-import.mjs',
  'scripts/verify-import.test.mjs',
  'skills/ci/assets/github-actions/scripts/ci/playwright-summary.ts',
  'skills/code-quality/assets/vue-quality/lint-staged.config.js',
  'skills/code-quality/assets/vue-quality/scripts/format-vue-styles.mjs',
  'skills/code-quality/assets/constants/javascript/deepFreeze.js',
  'skills/code-quality/assets/constants/javascript/httpStatus.js',
])
// Antfu 10.0.0 has errors in its declarations. Keep this exception scoped to the configs.
check(tsc, [...nodeFlags, '--skipLibCheck', 'eslint.config.js'])

const directory = mkdtempSync(join(tmpdir(), 'toolkit-types-'))
try {
  symlinkSync(join(root, 'node_modules'), join(directory, 'node_modules'), 'junction')
  for (const [name, file] of Object.entries({
    axios: 'skills/axios/SKILL.md',
    pinia: 'skills/pinia/SKILL.md',
    tailwind: 'skills/tailwind/references/styling.md',
  })) {
    writeFileSync(join(directory, `${name}.ts`), snippets(file, ['ts'])[0])
  }

  const tracking = snippets('skills/axios/references/request-tracking.md', ['ts', 'ts', 'ts'])
  const assets = join(root, 'skills/axios/assets/request-tracking').replaceAll('\\', '/')
  writeFileSync(join(directory, 'request-tracking.ts'), [
    'import type { InternalAxiosRequestConfig } from \'axios\'',
    'import { createPinia } from \'pinia\'',
    `import { createTrackedClient } from ${JSON.stringify(`${assets}/client`)}`,
    `import { useRequestsStore } from ${JSON.stringify(`${assets}/requests`)}`,
    'const pinia = createPinia()',
    'const { signal } = new AbortController()',
    ...tracking,
  ].join('\n'))

  const [script, template] = snippets('skills/forms/references/shadcn-vee-validate.md', ['ts', 'vue'])
  writeFileSync(join(directory, 'ExampleForm.vue'), [
    template,
    '<script setup lang="ts">',
    script,
    // Project-local components provide these public contracts in the documented example.
    'import { defineComponent } from \'vue\'',
    'const Field = defineComponent({ props: { dataInvalid: Boolean } })',
    'const FieldLabel = defineComponent({ props: { for: String } })',
    'const FieldError = defineComponent({ props: { id: String, errors: Array<string> } })',
    'const Input = defineComponent({ props: { id: String, type: String, autocomplete: String, \'aria-invalid\': Boolean, \'aria-describedby\': String, modelValue: [String, Number] }, emits: [\'update:modelValue\'] })',
    '</script>',
  ].join('\n'))

  const config = join(directory, 'tsconfig.json')
  const fromRoot = (/** @type {string} */ pattern) => join(root, pattern).replaceAll('\\', '/')
  writeFileSync(config, JSON.stringify({
    compilerOptions: {
      strict: true,
      noEmit: true,
      module: 'ESNext',
      moduleResolution: 'Bundler',
      types: ['node'],
      lib: ['ESNext', 'DOM', 'DOM.Iterable'],
    },
    vueCompilerOptions: { strictTemplates: true },
    include: [
      '*.ts',
      '*.vue',
      fromRoot('skills/api-contracts/assets/vue-query-cache/src/catalog.ts'),
      fromRoot('skills/code-quality/assets/constants/typescript/*.ts'),
      fromRoot('skills/code-quality/assets/vue-quality/src/env.d.ts'),
      fromRoot('skills/migration/assets/visual-comparison/*.ts'),
    ],
  }))
  check('vue-tsc/bin/vue-tsc.js', ['--project', config])
}
finally {
  rmSync(directory, {
    recursive: true,
    force: true,
  })
}
