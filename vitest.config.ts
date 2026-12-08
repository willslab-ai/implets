import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@botlings/botport/botport.css': resolve(__dirname, 'packages/botport/src/botport.css'),
      '@botlings/botport/fonts': resolve(__dirname, 'packages/botport/fonts'),
      '@botlings/botport': resolve(__dirname, 'packages/botport/src/index.ts'),
      '@botlings/core': resolve(__dirname, 'packages/core/src/index.ts'),
      '@botlings/react': resolve(__dirname, 'packages/react/src/index.ts'),
      '@botlings/web-component': resolve(__dirname, 'packages/web-component/src/index.ts')
    }
  },
  test: {
    environment: 'jsdom',
    include: ['packages/**/*.test.{ts,tsx}', 'apps/**/*.test.{ts,tsx}']
  }
})
