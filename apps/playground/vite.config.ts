import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@botlings/react/studio.css': resolve(__dirname, '../../packages/react/src/botling-studio.css'),
      '@botlings/react': resolve(__dirname, '../../packages/react/src/index.ts'),
      '@botlings/core': resolve(__dirname, '../../packages/core/src/index.ts')
    }
  },
  server: {
    port: 5179
  }
})
