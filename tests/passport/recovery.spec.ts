import { test, expect, identity } from './fixture'
test('dirty sheet keeps the submitted draft and explicitly rebases selected fields', async ({
  page,
  context
}) => {
  const peer = await context.newPage()
  await peer.goto('/fixture.html')
  await peer.evaluate(
    p => localStorage.setItem(window.bp.storageKey, JSON.stringify({ v: 1, passport: p, writeVersion: 1 })),
    identity
  )
  await page.goto('/?edit=passport')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('Poppy')
  await dialog.getByRole('button', { name: 'Interior Ice' }).click()
  await peer.evaluate(() => {
    const b = window.bp,
      s = b.readLocal(window)
    if (s.state !== 'ready' || !s.saved) throw Error()
    return b.localWrite(window, s.saved, {
      draft: b.makeDraft(s.saved, { ...s.saved.passport, signatureStyle: 'doodle', displayName: 'Nova' })
    })
  })
  await expect(dialog.getByRole('textbox')).toHaveValue('Poppy')
  await expect(dialog.getByRole('button', { name: 'Review my changes' })).toBeDisabled()
  await dialog.getByRole('checkbox', { name: 'Interior' }).check()
  await dialog.getByRole('button', { name: 'Review my changes' }).click()
  await expect(dialog.getByRole('textbox')).toHaveValue('Nova')
  await dialog.getByRole('button', { name: /Save style/ }).click()
  await expect(dialog).toHaveAccessibleName('Style saved')
  const current = await peer.evaluate(() => window.bp.readLocal(window))
  expect(current).toMatchObject({
    saved: {
      writeVersion: 3,
      passport: { displayName: 'Nova', pageStyle: 'ice', signatureStyle: 'doodle', revision: 2 }
    }
  })
  await dialog.getByText('Back to Studio').click()
  await page.locator('.pp-btn').click()
  await dialog.getByRole('textbox').fill('Different')
  await peer.evaluate(
    p =>
      localStorage.setItem(
        window.bp.storageKey,
        JSON.stringify({ v: 1, writeVersion: 4, passport: { ...p, pid: 'ABCD123456' } })
      ),
    identity
  )
  await expect(dialog.getByRole('button', { name: 'Choose current identity' })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Review my changes' })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.locator('.pp-btn').click()
  await expect(dialog.getByRole('button', { name: 'Review my changes' })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Choose current identity' }).click()
  await expect(dialog.getByRole('textbox')).toHaveValue('Will')
})
test('raw recovery requires separate reset and a lost write retains the draft', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('implets:passport:v1', '{broken')
    const original = Storage.prototype.setItem
    let fail = true
    Storage.prototype.setItem = function (k, v) {
      if (k === 'implets:passport:v1' && fail) {
        fail = false
        throw new DOMException('Storage full', 'QuotaExceededError')
      }
      original.call(this, k, v)
    }
    window.notices = []
    window.addEventListener('implets:passport-save', () => window.notices.push('save'))
  })
  await page.goto('/?edit=passport')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('button', { name: /Confirm reset/ })).toHaveCount(0)
  const download = page.waitForEvent('download')
  await dialog.getByText('Download raw file').click()
  await download
  expect(await page.evaluate(() => localStorage.getItem('implets:passport:v1'))).toBe('{broken')
  await dialog.getByRole('button', { name: /Confirm reset/ }).click()
  await page.locator('.pp-btn').click()
  await dialog.getByRole('textbox').fill('Nova')
  await dialog.getByRole('button', { name: 'Issue Implet Passport', exact: true }).click()
  await expect(dialog.getByRole('status')).toContainText('Storage full')
  await expect(dialog.getByRole('textbox')).toHaveValue('Nova')
  await expect(dialog.getByRole('button', { name: 'Download backup' })).toBeVisible()
  expect(await page.evaluate(() => window.notices.length)).toBe(0)
  await dialog.getByRole('button', { name: 'Issue Implet Passport', exact: true }).click()
  await expect(dialog).toHaveAccessibleName('Implet Passport issued')
  expect(await page.evaluate(() => window.notices.length)).toBe(1)
})
test('notice style save and disappearance require explicit actions', async ({ page, context }) => {
  const peer = await context.newPage()
  await peer.goto('/fixture.html')
  await peer.evaluate(
    p => localStorage.setItem(window.bp.storageKey, JSON.stringify({ v: 1, passport: p, writeVersion: 1 })),
    identity
  )
  await page.goto('/')
  await page.locator('.bpchip').click()
  await page.getByText('Open my booklet').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Bio', exact: true }).click()
  await dialog.getByLabel('Cover', { exact: true }).selectOption('emerald-gold')
  expect(await peer.evaluate(() => JSON.parse(localStorage.getItem(window.bp.storageKey)!).writeVersion)).toBe(
    1
  )
  await dialog.getByRole('button', { name: 'Save style', exact: true }).click()
  await expect(dialog.getByRole('status')).toHaveText('Style saved')
  expect(await peer.evaluate(() => JSON.parse(localStorage.getItem(window.bp.storageKey)!))).toMatchObject({
    writeVersion: 2,
    passport: { coverStyle: 'emerald-gold', revision: 1 }
  })
  await page.keyboard.press('Escape')
  await peer.evaluate(() => localStorage.removeItem(window.bp.storageKey))
  await expect(page.getByRole('alert')).toContainText('evicted')
  await page.locator('.pp-btn').click()
  await expect(dialog.getByRole('button', { name: 'Issue Implet Passport', exact: true })).toBeDisabled()
  await dialog.getByText('Issue a new Passport instead').click()
  await expect(dialog.getByRole('button', { name: 'Issue Implet Passport', exact: true })).toBeEnabled()
})
