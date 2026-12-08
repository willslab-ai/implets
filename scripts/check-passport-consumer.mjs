import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dir = mkdtempSync(join(tmpdir(), 'passport-consumer-'))
const npm = (args, cwd) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, stdio: 'pipe', encoding: 'utf8' })
try {
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'passport-consumer', private: true, type: 'module' })
  )
  const archives = ['core', 'passport'].map(pkg => {
    const [result] = JSON.parse(
      npm(['pack', '--ignore-scripts', '--json', '--pack-destination', dir], join(root, 'packages', pkg))
    )
    return './' + result.filename
  })
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', ...archives], dir)
  const installed = join(dir, 'node_modules', '@implets', 'passport'),
    meta = JSON.parse(readFileSync(join(installed, 'package.json')))
  if (Object.keys(meta.dependencies ?? {}).length || !meta.peerDependencies['@implets/core'])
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
    "import { mountPassport, layoutShareCard, type PassportPublic, type CardOp } from '@implets/passport'\nexport function mount(el:HTMLElement,p:PassportPublic):CardOp[] {mountPassport(el,p).destroy();return layoutShareCard(p)}\n"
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
    "import * as pp from '@implets/passport'\nimport { readFileSync } from 'node:fs'\nif(typeof pp.mountPassport !== 'function' || !readFileSync(new URL(import.meta.resolve('@implets/passport/passport.css')),'utf8').includes('.pp-reader')) throw Error('Invalid installed entry points')\n"
  )
  execFileSync(process.execPath, ['consumer.mjs'], { cwd: dir, stdio: 'inherit' })
  console.log(
    'Packed JS, declarations, scoped CSS, core peer and six OFL fonts verified (' + bytes + ' font bytes).'
  )
} finally {
  if (resolve(dir).startsWith(resolve(tmpdir()) + sep + 'passport-consumer-'))
    rmSync(dir, { recursive: true, force: true })
}
