// Builds self-contained Botport design comps by inlining the @botlings/core dist bundle,
// shared.css, and shared.js into each *.tpl.html template.
//
// Usage (from repo root, after `npm run build:packages`):
//   node docs/comps/botport/build.mjs [path/to/core/dist/index.js] [booklet] [share-cards] [studio-flow]
// Outputs one self-contained HTML comp per template next to this script (git-ignored).
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const corePath = args.find(a => a.endsWith('.js')) ?? resolve(dir, '../../../packages/core/dist/index.js')
const names = args.filter(a => !a.endsWith('.js'))

let core = readFileSync(corePath, 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, '')
const m = core.match(/export\s*\{([^}]*)\};?\s*$/)
if (!m) throw new Error('export block not found in core bundle')
const map = m[1]
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)
  .map(s => {
    const [local, , exported] = s.split(/\s+/)
    return `${exported ?? local}:${local}`
  })
core = `(()=>{${core.slice(0, m.index)}\nwindow.BotlingsCore={${map.join(',')}};})();`
if (/<\/script/i.test(core)) throw new Error('core bundle contains </script')

const fonts = [
  ['space-grotesk','Space Grotesk','500 700'], ['jetbrains-mono','JetBrains Mono','500 700'],
  ['plus-jakarta-sans','Plus Jakarta Sans','400 700'], ['caveat','Caveat','600'],
  ['sacramento','Sacramento','400'], ['herr-von-muellerhoff','Herr Von Muellerhoff','400']
].map(([file,family,weight]) => {
  const data = readFileSync(join(dir, 'fonts', file + '.woff2')).toString('base64')
  const license = readFileSync(join(dir, 'fonts', file + '-OFL.txt'), 'utf8').replaceAll('*/', '* /')
  return `/* ${family}\n${license}\n*/\n@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2')}`
}).join('\n')
const css = fonts + '\n' + readFileSync(join(dir, 'shared.css'), 'utf8')
const js = readFileSync(join(dir, 'shared.js'), 'utf8')
for (const name of names.length ? names : ['booklet', 'share-cards', 'studio-flow']) {
  const out = readFileSync(join(dir, `${name}.tpl.html`), 'utf8')
    .replace('/*SHARED_CSS*/', () => css)
    .replace('/*BOTLINGS_CORE*/', () => core)
    .replace('/*SHARED_JS*/', () => js)
  writeFileSync(join(dir, `${name}.html`), out)
  console.log(`wrote ${name}.html (${out.length} chars)`)
}
