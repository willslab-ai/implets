import { test, expect, identity } from './fixture'

test('all page counts, dense records and maximal identity fit one native page', async ({ page }) => {
  await page.goto('/fixture.html')
  const positions = await page.evaluate(async seed => {
    const bp = window.bp,
      root = document.querySelector('main')!
    const records = Array.from({ length: 20 }, () =>
      Object.fromEntries(['game', 'label', 'value', 'detail'].map(k => [k, 'W'.repeat(32)]))
    )
    const p = { ...seed, displayName: 'W'.repeat(14), registeredAt: 'A'.repeat(36) + '.COM', records }
    const book = bp.mountPassport(root, p)
    const counts = []
    for (const n of [0, 1, 4, 5, 8, 128]) {
      book.update({
        ...p,
        stamps: Array.from({ length: n }, (_, i) => ({
          issuer: 'example.com',
          stampId: 's' + i,
          earnedAt: i,
          tier: 'local',
          title: 'Example'
        }))
      })
      book.goTo('visas:200')
      counts.push(root.querySelector('.bp-position')!.textContent)
    }
    book.goTo('records')
    const recordsPage = root.querySelector<HTMLElement>('[data-leaf=records]')!
    const recordsOver = recordsPage.scrollHeight - recordsPage.clientHeight
    book.goTo('bio')
    const bio = root.querySelector<HTMLElement>('[data-leaf=bio]')!
    const bioOver = bio.scrollHeight - bio.clientHeight
    book.destroy()
    return { counts, recordsOver, bioOver }
  }, identity)
  expect(positions.counts).toEqual(
    [2, 2, 2, 4, 4, 34].map(n => 'Visa ' + (n - 1) + ' of ' + n + ' / Visa ' + n + ' of ' + n)
  )
  expect(positions.recordsOver).toBeLessThanOrEqual(1)
  expect(positions.bioOver).toBeLessThanOrEqual(1)
})
test('ambiguous IndexedDB completion acknowledges only the exact envelope on readback', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }))
  await page.goto('/fixture.html')
  const results = await page.evaluate(async seed => {
    const bp = window.bp
    const get = IDBObjectStore.prototype.get,
      set = Storage.prototype.setItem
    let writer: IDBTransaction | null = null,
      other = false
    IDBObjectStore.prototype.get = function (key) {
      writer = this.transaction
      return get.call(this, key)
    }
    Storage.prototype.setItem = function (key, value) {
      set.call(this, key, value)
      if (other) set.call(this, key, JSON.stringify({ v: 1, writeVersion: 9, passport: seed }))
      writer?.abort()
    }
    try {
      const first = await bp.localWrite(window, null, { draft: bp.makeDraft(null, seed) })
      if (!first.ok) throw Error('Unable to reconcile written envelope')
      other = true
      const second = await bp.localWrite(window, first.snapshot, {
        draft: bp.makeDraft(first.snapshot, { ...seed, displayName: 'Nova' })
      })
      return [first.ok, second.ok]
    } finally {
      IDBObjectStore.prototype.get = get
      Storage.prototype.setItem = set
    }
  }, identity)
  expect(results).toEqual([true, false])
})
