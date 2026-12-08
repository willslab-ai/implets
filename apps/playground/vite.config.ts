import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const flag = loadEnv(mode, process.cwd(), 'VITE_').VITE_PASSPORT ?? process.env.VITE_PASSPORT ?? 'standalone'
  if (!['standalone', 'off'].includes(flag)) throw new Error('VITE_PASSPORT must be standalone or off')
  return {
    define: { 'import.meta.env.VITE_PASSPORT': JSON.stringify(flag) },
    plugins: [react()],
    resolve: {
      alias: {
        '@implets/passport/fonts': resolve(__dirname, '../../packages/passport/fonts'),
        '@implets/passport/passport.css': resolve(__dirname, '../../packages/passport/src/passport.css'),
        '@implets/passport': resolve(__dirname, '../../packages/passport/src/index.ts'),
        '@implets/react/studio.css': resolve(__dirname, '../../packages/react/src/implet-studio.css'),
        '@implets/react': resolve(__dirname, '../../packages/react/src/index.ts'),
        '@implets/core': resolve(__dirname, '../../packages/core/src/index.ts')
      }
    },
    server: {
      port: 5179
    }
  }
})
