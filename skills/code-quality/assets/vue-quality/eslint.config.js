import antfu from '@antfu/eslint-config'

export default antfu({
  type: 'app',
  ignores: [
    '.skills/**',
    'pnpm-lock.yaml',
    'project/**',
    'dist/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    '.visual-artifacts/**',
    'public/mockServiceWorker.js',
    '**/node_modules/**',
    '.idea/**',
  ],
  vue: true,
  typescript: {
    tsconfigPath: 'tsconfig.json',
    filesTypeAware: ['src/**/*.ts', 'src/**/*.vue', 'tests/**/*.ts', 'vite.config.ts', 'playwright*.config.ts'],
    overridesTypeAware: {
      'ts/no-floating-promises': 'error',
      'ts/no-misused-promises': 'error',
    },
  },
  stylistic: {
    indent: 2,
    quotes: 'single',
    semi: false,
  },
  lessOpinionated: true,
  jsx: false,
  jsonc: true,
  yaml: true,
  toml: true,
  markdown: false,
  formatters: false,
  rules: {
    'vue/block-order': ['error', { order: ['template', 'script', 'style'] }],
    'vue/max-attributes-per-line': ['error', {
      singleline: 1,
      multiline: 1,
    }],
    'vue/first-attribute-linebreak': 'error',
    'vue/html-closing-bracket-newline': 'error',
    'vue/singleline-html-element-content-newline': ['error', { ignoreWhenNoAttributes: false }],
    'vue/multiline-html-element-content-newline': 'error',
    'style/arrow-parens': ['error', 'always'],
    'antfu/consistent-list-newline': ['error', { ObjectExpression: false }],
    'style/object-curly-newline': ['error', { ObjectExpression: {
      minProperties: 2,
      multiline: false,
      consistent: false,
    } }],
    'style/object-property-newline': ['error', { allowAllPropertiesOnSameLine: false }],
    'style/quote-props': ['error', 'as-needed'],
    'vue/quote-props': ['error', 'as-needed'],
    'style/no-trailing-spaces': ['error', {
      skipBlankLines: false,
      ignoreComments: false,
    }],
    'test/prefer-lowercase-title': ['error', { ignoreTopLevelDescribe: true }],
  },
}, {
  files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'],
  rules: { 'unicorn/numeric-separators-style': ['error', {
    onlyIfContainsSeparator: true,
    number: {
      onlyIfContainsSeparator: false,
      minimumDigits: 4,
      groupLength: 3,
    },
  }] },
}, {
  files: ['pnpm-workspace.yaml'],
  // Keep the project's installation policy instead of adding Antfu's settings.
  rules: { 'pnpm/yaml-enforce-settings': ['error', { settings: {
    minimumReleaseAge: 10_080,
    minimumReleaseAgeStrict: true,
    minimumReleaseAgeIgnoreMissingTime: false,
    trustLockfile: false,
    engineStrict: true,
  } }] },
})
