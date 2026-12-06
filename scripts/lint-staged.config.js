export default {
  '*.{js,mjs,cjs,ts,mts,cts,vue}': 'eslint --config eslint.config.js --fix --max-warnings 0 --no-warn-ignored',
  '*.md': [
    'prettier --write',
    'eslint --config eslint.config.js --fix --max-warnings 0 --no-warn-ignored',
  ],
}
