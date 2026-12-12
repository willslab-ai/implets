import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@implets/passport/passport.css': resolve(__dirname, 'packages/passport/src/passport.css'),
      '@implets/passport/fonts': resolve(__dirname, 'packages/passport/fonts'),
      '@implets/passport': resolve(__dirname, 'packages/passport/src/index.ts'),
      '@implets/core/studio-pack': resolve(__dirname, 'packages/core/src/studio-pack.ts'),
      '@implets/core': resolve(__dirname, 'packages/core/src/index.ts'),
      '@implets/react': resolve(__dirname, 'packages/react/src/index.ts'),
      '@implets/web-component': resolve(__dirname, 'packages/web-component/src/index.ts')
    }
  },
  test: {
    environment: 'jsdom',
    include: ['packages/**/*.test.{ts,tsx}', 'apps/**/*.test.{ts,tsx}']
  }
})
