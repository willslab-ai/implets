import { resolve } from 'node:path'
import { buildSync } from 'esbuild'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Serve the same wardrobe in copied embeds, including before the npm packages are published.
// A classic script works on a different origin without requiring module CORS headers.
function embed(): Plugin {
  const fileName = 'assets/implet-face-v2.js'
  const bundle = () => buildSync({
    entryPoints: [resolve(__dirname, '../../packages/web-component/src/index.ts')],
    alias: {
      '@implets/core/studio-pack': resolve(__dirname, '../../packages/core/src/studio-pack.ts'),
      '@implets/core': resolve(__dirname, '../../packages/core/src/index.ts')
    },
    format: 'iife', target: 'es2022', bundle: true, minify: true, write: false
  }).outputFiles[0].text
  return {
    name: 'implet-embed',
    configureServer(server) {
      server.middlewares.use('/' + fileName, (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript')
        res.end(bundle())
      })
    },
    generateBundle() { this.emitFile({ type: 'asset', fileName, source: bundle() }) }
  }
}

export default defineConfig(({ mode }) => {
  const flag = loadEnv(mode, process.cwd(), 'VITE_').VITE_PASSPORT ?? process.env.VITE_PASSPORT ?? 'standalone'
  if (!['standalone', 'off'].includes(flag)) throw new Error('VITE_PASSPORT must be standalone or off')
  return {
    define: { 'import.meta.env.VITE_PASSPORT': JSON.stringify(flag) },
    plugins: [react(), embed()],
    resolve: {
      alias: {
        '@implets/passport/fonts': resolve(__dirname, '../../packages/passport/fonts'),
        '@implets/passport/passport.css': resolve(__dirname, '../../packages/passport/src/passport.css'),
        '@implets/passport': resolve(__dirname, '../../packages/passport/src/index.ts'),
        '@implets/react/studio.css': resolve(__dirname, '../../packages/react/src/implet-studio.css'),
        '@implets/react': resolve(__dirname, '../../packages/react/src/index.ts'),
        '@implets/core/studio-pack': resolve(__dirname, '../../packages/core/src/studio-pack.ts'),
        '@implets/core': resolve(__dirname, '../../packages/core/src/index.ts')
      }
    },
    server: {
      port: 5179
    }
  }
})
