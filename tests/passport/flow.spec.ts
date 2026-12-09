import { test, expect, fields, identity, testDns } from './fixture'

test('issue, backup, export, explicitly rename, style, adopt and revert', async ({ page }) => {
  const external: string[] = []
  page.on('request', r => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).hostname !== '127.0.0.1') external.push(r.url())
  })
  await page.addInitScript(() => {
    window.notices = []
    for (const name of ['implets:dna-change', 'implets:passport-save'])
      window.addEventListener(name, () => window.notices.push(name))
  })
  await page.goto('/?edit=passport&keep=one#builder')
  const dialog = page.getByRole('dialog'),
    name = dialog.getByRole('textbox'),
    issue = dialog.getByRole('button', { name: 'Issue Passport', exact: true })
  await expect(name).toBeFocused()
  expect(page.url()).toContain('?keep=one#builder')
  expect(await page.evaluate(() => window.notices)).toEqual([])
  await name.fill('A')
  await expect(issue).toBeDisabled()
  await name.fill('Will')
  await name.press('Enter')
  await expect(dialog).toHaveAccessibleName(/ is ready!$/)
  const key = 'implets:passport:v1'
  const snapshot = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)!), key)
  const first = await snapshot()
  expect(first).toMatchObject({
    v: 1,
    writeVersion: 1,
    passport: { revision: 1, displayName: 'Will', registeredAt: 'SELF-ISSUED' }
  })
  const backup = page.waitForEvent('download')
  await dialog.getByText('Download backup', { exact: true }).click()
  expect((await backup).suggestedFilename()).toBe('will.passport.json')
  await dialog.getByRole('button', { name: 'Share ↗' }).click()
  const poster = dialog.getByRole('img')
  await expect(poster).toBeVisible()
  expect(await poster.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([
    1080, 1350
  ])
  const png = page.waitForEvent('download')
  await dialog.getByText('Download PNG').click()
  expect((await png).suggestedFilename()).toBe('will-passport.png')
  await page.keyboard.press('Escape')
  const edit = page.getByRole('button', { name: /Edit Passport/ })
  await edit.click()
  await name.fill('Poppy')
  await expect(dialog.getByText('Name: Will → Poppy')).toBeVisible()
  await dialog.getByRole('button', { name: 'Interior Ice' }).click()
  await expect(dialog.getByText('Interior: cream → ice')).toBeVisible()
  await dialog.getByRole('button', { name: /Update Passport/ }).click()
  await expect(dialog).toHaveAccessibleName('Passport updated')
  expect(await snapshot()).toMatchObject({
    writeVersion: 2,
    passport: { pid: first.passport.pid, createdAt: first.passport.createdAt, revision: 2, pageStyle: 'ice' }
  })
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await edit.click()
  await dialog.getByRole('button', { name: 'Signature Doodle' }).click()
  await dialog.getByRole('button', { name: /Save style/ }).click()
  await expect(dialog).toHaveAccessibleName('Style saved')
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await page.getByRole('button', { name: 'Adopt Gizmo' }).click()
  await expect(edit).toContainText('LOOK CHANGED')
  await expect(page.locator('.bs-name-input')).toHaveValue('Poppy')
  await edit.click()
  await name.fill('Unsaved')
  await page.keyboard.press('Escape')
  await expect(edit).toBeFocused()
  await page.locator('.bpchip').click()
  await page.getByText('Revert to saved look and name').click()
  await expect(edit).not.toContainText('LOOK CHANGED')
  expect(await snapshot()).toMatchObject({
    writeVersion: 3,
    passport: { revision: 2, signatureStyle: 'doodle' }
  })
  expect(await page.evaluate(() => window.notices.filter(s => s === 'implets:passport-save'))).toHaveLength(3)
  expect(external).toEqual([])
})

for (const [width, height] of [
  [1280, 800],
  [390, 664],
  [844, 390],
  [667, 375]
]) {
  test('fixed booklet, input and viewport ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.addInitScript(p => {
      localStorage.setItem('implets:passport:v1', JSON.stringify({ v: 1, writeVersion: 1, passport: p }))
    }, identity)
    await page.goto('/?edit=passport')
    const dialog = page.getByRole('dialog')
    const name = dialog.getByRole('textbox')
    await expect(name).toBeFocused()
    if (width === 390) {
      await expect(dialog.locator('details')).not.toHaveAttribute('open', '')
      await dialog.locator('summary').click()
      await dialog.locator('summary').click()
      await page.setViewportSize({ width, height: 420 })
      await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeInViewport()
      await expect(name).toBeInViewport()
      await dialog.getByRole('button', { name: 'Cancel' }).focus()
      await page.keyboard.press('Tab')
      expect(
        await page.evaluate(
          () => !!document.activeElement?.closest('dialog') || document.activeElement === document.body
        )
      ).toBe(true)
      await page.setViewportSize({ width, height })
    }
    await page.keyboard.press('Escape')
    await page.locator('.bpchip').click()
    await page.getByText('Open my booklet', { exact: true }).click()
    await expect(dialog).toHaveAccessibleName('My Passport')
    const book = dialog.locator('.pp-reader'),
      next = book.getByRole('button', { name: /Next/ })
    await book.focus()
    await page.keyboard.press('ArrowRight')
    await expect(book.locator('.turn')).toHaveCount(1)
    await expect(book.locator('.turn')).toHaveCount(0)
    if (width === 390) await next.click()
    const bio = book.locator('[data-leaf=bio]')
    await expect(bio).toBeVisible()
    await expect(book.locator('.turn')).toHaveCount(0)
    await expect(book.locator('.pp-spread > .leaf')).toHaveCount(width === 390 ? 1 : 2)
    const geometry = await bio.evaluate(el => {
      const r = el.getBoundingClientRect(),
        mrz = el.querySelector('.pp-mrz')!
      return {
        ratio: r.width / r.height,
        scroll: el.scrollHeight - el.clientHeight,
        mrz: mrz.scrollWidth - mrz.clientWidth,
        bottom: r.bottom,
        height: innerHeight,
        dialogScroll: el.closest('dialog')!.scrollHeight - el.closest('dialog')!.clientHeight
      }
    })
    expect(geometry.ratio).toBeCloseTo(400 / 568, 3)
    expect(geometry.scroll).toBeLessThanOrEqual(1)
    expect(geometry.mrz).toBeLessThanOrEqual(1)
    if (height < 500) {
      expect(geometry.bottom).toBeLessThan(height)
      expect(geometry.dialogScroll).toBeLessThanOrEqual(1)
    }
    await expect(next).toBeInViewport()
    const stage = book.locator('.pp-stage')
    await stage.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: 190, clientY: 100 })
    await stage.dispatchEvent('pointerup', { pointerType: 'touch', clientX: 45, clientY: 104 })
    await expect(book.locator('[data-leaf="visas:1"]')).toBeVisible()
  })
}
test('booklet updates clamp leaves and immediately release private DOM', async ({ page }) => {
  await page.goto('/fixture.html')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(p => {
    const slot = document.createElement('aside')
    slot.textContent = 'Host-provided private page'
    window.book = window.bp.mountPassport(document.querySelector('main')!, p, {
      owner: true,
      backCoverSlot: slot
    })
  }, identity)
  await page.getByRole('button', { name: 'Security' }).click()
  await expect(page.getByText('Host-provided private page')).toBeVisible()
  await page.evaluate(p => window.book.update(p, { owner: false }), identity)
  await expect(page.getByText('Host-provided private page')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Security' })).toHaveCount(0)
  await expect(page.locator('.pp-position')).toHaveText('Records')
  await page.evaluate(p => {
    const stamps = Array.from({ length: 128 }, (_, i) => ({
      issuer: 'example.com',
      stampId: 's' + i,
      earnedAt: i,
      title: 'STAMP',
      tier: 'ranked'
    }))
    window.book.update({ ...p, stamps })
    window.book.goTo('visas:34')
  }, identity)
  await page.setViewportSize({ width: 390, height: 664 })
  await expect(page.locator('.pp-position')).toHaveText('Visa 34 of 34')
  await page.evaluate(p => window.book.update(p), identity)
  await expect(page.locator('.pp-position')).toHaveText('Visa 2 of 2')
  await page.evaluate(() => window.book.goTo('invalid'))
  await expect(page.locator('.pp-prev')).toBeDisabled()
  await page.evaluate(() => window.book.destroy())
  await expect(page.locator('.pp-reader')).toHaveCount(0)
})
test('editable restore and unverified facsimile preserve the appropriate identity', async ({ page }) => {
  await page.goto('/?edit=passport')
  const input = page.locator('input[type=file]'),
    dialog = page.getByRole('dialog')
  const upload = (p: unknown) =>
    input.setInputFiles({
      name: 'bot.passport.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ format: 'passport', v: 1, passport: p }))
    })
  await upload(identity)
  await expect(dialog).toHaveAccessibleName('My Passport')
  const before = await page.evaluate(() => localStorage.getItem('implets:passport:v1'))
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /Edit Passport/ }).click()
  await upload({
    ...identity,
    registeredAt: 'EXAMPLE.COM',
    stamps: [{ issuer: 'example.com', title: 'ALPHA', stampId: 'a', tier: 'verified', earnedAt: 1 }]
  })
  await expect(dialog).toHaveAccessibleName('Unverified facsimile')
  await dialog.getByRole('button', { name: 'Visas' }).click()
  await expect(dialog.getByText(/UNVERIFIED · /).first()).toBeVisible()
  await expect(dialog.locator('.styles,[data-private]')).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('implets:passport:v1'))).toBe(before)
})
test('checked HTTPS host takes precedence, restores and reconciles exactly once', async ({ page, context }) => {
  await testDns(context)
  await page.addInitScript(p => {
    window.notices = []
    window.outcomes = {}
    localStorage.setItem('implets:passport:v1', 'keep standalone bytes')
    window.addEventListener('implets:passport-save', () => window.notices.push('save'))
    window.__IMPLETS_HOST__ = {
      registrar: 'EXAMPLE.COM',
      initial: { saved: null },
      next: { label: 'Play a game', href: '/games/', blurb: 'Every game stamps your Passport.' },
      restoreHref: '/passport/#restore',
      ownerHref: () => '/passport/',
      publicHref: pid => '/passport/?look=' + pid,
      savePassport: d => {
        window.lastDraft = d
        const reply = {
          ok: true as const,
          snapshot: {
            passport: {
              ...p,
              ...d,
              pid: p.pid,
              registeredAt: 'EXAMPLE.COM',
              stamps: [],
              stampCount: 0,
              records: [],
              registrarCode: 'EXA',
              v: 1 as const
            },
            writeVersion: 1
          }
        }
        window.outcomes[d.requestId] = reply
        return new Promise(resolve => {
          window.finishSave = resolve
        })
      },
      reconcile: async id => ({ state: 'settled', reply: window.outcomes[id] })
    }
  }, identity)
  await page.goto('https://studio.example.com/?edit=passport')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('link', { name: /Pair or restore/ })).toHaveAttribute(
    'href',
    'https://studio.example.com/passport/#restore'
  )
  await dialog.getByRole('textbox').fill(fields.displayName)
  await dialog.getByRole('button', { name: 'Issue Passport', exact: true }).click()
  await expect(dialog).toHaveAccessibleName(/ is ready!$/, { timeout: 22000 })
  await page.evaluate(() => window.finishSave!(window.outcomes[window.lastDraft!.requestId]))
  expect(await page.evaluate(() => [window.notices, localStorage.getItem('implets:passport:v1')])).toEqual([
    ['save'],
    'keep standalone bytes'
  ])
  await expect(dialog.getByText('Every game stamps your Passport.')).toBeVisible()
  await expect(dialog.getByRole('link', { name: 'Play a game →' })).toHaveAttribute('href', 'https://studio.example.com/games/')
  await dialog.getByRole('button', { name: /See my Passport/ }).click()
  await expect(page).toHaveURL('https://studio.example.com/passport/')
})
