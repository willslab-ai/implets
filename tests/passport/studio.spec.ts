import { test, expect, identity } from './fixture'

test('Studio shows the equipped look, keeps theme and fits the phone', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/?dna=v2:dome:gloss:es=anime,t=wizard,g=round,f=mustache,n=bowtie,c=10bda9')
  await page.getByRole('button', { name: 'Head', exact: true }).click()
  const tile = page.getByRole('button', { name: 'Crown', exact: true })
  await expect(tile.locator('[data-layer="neck"] path')).not.toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
  if (process.env.IMPLETS_CAPTURE) await page.screenshot({ path: test.info().outputPath('studio.png') })
  await tile.click()
  await expect(tile).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Undo last change' }).click()
  await expect(page.getByRole('button', { name: 'Wizard', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Light mode' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  for (const width of [390, 320, 768, 900]) {
    await page.setViewportSize({ width, height: 844 })
    for (const tab of ['Head', 'Face', 'Eyes', 'Body', 'Extras']) {
      await page.locator('.bs-rail-btn').filter({ hasText: tab }).click()
      await page.evaluate(() => window.scrollTo(0, 0))
      if (process.env.IMPLETS_CAPTURE && width === 390 && tab === 'Head') await page.screenshot({ path: test.info().outputPath('phone.png') })
      const overlaps = await page.locator('.bs-editor').evaluate(editor => {
        const lock = editor.querySelector('.bs-lock-btn')!.getBoundingClientRect()
        const controls = editor.querySelectorAll('.bs-slot-controls button, .bs-seg button, input[type=range], .bs-slider-badge')
        return Array.from(controls).filter(control => {
          const r = control.getBoundingClientRect()
          return r.left < lock.right && r.right > lock.left && r.top < lock.bottom && r.bottom > lock.top
        }).map(el => el.className)
      })
      expect(overlaps, `${tab} at ${width}`).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${tab} at ${width}`).toBeLessThanOrEqual(width)
    }
  }
})

test('expanded draft and direct Bio navigation on phones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(p => localStorage.setItem('implets:passport:v1', JSON.stringify({ v: 1, writeVersion: 1, passport: p })), identity)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?edit=passport')
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.pp-bio')).toBeVisible()
  if (process.env.IMPLETS_CAPTURE) await page.screenshot({ path: test.info().outputPath('draft.png') })
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 740 })
    const preview = dialog.locator('.sh-prev')
    expect(await preview.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1)
    expect(await preview.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeInViewport()
  }
  await page.keyboard.press('Escape')
  await page.locator('.bpchip').click()
  await page.getByText('Open my booklet').click()
  await dialog.getByRole('button', { name: 'Bio', exact: true }).click()
  await expect(dialog.locator('[data-leaf=bio]')).toBeVisible()
  if (process.env.IMPLETS_CAPTURE) await page.screenshot({ path: test.info().outputPath('bio.png') })
  await expect(dialog.locator('.pp-next')).toBeInViewport()
  await dialog.getByRole('button', { name: 'Notice', exact: true }).click()
  await expect(dialog.locator('[data-leaf=notice]')).toBeVisible()
})

test('a fully equipped passport with long fields stays readable on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/fixture.html')
  await page.evaluate(seed => {
    window.bp.mountPassport(document.querySelector('main')!, {
      ...seed,
      displayName: 'W'.repeat(14),
      registeredAt: 'A'.repeat(36) + '.COM',
      dna: 'v2:dome:gloss:es=anime,h=@studio/braids,t=wizard,r=@studio/bear,g=round,f=mustache,d=freckles,n=bowtie,j=pearls,i=@studio/hoops,a=headphones,b=@studio/fairy,x=sparkle,c=10bda9'
    }, { initialPage: 'bio' })
  }, identity)
  const bio = page.locator('[data-leaf=bio]')
  const firstFrame = await bio.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return rect.left >= 0 && rect.right <= window.innerWidth
  })
  expect(firstFrame).toBe(true)
  await page.evaluate(() => document.fonts.ready)
  await expect(bio).toBeVisible()
  await expect(bio.locator('.portrait [id^=paint-fairy]').first()).toBeAttached()
  await expect(bio).toContainText('BRAIDS')
  if (process.env.IMPLETS_CAPTURE) await page.screenshot({ path: test.info().outputPath('max.png') })
  expect(await bio.evaluate(el => Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth))).toBeLessThanOrEqual(1)
})

// Compare the rendered geometry with the square SVG viewport, including its horizontal gutter.
test('all built-in props fit the export frame at every Studio size', async ({ page }) => {
  await page.goto('/fixture.html')
  const clipped = await page.evaluate(() => {
    const core = (window as Window & { implets: typeof import('@implets/core') }).implets
    const slots = Object.values(core.IMPLET_CATALOG).map(([slot, ids]) => ({
      slot, tokens: [...ids, ...core.getPackItemsForSlot(slot).map(p => p.token)]
    }))
    if (slots.flatMap(s => s.tokens).length !== 60) throw Error('Incomplete Studio catalog')
    const root = document.createElement('div')
    document.body.append(root)
    const failures: string[] = []
    for (const variant of core.IMPLET_VARIANTS) {
      const batch = slots.flatMap(({ slot, tokens }) => tokens.flatMap(token =>
        core.IMPLET_ITEM_SCALE_STEPS.map(scale => ({
          label: `${variant} ${token} ${scale}`,
          svg: core.renderImpletSvg({ variant, [slot]: token, [slot + 'Scale']: scale }, {
            animated: false, idPrefix: `fit-${token}-${Math.round(scale * 100)}`
          })
        }))
      ))
      root.innerHTML = batch.map(item => item.svg).join('')
      root.querySelectorAll('svg').forEach((svg, i) => {
        const { x, y, width, height } = svg.getBBox()
        if (x < -12 || y < -16 || x + width > 56 || y + height > 52) failures.push(batch[i].label)
      })
    }
    root.remove()
    return failures
  })
  expect(clipped).toEqual([])
})

test('hair size reaches 200% and survives phone sharing and reset', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/?dna=v2:orb:gloss:h=@studio/afro,c=16baa8')
  const head = page.getByRole('button', { name: 'Head', exact: true })
  const size = page.getByRole('slider', { name: 'Hair size' })
  const dna = page.locator('.bs-dna-input').first()
  await head.click()
  await size.press('End')
  await expect(size).toHaveAttribute('aria-valuetext', '200%')
  await expect(dna).toHaveValue(/,hs=2,/)
  await page.goto('/?dna=' + encodeURIComponent(await dna.inputValue()))
  await head.click()
  await expect(size).toHaveAttribute('aria-valuetext', '200%')
  await page.getByRole('button', { name: '200%', exact: true }).click()
  await expect(size).toHaveAttribute('aria-valuetext', '100%')
  await expect(dna).not.toHaveValue(/,hs=/)
})

test('independent collections equip, toggle, undo and share on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?dna=v2:orb:gloss:c=10bda9')
  const press = (name: string) => page.locator('.bs-editor').getByRole('button', { name, exact: true }).click()
  const dna = page.locator('.bs-dna-input').first()
  for (const item of ['Head', 'Beanie', 'Hair', 'Braids', 'Features', 'Bunny Ears', 'Face', 'Glasses',
    'Round', 'Cheeks', 'Freckles', 'Facial hair', 'Mustache', 'Extras', 'Jewelry', 'Pearls', 'Hoops',
    'Audio', 'Headphones', 'Wings', 'Fairy Wings', 'Effects', 'Hearts']) {
    await press(item)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), item).toBeLessThanOrEqual(390)
  }
  const look = await dna.inputValue()
  for (const token of ['h=@studio/braids', 't=beanie', 'r=@studio/rabbit', 'g=round', 'd=freckles',
    'f=mustache', 'j=pearls', 'i=@studio/hoops', 'a=headphones', 'b=@studio/fairy', 'x=@studio/hearts']) {
    expect(look).toContain(token)
  }
  await press('Hearts')
  await expect(dna).not.toHaveValue(look)
  await page.getByRole('button', { name: 'Undo last change' }).click()
  await expect(dna).toHaveValue(look)
  await page.goto('/?dna=' + encodeURIComponent(look))
  await expect(dna).toHaveValue(look)
  await expect(page.locator('.bs-stage-bot [id^=paint-fairy]')).toHaveCount(1)
  await press('Extras')
  await press('Wings')
  await page.evaluate(() => window.scrollTo(0, 0))
  if (process.env.IMPLETS_CAPTURE) await page.screenshot({ path: test.info().outputPath('layers.png') })
})

test('copied HTML renders v2 Studio pack artwork without the playground', async ({ page }) => {
  await page.goto('/?dna=v2:orb:gloss:h=curly,b=@studio/fairy,x=@studio/planet')
  await page.getByRole('button', { name: 'HTML / Any' }).click()
  const snippet = await page.locator('#embed code').textContent()
  expect(snippet).toBeTruthy()
  // Use an empty document on a separate loopback origin to exercise cross-site embeds.
  await page.goto('http://localhost:42818/passport/')
  const script = page.waitForResponse(response => response.url().endsWith('/assets/implet-face-v2.js'), { timeout: 8000 })
  await page.setContent(snippet!)
  expect((await script).status()).toBe(200)
  await expect(page.locator('implet-face [id^=paint-fairy]')).toHaveCount(1)
  await expect(page.locator('implet-face [id^=paint-planet]')).toHaveCount(1)
})

test('Passport preview sizes cover and card like bio with prominent cover typography', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.addInitScript(p => localStorage.setItem('implets:passport:v1', JSON.stringify({ v: 1, writeVersion: 1, passport: p })), identity)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/?edit=passport')
  await page.evaluate(() => document.fonts.ready)
  const dialog = page.getByRole('dialog')
  const bioRect = await dialog.locator('.pp-bio').boundingBox()
  expect(bioRect!.width).toBeGreaterThan(320)
  if (process.env.IMPLETS_CAPTURE) await dialog.screenshot({ path: test.info().outputPath('preview-bio.png') })

  await expect(dialog.locator('.covers .pp-cover')).toHaveCount(4)
  await dialog.locator('.seg').getByRole('button', { name: 'cover', exact: true }).click()
  const cover = dialog.locator('.prev-stage .pp-cover')
  await expect(cover).toBeVisible()
  const coverRect = await cover.boundingBox()
  expect(coverRect!.width).toBeGreaterThan(bioRect!.width * 0.85)
  const coverMetrics = await cover.evaluate(el => {
    const cs = (sel: string) => {
      const node = el.querySelector<HTMLElement>(sel)!
      return {
        size: parseFloat(getComputedStyle(node).fontSize),
        lines: node.getClientRects().length,
        overflow: node.scrollWidth - node.clientWidth
      }
    }
    return {
      overflowX: el.scrollWidth - el.clientWidth,
      overflowY: el.scrollHeight - el.clientHeight,
      org: cs('.org'),
      reg: cs('.reg'),
      title: cs('.title'),
      sub: cs('.sub'),
      ser: cs('.ser')
    }
  })
  expect(coverMetrics.overflowX).toBeLessThanOrEqual(1)
  expect(coverMetrics.overflowY).toBeLessThanOrEqual(1)
  expect(coverMetrics.org.size).toBeGreaterThanOrEqual(28)
  expect(coverMetrics.reg.size).toBeGreaterThanOrEqual(13)
  expect(coverMetrics.title.size).toBeGreaterThanOrEqual(36)
  expect(coverMetrics.sub.size).toBeGreaterThanOrEqual(12)
  expect(coverMetrics.ser.size).toBeGreaterThanOrEqual(11)
  for (const part of [coverMetrics.org, coverMetrics.reg, coverMetrics.title, coverMetrics.sub, coverMetrics.ser]) {
    expect(part.lines).toBe(1)
  }
  if (process.env.IMPLETS_CAPTURE) await dialog.screenshot({ path: test.info().outputPath('preview-cover.png') })

  await dialog.locator('.seg').getByRole('button', { name: 'card', exact: true }).click()
  const canvas = dialog.locator('.prev-stage canvas')
  await expect(canvas).toBeVisible()
  const cardRect = await canvas.boundingBox()
  expect(cardRect!.width).toBeGreaterThan(bioRect!.width * 0.85)
  if (process.env.IMPLETS_CAPTURE) {
    await page.waitForTimeout(250)
    await dialog.screenshot({ path: test.info().outputPath('preview-card.png') })
  }

  await page.keyboard.press('Escape')
  await page.locator('.bpchip').click()
  await page.getByText('Open my booklet', { exact: true }).click()
  const bookCover = dialog.locator('.pp-reader .pp-cover')
  await expect(bookCover).toBeVisible()
  const bookOrgSize = await bookCover.locator('.org').evaluate(el => parseFloat(getComputedStyle(el).fontSize))
  expect(bookOrgSize).toBeGreaterThanOrEqual(32)
  if (process.env.IMPLETS_CAPTURE) await dialog.screenshot({ path: test.info().outputPath('booklet-cover.png') })

  // Phone preview: always visible above options with cover and card filling the preview height.
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: /Edit Passport/ }).click()
  const phoneBio = await dialog.locator('.pp-bio').boundingBox()
  await expect(dialog.getByRole('button', { name: 'Cover Obsidian' })).toBeInViewport()
  await dialog.locator('.seg').getByRole('button', { name: 'cover', exact: true }).click()
  const phoneCover = await dialog.locator('.prev-stage .pp-cover').boundingBox()
  expect(phoneCover!.height).toBeGreaterThanOrEqual(phoneBio!.height * 0.9)
  if (process.env.IMPLETS_CAPTURE) await dialog.screenshot({ path: test.info().outputPath('preview-cover-phone.png') })
  await dialog.locator('.seg').getByRole('button', { name: 'card', exact: true }).click()
  const phoneCard = await dialog.locator('.prev-stage canvas').boundingBox()
  expect(phoneCard!.height).toBeGreaterThanOrEqual(phoneBio!.height * 0.9)
  if (process.env.IMPLETS_CAPTURE) {
    await page.waitForTimeout(250)
    await dialog.screenshot({ path: test.info().outputPath('preview-card-phone.png') })
  }
})
