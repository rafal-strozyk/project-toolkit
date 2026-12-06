export default {
  '*.{js,mjs,cjs,ts,mts,cts,json,jsonc,json5,yaml,yml,toml}': 'eslint --config eslint.config.js --fix --max-warnings 0 --no-warn-ignored',
  '*.vue': [
    'eslint --config eslint.config.js --fix --max-warnings 0 --no-warn-ignored',
    'node scripts/format-vue-styles.mjs --write',
  ],
  '*.{css,scss,html,md}': 'prettier --write',
}
