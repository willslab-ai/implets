import { test, expect, identity, testDns } from './fixture'
test('off build consumes only edit and never reads local identity', async ({ page }) => {
  await page.addInitScript(() => {
    window.notices = []
    const original = Storage.prototype.getItem
    Storage.prototype.getItem = function (k) {
      if (k === 'implets:passport:v1') window.notices.push(k)
      return original.call(this, k)
    }
  })
  await page.goto('/off/?edit=passport&keep=1#builder')
  await expect(page.locator('.bs-name-input')).toBeVisible()
  await expect(page).toHaveURL(/\/off\/\?keep=1#builder$/)
  await expect(page.locator('.pp-btn,.bpchip,dialog')).toHaveCount(0)
  expect(await page.evaluate(() => window.notices)).toEqual([])
})
test('valid preload overrides off, a malformed preload fails closed', async ({ page, context }) => {
  await testDns(context)
  await page.addInitScript(p => {
    const bad = new URL(location.href).searchParams.has('bad')
    window.__IMPLETS_HOST__ = {
      registrar: bad ? 'ample.com' : 'EXAMPLE.COM',
      initial: {
        saved: {
          writeVersion: 3,
          passport: {
            ...p,
            v: 1,
            registeredAt: 'EXAMPLE.COM',
            registrarCode: 'EXA',
            records: [],
            stamps: [],
            stampCount: 0
          }
        }
      },
      savePassport: async () => ({ ok: false, error: { code: 'denied', message: 'denied' } }),
      reconcile: async () => ({ state: 'absent' }),
      restoreHref: '/passport/#restore',
      ownerHref: () => '/passport/',
      publicHref: pid => '/passport/?look=' + pid
    }
  }, identity)
  await page.goto('https://studio.example.com/off/?edit=passport&dna=v1:hex:gloss')
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Edit Implet Passport')
  await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue('Will')
  await page.keyboard.press('Escape')
  await expect(page.locator('.pp-btn')).toContainText('LOOK CHANGED')
  await page.goto('https://studio.example.com/off/?bad=1&edit=passport')
  await expect(page.getByRole('alert')).toContainText('host integration error')
  await expect(page.locator('.pp-btn,.bpchip,dialog')).toHaveCount(0)
})
test('Studio DNA events represent explicit edits and never write on navigation or randomize', async ({
  page
}) => {
  await page.addInitScript(p => {
    localStorage.setItem('implets:passport:v1', JSON.stringify({ v: 1, writeVersion: 1, passport: p }))
    window.notices = []
    window.addEventListener('implets:dna-change', ev =>
      window.notices.push(JSON.stringify((ev as CustomEvent).detail))
    )
  }, identity)
  await page.goto('/?u=example')
  const name = page.locator('.bs-name-input')
  await expect(name).toHaveValue('Will')
  await page.getByTitle('Randomize the look (unlocked slots)').click()
  await expect.poll(() => page.evaluate(() => window.notices.length)).toBe(1)
  await expect(name).toHaveValue('Will')
  await page.getByTitle('Suggest a cute Implet name').click()
  await expect(name).not.toHaveValue('Will')
  await name.fill('Nova')
  await expect.poll(() => page.evaluate(() => JSON.parse(window.notices.at(-1)!).name)).toBe('Nova')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('implets:passport:v1')!).writeVersion)).toBe(
    1
  )
})
