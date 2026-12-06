import { GLOB_MARKDOWN, markdown } from '@antfu/eslint-config'
import vueQuality from './skills/code-quality/assets/vue-quality/eslint.config.js'

export default vueQuality
  .append({ ignores: ['upstream/**', '**/dist/**', '**/coverage/**', '**/playwright-report/**', '**/test-results/**', '**/.visual-artifacts/**'] })
  .append(markdown({ componentExts: ['vue'] }))
  .setDefaultIgnores((ignores) => [...ignores, GLOB_MARKDOWN])
  // Prettier owns the Markdown document. ESLint checks its code blocks.
  .remove('antfu/markdown/rules')
  .override('antfu/markdown/disables/code', (config) => ({
    ...config,
    // Inherit the profile's formatting rules while keeping snippet-specific lint exceptions.
    rules: Object.fromEntries(Object.entries(config.rules ?? {}).filter(([rule]) => !rule.startsWith('style/'))),
  }))
