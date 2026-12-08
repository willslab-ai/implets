import { test, expect, fields, identity } from './fixture'
for (const locks of ['native', 'indexedDB'])
  for (const race of ['issue', 'theme', 'import']) {
    test(locks + ' serializes two pages racing ' + race, async ({ context, page }) => {
      if (locks === 'indexedDB')
        await context.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }))
      const peer = await context.newPage()
      await Promise.all([page, peer].map(p => p.goto('/fixture.html')))
      if (locks === 'native')
        expect(await page.evaluate(() => typeof navigator.locks?.request)).toBe('function')
      if (race !== 'issue')
        await page.evaluate(
          p =>
            localStorage.setItem(window.bp.storageKey, JSON.stringify({ v: 1, passport: p, writeVersion: 1 })),
          identity
        )
      // Capture both expectations before releasing either writer.
      const bases = await Promise.all(
        [page, peer].map(p =>
          p.evaluate(() => {
            const local = window.bp.readLocal(window)
            if (local.state !== 'ready') throw Error('fixture storage')
            window.notices = []
            window.addEventListener('storage', e => {
              if (e.key === window.bp.storageKey) window.notices.push(e.newValue!)
            })
            return local.saved
          })
        )
      )
      const replies = await Promise.all(
        [page, peer].map((p, i) =>
          p.evaluate(
            async ({ base, fields, i, race }) => {
              if (race === 'import' && i === 0)
                return window.bp.localWrite(window, base, { imported: { ...base!.passport, pid: 'ABCD123456' } })
              const proposed = {
                ...fields,
                displayName: race === 'theme' ? 'Will' : i ? 'Poppy' : 'Willow',
                pageStyle: i ? ('ice' as const) : ('obsidian' as const)
              }
              return window.bp.localWrite(window, base, { draft: window.bp.makeDraft(base, proposed) })
            },
            { base: bases[i], fields, i, race }
          )
        )
      )
      expect(replies.filter(r => r.ok)).toHaveLength(1)
      expect(replies.filter(r => !r.ok && r.error.code === 'conflict')).toHaveLength(1)
      const winner = replies.findIndex(r => r.ok),
        win = replies[winner]
      if (!win.ok) throw Error()
      expect(win.snapshot.writeVersion).toBe(race === 'issue' ? 1 : 2)
      const losingPage = winner ? page : peer
      await expect.poll(() => losingPage.evaluate(() => window.notices.length)).toBe(1)
      expect(await losingPage.evaluate(() => JSON.parse(window.notices[0]).passport.pid)).toBe(
        win.snapshot.passport.pid
      )
    })
  }
