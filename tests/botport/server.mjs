import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
const entry = await build({
  stdin: { contents: "import * as api from '@botlings/botport'; window.bp=api", resolveDir: process.cwd() },
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser'
})
const mime = {'.html':'text/html; charset=utf-8','.js':'application/javascript','.woff2':'font/woff2'}
function serve(req, res) {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname
    if (pathname === '/fixture.js') {
      res.setHeader('Content-Type', mime['.js'])
      res.end(entry.outputFiles[0].contents)
      return
    }
    if (pathname === '/botport.css') {
      res.setHeader('Content-Type', 'text/css')
      res.end(readFileSync('packages/botport/dist/botport.css'))
      return
    }
    if (pathname === '/fixture.html') {
      res.setHeader('Content-Type', mime['.html'])
      res.end(
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/botport.css"><main></main><script src="/fixture.js"></script>'
      )
      return
    }
    if (pathname.startsWith('/fonts/') && /^\/fonts\/[a-z-]+\.woff2$/.test(pathname)) {
      res.setHeader('Content-Type', mime['.woff2'])
      res.end(readFileSync(join('packages/botport', pathname)))
      return
    }
    res.writeHead(404);res.end()
  } catch {
    res.writeHead(404)
    res.end()
  }
}
createServer(serve).listen(42818, '127.0.0.1')
