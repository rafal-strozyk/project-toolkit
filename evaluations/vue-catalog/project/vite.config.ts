import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  cacheDir: '.cache/vite',
  test: {
    include: ['tests/**/*.spec.ts'],
    environment: 'jsdom',
    pool: 'forks',
    isolate: true,
  },
})
