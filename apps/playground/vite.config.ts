import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const flag = loadEnv(mode, process.cwd(), 'VITE_').VITE_BOTPORT ?? process.env.VITE_BOTPORT ?? 'standalone'
  if (!['standalone', 'off'].includes(flag)) throw new Error('VITE_BOTPORT must be standalone or off')
  return {
    define: { 'import.meta.env.VITE_BOTPORT': JSON.stringify(flag) },
    plugins: [react()],
    resolve: {
      alias: {
        '@botlings/botport/fonts': resolve(__dirname, '../../packages/botport/fonts'),
        '@botlings/botport/botport.css': resolve(__dirname, '../../packages/botport/src/botport.css'),
        '@botlings/botport': resolve(__dirname, '../../packages/botport/src/index.ts'),
        '@botlings/react/studio.css': resolve(__dirname, '../../packages/react/src/botling-studio.css'),
        '@botlings/react': resolve(__dirname, '../../packages/react/src/index.ts'),
        '@botlings/core': resolve(__dirname, '../../packages/core/src/index.ts')
      }
    },
    server: {
      port: 5179
    }
  }
})
