import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dir = mkdtempSync(join(tmpdir(), 'botport-consumer-'))
const npm = (args, cwd) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, stdio: 'pipe', encoding: 'utf8' })
try {
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'botport-consumer', private: true, type: 'module' })
  )
  const archives = ['core', 'botport'].map(pkg => {
    const [result] = JSON.parse(
      npm(['pack', '--ignore-scripts', '--json', '--pack-destination', dir], join(root, 'packages', pkg))
    )
    return './' + result.filename
  })
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', ...archives], dir)
  const installed = join(dir, 'node_modules', '@botlings', 'botport'),
    meta = JSON.parse(readFileSync(join(installed, 'package.json')))
  if (Object.keys(meta.dependencies ?? {}).length || !meta.peerDependencies['@botlings/core'])
    throw Error('Unexpected runtime dependencies')
  const fonts = readdirSync(join(installed, 'fonts')).filter(s => s.endsWith('.woff2'))
  const bytes = fonts.reduce((sum, font) => {
    const license = readFileSync(join(installed, 'fonts', font.replace('.woff2', '-OFL.txt')), 'utf8')
    if (!license.includes('SIL OPEN FONT LICENSE')) throw Error('Missing license for ' + font)
    return sum + readFileSync(join(installed, 'fonts', font)).byteLength
  }, 0)
  if (fonts.length !== 6 || bytes >= 200 * 1024) throw Error('Font bundle exceeds budget or is incomplete')
  writeFileSync(
    join(dir, 'consumer.ts'),
    "import { mountBotport, layoutShareCard, type BotportPublic, type CardOp } from '@botlings/botport'\nexport function mount(el:HTMLElement,p:BotportPublic):CardOp[] {mountBotport(el,p).destroy();return layoutShareCard(p)}\n"
  )
  execFileSync(
    process.execPath,
    [
      join(root, 'node_modules/typescript/bin/tsc'),
      '--strict',
      '--noEmit',
      '--target',
      'ES2022',
      '--module',
      'NodeNext',
      'consumer.ts'
    ],
    { cwd: dir, stdio: 'inherit' }
  )
  writeFileSync(
    join(dir, 'consumer.mjs'),
    "import * as bp from '@botlings/botport'\nimport { readFileSync } from 'node:fs'\nif(typeof bp.mountBotport !== 'function' || !readFileSync(new URL(import.meta.resolve('@botlings/botport/botport.css')),'utf8').includes('.bp-reader')) throw Error('Invalid installed entry points')\n"
  )
  execFileSync(process.execPath, ['consumer.mjs'], { cwd: dir, stdio: 'inherit' })
  console.log(
    'Packed JS, declarations, scoped CSS, core peer and six OFL fonts verified (' + bytes + ' font bytes).'
  )
} finally {
  if (resolve(dir).startsWith(resolve(tmpdir()) + sep + 'botport-consumer-'))
    rmSync(dir, { recursive: true, force: true })
}
