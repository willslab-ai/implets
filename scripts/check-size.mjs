import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const coreBundle = resolve(process.cwd(), 'packages/core/dist/index.js')
const raw = readFileSync(coreBundle)
const gz = gzipSync(raw, { level: 9 })
const rawKb = (raw.byteLength / 1024).toFixed(2)
const gzKb = (gz.byteLength / 1024).toFixed(2)
const budgetKb = 25 // Full @botlings/core (12 bodies + 40 base accessories + gaze physics + pack registry)

console.log(`@botlings/core bundle: ${rawKb} kB raw / ${gzKb} kB gzipped (${statSync(coreBundle).size} bytes)`)

if (gz.byteLength > budgetKb * 1024) {
  console.error(`ERROR: @botlings/core gzipped size (${gzKb} kB) exceeds hard budget (${budgetKb} kB)`)
  process.exit(1)
}
