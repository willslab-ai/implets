import { test, expect, identity } from './fixture'

for (const coverStyle of ['obsidian', 'navy-gold', 'emerald-gold', 'arctic-slate'])
  for (const pageStyle of ['cream', 'obsidian', 'ice']) {
    test('poster raster ' + coverStyle + ' / ' + pageStyle, async ({ page }) => {
      test.setTimeout(180000)
      await page.goto('/fixture.html')
      const result = await page.evaluate(
        async ({ base, coverStyle, pageStyle }) => {
          const files = [
            ['Space Grotesk', 'space-grotesk', '500 700'],
            ['JetBrains Mono', 'jetbrains-mono', '500 700'],
            ['Caveat', 'caveat', '600'],
            ['Sacramento', 'sacramento', '400'],
            ['Herr Von Muellerhoff', 'herr-von-muellerhoff', '400']
          ]
          await Promise.all(
            files.map(async ([family, file, weight]) => {
              const face = new FontFace(family, 'url(/fonts/' + file + '.woff2)', { weight })
              document.fonts.add(await face.load())
            })
          )
          let layouts = 0
          const extras = coverStyle === 'obsidian' && pageStyle === 'cream'
          const stamps = Array.from({ length: 128 }, (_, i) => ({
            issuer: 'world.example.com',
            stampId: 's' + i,
            earnedAt: i,
            tier: 'verified',
            shape: ['seal', 'rect', 'banner', 'hex', 'circle'][i % 5],
            title: 'W'.repeat(20),
            category: 'CATEGORY',
            meta: '★ ★ ★'
          }))
          for (const signatureStyle of ['clean', 'diplomat', 'flourish', 'scribble', 'doodle'])
            for (const displayName of [
              'Wj',
              'W'.repeat(14),
              ...(extras ? ['Will', 'WWWWWW', 'jygpqj', 'M'.repeat(12), 'W'.repeat(9)] : [])
            ])
              for (const count of ['Wj', 'W'.repeat(14)].includes(displayName) ? [0, 1, 4, 128] : [4]) {
                const data = {
                  ...base,
                  registeredAt: 'EXAMPLE.COM',
                  coverStyle,
                  pageStyle,
                  displayName,
                  signatureStyle,
                  stamps: stamps.slice(0, count)
                }
                const ops = window.bp.layoutShareCard(data, true)
                const canvas = document.createElement('canvas'),
                  ctx = canvas.getContext('2d', { willReadFrequently: true })!
                const save = ctx.save.bind(ctx),
                  restore = ctx.restore.bind(ctx),
                  fillText = ctx.fillText.bind(ctx)
                let depth = 0,
                  index = -1,
                  before: ImageData | null = null,
                  y = 0,
                  h = 0
                let nameBottom = 0,
                  signatureTop = 1350,
                  signatureScale = 0,
                  error = ''
                // Compare actual painted pixels around each run (including its decorations)
                // with the same rectangle immediately before the op. No DOM text metrics as a proxy.
                ctx.save = () => {
                  if (depth++ === 0) {
                    index++
                    const kind = ops[index]?.kind
                    if (kind === 'signature' || kind === 'callsign' || kind === 'stamp') {
                      y = kind === 'stamp' ? 1080 : 700
                      h = kind === 'stamp' ? 186 : 300
                      before = ctx.getImageData(0, y, 1080, h)
                    }
                  }
                  save()
                }
                ctx.fillText = (s, x, y, max?) => {
                  if (ops[index]?.kind === 'signature') {
                    const transform = ctx.getTransform()
                    const size = Number(/([\d.]+)px/.exec(ctx.font)?.[1])
                    signatureScale = Math.max(signatureScale, size * Math.hypot(transform.c, transform.d))
                  }
                  if (max === undefined) fillText(s, x, y)
                  else fillText(s, x, y, max)
                }
                ctx.restore = () => {
                  restore()
                  if (--depth !== 0 || !before) return
                  const op = ops[index],
                    previous = new Uint32Array(before.data.buffer),
                    pixels = new Uint32Array(ctx.getImageData(0, y, 1080, h).data.buffer)
                  before = null
                  let left = 1080,
                    right = -1,
                    top = 1350,
                    bottom = 0
                  for (let i = 0; i < pixels.length; i++)
                    if (previous[i] !== pixels[i]) {
                      const col = i % 1080,
                        row = y + Math.floor(i / 1080)
                      left = Math.min(left, col)
                      right = Math.max(right, col)
                      top = Math.min(top, row)
                      bottom = Math.max(bottom, row)
                    }
                  if (right < left) error += ' missing ' + op.kind
                  if (op.kind === 'callsign') {
                    nameBottom = bottom
                    if (left < 40 || right >= 1040 || top < 730 || bottom >= 862) error += ' name'
                  }
                  if (op.kind === 'signature') {
                    signatureTop = top
                    if (
                      bottom >= 984 ||
                      top <= nameBottom ||
                      (displayName.length > 6 && (left < 190 || right >= 890 || top < 862))
                    )
                      error += ' signature ' + [left, top, right, bottom]
                  }
                  if (op.kind === 'stamp' && (left < 40 || right >= 1040 || top < 1100 || bottom >= 1246))
                    error += ' stamp'
                }
                const result = await window.bp.paintShareCard(ops, canvas)
                if (!result.ok) throw Error(result.message)
                const minimum = {
                  clean: 70.2,
                  diplomat: 78,
                  flourish: 98.8,
                  scribble: (34 * 42 * 2.6) / 44,
                  doodle: 59.8
                }[signatureStyle]!
                if (displayName.length <= 6 && signatureScale + 0.1 < minimum)
                  error += ' scale ' + signatureScale
                if (error || nameBottom >= signatureTop)
                  throw Error([signatureStyle, displayName, count, error].join(' / '))
                layouts++
              }
          return layouts
        },
        { base: identity, coverStyle, pageStyle }
      )
      expect(result).toBe(coverStyle === 'obsidian' && pageStyle === 'cream' ? 65 : 40)
    })
  }
test('package mounts and exports offline, revokes URLs and reports rendering failures', async ({ page }) => {
  await page.goto('/fixture.html')
  const requests: string[] = []
  page.on('request', r => {
    if (/^https?:/.test(r.url())) requests.push(r.url())
  })
  const results = await page.evaluate(async p => {
    const api = window.bp,
      data = api.project(p),
      ops = api.layoutShareCard(data)
    const book = api.mountPassport(document.querySelector('main')!, data)
    book.goTo('bio')
    const urls = new Set<string>(),
      create = URL.createObjectURL.bind(URL),
      revoke = URL.revokeObjectURL.bind(URL)
    URL.createObjectURL = b => {
      const url = create(b)
      urls.add(url)
      return url
    }
    URL.revokeObjectURL = url => {
      urls.delete(url)
      revoke(url)
    }
    try {
      const result = await api.exportShareCardPng(data)
      if (!result.ok) throw Error(result.message)
      const img = new Image(),
        src = URL.createObjectURL(result.value)
      img.src = src
      await img.decode()
      const dims = [img.naturalWidth, img.naturalHeight]
      URL.revokeObjectURL(src)
      const c = document.createElement('canvas')
      c.getContext = () => null
      const context = await api.paintShareCard(ops, c)
      const encode = HTMLCanvasElement.prototype.toBlob
      HTMLCanvasElement.prototype.toBlob = cb => cb(null)
      const failure = await api.exportShareCardPng(data)
      HTMLCanvasElement.prototype.toBlob = encode
      const read = CanvasRenderingContext2D.prototype.getImageData
      CanvasRenderingContext2D.prototype.getImageData = () => {
        throw new DOMException('Tainted', 'SecurityError')
      }
      const tainted = await api.exportShareCardPng(data)
      CanvasRenderingContext2D.prototype.getImageData = read
      URL.createObjectURL = () => create(new Blob(['invalid'], { type: 'image/svg+xml' }))
      const decode = await api.exportShareCardPng(data)
      return { dims, urls: urls.size, context, encode: failure, tainted, decode }
    } finally {
      book.destroy()
      URL.createObjectURL = create
      URL.revokeObjectURL = revoke
    }
  }, identity)
  expect(results).toMatchObject({
    dims: [1080, 1350],
    urls: 0,
    context: { code: 'context' },
    encode: { code: 'encode' },
    tainted: { code: 'tainted' },
    decode: { code: 'portrait' }
  })
  expect(requests).toEqual([])
})
test('font deadline falls back and prepared file share observes cancellation and download fallback', async ({
  page
}) => {
  await page.goto('/fixture.html')
  const data = await page.evaluate(async p => {
    const api = window.bp,
      start = performance.now()
    document.fonts.load = () => new Promise(() => {})
    const result = await api.exportShareCardPng(api.project(p))
    const elapsed = performance.now() - start
    if (!result.ok) throw Error(result.message)
    const file = new File([result.value], api.cardFilename(p.displayName), { type: 'image/png' })
    let downloads = 0,
      shares = 0,
      mode = 'cancel'
    HTMLAnchorElement.prototype.click = () => {
      downloads++
    }
    Object.defineProperty(navigator, 'canShare', { value: () => mode !== 'unsupported' })
    Object.defineProperty(navigator, 'share', {
      value: async () => {
        shares++
        if (mode === 'cancel') throw new DOMException('cancelled', 'AbortError')
        if (mode === 'error') throw Error()
      }
    })
    await api.sharePreparedFile(file)
    mode = 'error'
    await api.sharePreparedFile(file)
    mode = 'supported'
    await api.sharePreparedFile(file)
    mode = 'unsupported'
    await api.sharePreparedFile(file)
    return { elapsed, shares, downloads }
  }, identity)
  expect(data.elapsed).toBeGreaterThanOrEqual(4950)
  expect(data.elapsed).toBeLessThan(11000)
  expect(data).toMatchObject({ shares: 3, downloads: 2 })
})
