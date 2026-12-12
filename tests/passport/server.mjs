import { createServer } from 'node:http'
import { createServer as createTls } from 'node:https'
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, extname, sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { build as buildStudio } from 'vite'

// Ephemeral test certificate. Browser test transport trusts this certificate for
// studio.example.com only. The operating system's DNS and trust store stay untouched.
const tmp = mkdtempSync(join(tmpdir(), 'passport-https-'))
const key = join(tmp, 'key.pem'),
  cert = join(tmp, 'cert.pem')
const cleanup = () => rmSync(tmp, { recursive: true, force: true })
process.on('exit', cleanup)
process.on('SIGTERM', () => process.exit(0))
let openssl = 'openssl'
if (process.platform === 'win32') {
  const gitBin = execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim()
  const bundled = resolve(gitBin, '../../../usr/bin/openssl.exe')
  if (existsSync(bundled)) openssl = bundled
}
execFileSync(
  openssl,
  [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-days',
    '1',
    '-subj',
    '/CN=studio.example.com',
    '-addext',
    'subjectAltName=DNS:studio.example.com',
    '-keyout',
    key,
    '-out',
    cert
  ],
  { stdio: 'ignore' }
)
const entry = await build({
  stdin: { contents: "import * as api from '@implets/passport'; import * as core from '@implets/core'; window.bp=api; window.implets=core", resolveDir: process.cwd() },
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser'
})
const root = resolve('apps/playground/dist')
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
}
const offRoot = join(tmp, 'off')
process.env.VITE_PASSPORT = 'off'
await buildStudio({
  root: resolve('apps/playground'),
  base: '/off/',
  configFile: resolve('apps/playground/vite.config.ts'),
  logLevel: 'error',
  build: { outDir: offRoot }
})
function serve(req, res) {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname
    if (pathname === '/passport/') {
      res.setHeader('Content-Type', mime['.html'])
      res.end('<h1>Owner booklet</h1>')
      return
    }
    if (pathname === '/fixture-cert') {
      res.end(readFileSync(cert))
      return
    }
    if (pathname === '/fixture.js') {
      res.setHeader('Content-Type', mime['.js'])
      res.end(entry.outputFiles[0].contents)
      return
    }
    if (pathname === '/passport.css') {
      res.setHeader('Content-Type', 'text/css')
      res.end(readFileSync('packages/passport/dist/passport.css'))
      return
    }
    if (pathname === '/fixture.html') {
      res.setHeader('Content-Type', mime['.html'])
      res.end(
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/passport.css"><main></main><script src="/fixture.js"></script>'
      )
      return
    }
    if (pathname.startsWith('/fonts/') && /^\/fonts\/[a-z-]+\.woff2$/.test(pathname)) {
      res.setHeader('Content-Type', mime['.woff2'])
      res.end(readFileSync(join('packages/passport', pathname)))
      return
    }
    const folder = pathname.startsWith('/off/') ? offRoot : root
    const path = folder === offRoot ? pathname.slice(4) : pathname
    const file = resolve(folder, '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(folder + sep)) throw Error()
    res.setHeader('Content-Type', mime[extname(file)] ?? 'application/octet-stream')
    res.end(readFileSync(file))
  } catch {
    res.writeHead(404)
    res.end()
  }
}
createTls({ key: readFileSync(key), cert: readFileSync(cert) }, serve).listen(42819, '127.0.0.1')
createServer(serve).listen(42818, '127.0.0.1')
