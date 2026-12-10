import { afterEach, expect, it, vi } from 'vitest'
import { defaults, project } from './model.js'
import {
  hostLinks,
  hostedIntent,
  localWrite,
  makeDraft,
  readLocal,
  resetCorrupt,
  resolveMode,
  storageKey,
  validateReply,
  type PassportPreload,
  type Draft,
  type SaveReply
} from './save.js'
const fields = { ...defaults, dna: 'v1:orb:clay', displayName: 'Will' }
const p = project({
  ...fields,
  v: 1,
  pid: '7K4M9P2Q8R',
  registeredAt: 'example.com',
  revision: 1,
  createdAt: 0
})
function local() {
  let raw: string | null = null
  const localStorage = {
    getItem: vi.fn(() => raw),
    setItem: vi.fn((_k: string, v: string) => {
      raw = v
    }),
    removeItem: () => {
      raw = null
    }
  }
  const win = {
    localStorage,
    navigator: { locks: { request: async (_key: string, cb: () => unknown) => cb() } }
  } as unknown as Window
  return { win, localStorage }
}
const host = (): PassportPreload => ({
  registrar: 'EXAMPLE.COM',
  initial: { saved: null },
  restoreHref: '/passport/#restore',
  ownerHref: () => '/passport/',
  publicHref: id => '/passport/?look=' + id,
  savePassport: vi.fn(),
  reconcile: vi.fn()
})
afterEach(() => vi.useRealTimers())
it('stores only the projection, enforces full PID + version, import CAS and revision rules', async () => {
  const { win } = local(),
    d = makeDraft(null, fields)
  const issue = await localWrite(win, null, { draft: d })
  expect(issue.ok).toBe(true)
  if (!issue.ok) throw Error()
  const { snapshot: s } = issue
  expect(s).toMatchObject({ writeVersion: 1, passport: { revision: 1, registrarCode: 'SLF' } })
  expect(await localWrite(win, null, { draft: d })).toMatchObject({ ok: false, error: { code: 'conflict' } })
  const wrong = {
    ...s,
    passport: { ...s.passport, pid: s.passport.pid.slice(0, 8) + (s.passport.pid.endsWith('AA') ? 'BB' : 'AA') }
  }
  expect(await localWrite(win, wrong, { imported: s.passport })).toMatchObject({
    ok: false,
    error: { code: 'conflict' }
  })
  const style = await localWrite(win, s, { draft: makeDraft(s, { ...fields, pageStyle: 'ice' }) })
  expect(style).toMatchObject({ ok: true, snapshot: { writeVersion: 2, passport: { revision: 1 } } })
  if (!style.ok) throw Error()
  expect(await localWrite(win, s, { imported: p })).toMatchObject({ ok: false, error: { code: 'conflict' } })
  const imported = { ...s.passport, revision: 9999 }
  const imp = await localWrite(win, style.snapshot, { imported })
  if (!imp.ok) throw Error()
  expect(imp.snapshot).toEqual({ writeVersion: 3, passport: imported })
  const renamed = await localWrite(win, imp.snapshot, {
    draft: makeDraft(imp.snapshot, { ...fields, displayName: 'Poppy' })
  })
  expect(renamed).toMatchObject({
    ok: true,
    snapshot: { writeVersion: 4, passport: { revision: 9999, displayName: 'Poppy' } }
  })
  expect(readLocal(win)).toMatchObject({ state: 'ready', saved: { writeVersion: 4 } })
  expect(await localWrite(win, imp.snapshot, { draft: d })).toMatchObject({ ok: false })
})
it('preserves unreadable bytes, detects stale confirmed reset, inaccessible reads and failed writes', async () => {
  const { win, localStorage: ls } = local(),
    d = makeDraft(null, fields)
  for (const raw of [
    '{',
    JSON.stringify({ v: 1, passport: p }),
    JSON.stringify({ v: 1, passport: p, writeVersion: 1 })
  ]) {
    ls.setItem(storageKey, raw)
    expect(readLocal(win)).toEqual({ state: 'corrupt', raw })
    expect(await localWrite(win, null, { draft: d })).toMatchObject({ ok: false })
    expect(ls.getItem()).toBe(raw)
  }
  await expect(resetCorrupt(win, 'stale')).rejects.toThrow()
  await resetCorrupt(win, ls.getItem()!)
  expect(readLocal(win)).toEqual({ state: 'ready', saved: null })
  ls.getItem.mockImplementationOnce(() => {
    throw Error('denied')
  })
  expect(readLocal(win)).toEqual({ state: 'unavailable' })
  ls.setItem.mockImplementationOnce(() => {
    throw Error('quota')
  })
  expect(await localWrite(win, null, { draft: d })).toMatchObject({ ok: false, error: { code: 'unavailable' } })
  expect(ls.getItem()).toBeNull()
  const s = {
    passport: { ...p, registeredAt: 'SELF-ISSUED', registrarCode: 'SLF' },
    writeVersion: Number.MAX_SAFE_INTEGER
  }
  ls.setItem(storageKey, JSON.stringify({ v: 1, ...s }))
  expect(await localWrite(win, s, { imported: s.passport })).toMatchObject({
    ok: false,
    error: { message: 'Storage version exhausted' }
  })
})
it('rejects mismatched echoes, immutable changes and no-op writes', () => {
  const base = { writeVersion: 17, passport: p },
    d = makeDraft(base, { ...fields, displayName: 'Renamed' })
  const next = { writeVersion: 18, passport: { ...p, revision: 2, displayName: 'Renamed' } }
  expect(validateReply({ ok: true, snapshot: next }, base, d, p.registeredAt)).toMatchObject({
    ok: true,
    snapshot: next
  })
  for (const bad of [
    { createdAt: 1 },
    { registeredAt: 'EXAMPLE.ORG' },
    { pid: '7K4M9P2QZZ' },
    { revision: 1 },
    { pageStyle: 'ice' },
    { displayName: 'Will' },
    { dna: 'v1:pebble:clay' }
  ])
    expect(() =>
      validateReply(
        { ok: true, snapshot: { ...next, passport: { ...next.passport, ...bad } } },
        base,
        d,
        p.registeredAt
      )
    ).toThrow()
  expect(() =>
    validateReply({ ok: true, snapshot: { ...next, writeVersion: 17 } }, base, d, p.registeredAt)
  ).toThrow()
  expect(() => makeDraft(base, fields)).toThrow()
  expect(() =>
    validateReply({ ok: true, snapshot: next }, base, { ...d, kind: 'theme' }, p.registeredAt)
  ).toThrow()
  expect(
    validateReply(
      { ok: false, error: { code: 'denied', message: 'No access', current: {} } },
      base,
      d,
      p.registeredAt
    )
  ).toEqual({ ok: false, error: { code: 'denied', message: 'No access' } })
})
it('binds the host before local reads and validates links before use', () => {
  const win = (api?: unknown) =>
    ({
      location: new URL('https://studio.example.com/'),
      ...(api !== undefined && { __IMPLETS_HOST__: api })
    }) as unknown as Window
  expect(resolveMode('off', win()).mode).toBe('off')
  expect(resolveMode('standalone', win()).mode).toBe('standalone')
  expect(resolveMode('off', win(host())).mode).toBe('hosted')
  for (const api of [
    null,
    {},
    ...['ample.com', 'other.example.com', 'com', '127.0.0.1', 'x.'].map(registrar => ({
      ...host(),
      registrar
    })),
    { ...host(), restoreHref: 'data:,' },
    { ...host(), initial: { saved: {} } }
  ])
    expect(resolveMode('standalone', win(api)).mode).toBe('error')
  expect(() => hostLinks({ ...host(), publicHref: () => '/passport/' }, p.pid, 'https://example.com')).toThrow()
  expect(() =>
    hostLinks({ ...host(), ownerHref: () => '//elsewhere.example.com' }, p.pid, 'https://example.com')
  ).toThrow()
})
it('binds a valid keep action and omits missing or invalid actions', async () => {
  const win = (keep: unknown) => ({ location: new URL('https://example.com/'), __IMPLETS_HOST__: { ...host(), keep } }) as unknown as Window
  const action = { label: 'Save with a passkey', available() { return this === action }, async run() { return this === action ? 'saved' : 'unavailable' } }
  const keep = resolveMode('off', win(action)).host!.keep!
  expect(keep.available()).toBe(true)
  expect(await keep.run()).toBe('saved')
  for (const invalid of [undefined, null, {}, { ...action, label: '' }, { ...action, label: 'x'.repeat(33) }, { ...action, run: true }])
    expect(resolveMode('off', win(invalid)).host!.keep).toBeUndefined()
})
it('keeps a valid host next step and drops an unsafe one', () => {
  const win = (api: unknown) =>
    ({ location: new URL('https://studio.example.com/'), __IMPLETS_HOST__: api }) as unknown as Window
  const ok = resolveMode('standalone', win({ ...host(), next: { label: 'Play a game', href: '/games/', blurb: 'Collect stamps.' } }))
  expect(ok.mode).toBe('hosted')
  expect(ok.host?.next).toEqual({ label: 'Play a game', href: 'https://studio.example.com/games/', blurb: 'Collect stamps.' })
  for (const next of [{ label: 'Go', href: 'javascript:alert(1)' }, { label: '', href: '/games/' }, 'nope', null]) {
    const bad = resolveMode('standalone', win({ ...host(), next }))
    expect(bad.mode).toBe('hosted')
    expect(bad.host?.next).toBeUndefined()
  }
})
it('reconciles timeouts and late replies with exactly one success', async () => {
  vi.useFakeTimers()
  let late!: (r: SaveReply) => void
  const d = makeDraft(null, fields),
    success = { ok: true as const, snapshot: { passport: p, writeVersion: 1 } }
  const api = host()
  api.savePassport = vi.fn(
    () =>
      new Promise<SaveReply>(resolve => {
        late = resolve
      })
  )
  api.reconcile = vi
    .fn()
    .mockResolvedValueOnce({ state: 'pending' })
    .mockResolvedValue({ state: 'settled', reply: success })
  const notify = vi.fn(),
    ctrl = hostedIntent(api, null, d, notify)
  const first = ctrl.send()
  await ctrl.send()
  await vi.advanceTimersByTimeAsync(15000)
  expect(notify).toHaveBeenCalledWith('checking')
  expect(api.reconcile).toHaveBeenCalledWith(d.requestId)
  await ctrl.check()
  late(success)
  await first
  expect(api.savePassport).toHaveBeenCalledTimes(1)
  expect(notify.mock.calls.filter(([s]) => s?.ok)).toHaveLength(1)
})
it('retries only identical absent intent and keeps invalid success unknown', async () => {
  const api = host(),
    d = makeDraft(null, fields),
    sent: Draft[] = []
  api.savePassport = async value => {
    sent.push(value)
    return { ok: true, snapshot: { passport: { ...p, displayName: 'Wrong' }, writeVersion: 1 } }
  }
  api.reconcile = vi
    .fn()
    .mockResolvedValueOnce({ state: 'absent' })
    .mockResolvedValueOnce({
      state: 'settled',
      reply: { ok: false, error: { code: 'denied', message: 'Rejected' } }
    })
  const notify = vi.fn(),
    ctrl = hostedIntent(api, null, d, notify)
  await ctrl.send()
  expect(notify).toHaveBeenCalledWith('retry')
  d.displayName = 'Other'
  await ctrl.send()
  expect(sent[0]).toBe(sent[1])
  expect(sent[1].displayName).toBe('Will')
  expect(notify).toHaveBeenCalledWith({ ok: false, error: { code: 'denied', message: 'Rejected' } })
})
