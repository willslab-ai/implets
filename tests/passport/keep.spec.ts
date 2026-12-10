import { test, expect, fields, identity, testDns } from './fixture'

for (const width of [390, 1280]) {
  for (const outcome of ['absent', 'saved', 'unavailable'] as const) {
    test(`post-issue keep action: ${outcome} at ${width}`, async ({ page, context }) => {
      await testDns(context)
      await page.setViewportSize({ width, height: 800 })
      await page.addInitScript(({ outcome, identity }) => {
        window.__IMPLETS_HOST__ = {
          registrar: 'example.com', initial: { saved: null }, restoreHref: '/restore',
          ownerHref: () => '/owner', publicHref: () => '/public', next: { label: 'Play a game', href: '/games' },
          ...(outcome !== 'absent' && { keep: { label: 'Save with a passkey', available: () => true,
            run: async () => outcome } }),
          reconcile: async () => ({ state: 'absent' }),
          savePassport: async d => ({ ok: true, snapshot: { writeVersion: 1,
            passport: { ...identity, ...d, v: 1, registeredAt: 'EXAMPLE.COM', registrarCode: 'EXA', records: [], stamps: [], stampCount: 0 } } })
        }
      }, { outcome, identity })
      await page.goto('https://studio.example.com/?edit=passport')
      const dialog = page.getByRole('dialog')
      await expect(dialog.getByRole('link', { name: outcome === 'absent' ? /Pair or restore/ : /Sign in/ })).toBeVisible()
      await dialog.getByRole('textbox').fill(fields.displayName)
      await dialog.getByRole('button', { name: 'Issue Passport', exact: true }).click()
      const keep = dialog.getByRole('button', { name: 'Save with a passkey' })
      if (outcome === 'absent') await expect(keep).toHaveCount(0)
      else {
        await expect(dialog.getByRole('button', { name: 'See my Passport', exact: true })).toBeVisible()
        await keep.click()
        await expect(dialog.getByText(outcome === 'saved' ? '✓ Saved with a passkey' : "Passkeys aren't available here")).toBeVisible()
      }
      if (outcome !== 'saved') await expect(dialog.getByRole('button', { name: /save your key/ })).toBeVisible()
    })
  }
}
