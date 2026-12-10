import {
  canonicalDna,
  clean,
  covers,
  domain,
  integer,
  mintPid,
  normalizeName,
  oneOf,
  papers,
  plain,
  project,
  safeHref,
  signatures,
  type PassportPublic,
  type Styles
} from './model.js'

export type Snapshot = { passport: PassportPublic; writeVersion: number }
export type Fields = Styles & { displayName: string; dna: string }
export const editable = ['displayName', 'dna', 'coverStyle', 'pageStyle', 'signatureStyle'] as const
export type Kind = 'issue' | 'update' | 'theme'
export interface Draft extends Fields {
  requestId: string
  expectedPid: string | null
  expectedWriteVersion: number | null
  kind: Kind
}
export type Rejection = {
  code: 'conflict' | 'invalid' | 'denied' | 'unavailable'
  message: string
  current?: Snapshot
}
export type SaveReply = { ok: true; snapshot: Snapshot } | { ok: false; error: Rejection }
export type Outcome = { state: 'pending' | 'absent' } | { state: 'settled'; reply: SaveReply }
/** Optional host call to action shown after a save, e.g. "Play a game" on a games site. */
export interface NextStep {
  label: string
  href: string
  blurb?: string
}
export interface KeepStep {
  label: string
  available(): boolean
  signInAvailable?(): boolean | Promise<boolean>
  run(): Promise<'saved' | 'cancelled' | 'unavailable' | 'already'>
}
export interface PassportPreload {
  keep?: KeepStep
  registrar: string
  registrarCode?: string
  next?: NextStep
  initial: { saved: Snapshot | null }
  restoreHref: string
  savePassport(draft: Draft): Promise<SaveReply>
  reconcile(requestId: string): Promise<Outcome>
  ownerHref(pid: string): string
  publicHref(pid: string): string
}
export function snapshot(input: unknown, reg: string): Snapshot {
  if (!plain(input) || !integer(input.writeVersion, 1)) throw Error('Invalid storage version')
  const passport = project(input.passport, reg !== 'SELF-ISSUED')
  if (passport.registeredAt !== reg) throw Error('Invalid saved registrar')
  return { passport, writeVersion: input.writeVersion }
}
export function hostLinks(host: PassportPreload, pid: string, base: string) {
  const owner = safeHref(host.ownerHref(pid), base),
    publicUrl = safeHref(host.publicHref(pid), base)
  if (!owner || !publicUrl || owner === publicUrl) throw Error('Invalid host booklet links')
  return { owner, publicUrl }
}
export function resolveMode(flag: string, global: Window & { __IMPLETS_HOST__?: unknown }) {
  if (!['standalone', 'off'].includes(flag)) throw Error('Invalid VITE_PASSPORT')
  if (!('__IMPLETS_HOST__' in global)) return { mode: flag as 'standalone' | 'off', host: null }
  try {
    const raw = global.__IMPLETS_HOST__
    if (!plain(raw) || typeof raw.registrar !== 'string') throw Error()
    const registrar = raw.registrar.toUpperCase(),
      hostname = global.location.hostname.toUpperCase()
    if (
      !domain(raw.registrar) ||
      !domain(registrar) ||
      /^\d+(?:\.\d+)+$/.test(registrar) ||
      (hostname !== registrar && !hostname.endsWith('.' + registrar))
    )
      throw Error()
    if (
      !plain(raw.initial) ||
      ['savePassport', 'reconcile', 'ownerHref', 'publicHref'].some(k => typeof raw[k] !== 'function')
    )
      throw Error()
    const restoreHref = safeHref(raw.restoreHref, global.location.href)
    if (!restoreHref || (raw.registrarCode !== undefined && !/^[A-Z]{3}$/.test(clean(raw.registrarCode))))
      throw Error()
    const saved = raw.initial.saved === null ? null : snapshot(raw.initial.saved, registrar)
    const api = raw as unknown as PassportPreload
    let next: NextStep | undefined
    if (raw.next !== undefined) {
      const n = plain(raw.next) ? raw.next : {},
        href = safeHref(n.href, global.location.href),
        label = clean(n.label).trim().slice(0, 32)
      // An invalid optional link is omitted, never fatal.
      if (href && label) {
        const blurb = clean(n.blurb).trim().slice(0, 160)
        next = { label, href, ...(blurb && { blurb }) }
      }
    }
    const action = api.keep
    const keep = action && typeof action.label === 'string' && clean(action.label).trim() &&
      action.label.length <= 32 && typeof action.available === 'function' && typeof action.run === 'function'
      ? { label: clean(action.label).trim(), available: action.available.bind(action), run: action.run.bind(action),
          ...(typeof action.signInAvailable === 'function' && { signInAvailable: action.signInAvailable.bind(action) }) }
      : undefined
    const host: PassportPreload = {
      ...(keep && { keep }),
      registrar,
      registrarCode: api.registrarCode,
      ...(next && { next }),
      restoreHref,
      initial: { saved },
      savePassport: api.savePassport.bind(api),
      reconcile: api.reconcile.bind(api),
      ownerHref: api.ownerHref.bind(api),
      publicHref: api.publicHref.bind(api)
    }
    if (saved) hostLinks(host, saved.passport.pid, global.location.href)
    return { mode: 'hosted' as const, host }
  } catch {
    return { mode: 'error' as const, host: null }
  }
}
export function kindFor(saved: Snapshot | null, fields: Fields): Kind | null {
  if (!saved) return 'issue'
  if (
    normalizeName(fields.displayName) !== saved.passport.displayName ||
    canonicalDna(fields.dna) !== saved.passport.dna
  )
    return 'update'
  return editable.some(k => k !== 'displayName' && k !== 'dna' && fields[k] !== saved.passport[k])
    ? 'theme'
    : null
}
export function makeDraft(saved: Snapshot | null, fields: Fields): Draft {
  const displayName = normalizeName(fields.displayName),
    dna = canonicalDna(fields.dna),
    kind = kindFor(saved, fields)
  if (
    !kind ||
    !dna ||
    displayName.length < 2 ||
    displayName.length > 14 ||
    !oneOf(covers, fields.coverStyle) ||
    !oneOf(papers, fields.pageStyle) ||
    !oneOf(signatures, fields.signatureStyle)
  )
    throw Error('Invalid or unchanged draft')
  return {
    requestId: crypto.randomUUID(),
    expectedPid: saved?.passport.pid ?? null,
    expectedWriteVersion: saved?.writeVersion ?? null,
    kind,
    displayName,
    dna,
    coverStyle: fields.coverStyle,
    pageStyle: fields.pageStyle,
    signatureStyle: fields.signatureStyle
  }
}
export function validateIntent(saved: Snapshot | null, d: Draft) {
  if (
    !d.requestId ||
    d.expectedPid !== (saved?.passport.pid ?? null) ||
    d.expectedWriteVersion !== (saved?.writeVersion ?? null) ||
    kindFor(saved, d) !== d.kind ||
    normalizeName(d.displayName) !== d.displayName ||
    d.displayName.length < 2 ||
    d.displayName.length > 14 ||
    !d.dna ||
    canonicalDna(d.dna) !== d.dna ||
    !oneOf(covers, d.coverStyle) ||
    !oneOf(papers, d.pageStyle) ||
    !oneOf(signatures, d.signatureStyle)
  )
    throw Error('Invalid save intent')
  if (saved?.writeVersion === Number.MAX_SAFE_INTEGER) throw Error('Storage version exhausted')
}
export const nextRevision = (s: Snapshot | null, kind: Kind) =>
  s ? Math.min(9999, s.passport.revision + Number(kind === 'update')) : 1
export function validateReply(raw: unknown, saved: Snapshot | null, d: Draft, reg: string): SaveReply {
  if (!plain(raw)) throw Error('Invalid save reply')
  if (raw.ok === false && plain(raw.error)) {
    const e = raw.error
    if (!oneOf(['conflict', 'invalid', 'denied', 'unavailable'] as const, e.code) || !clean(e.message))
      throw Error('Invalid rejection')
    let current: Snapshot | undefined
    try {
      current = snapshot(e.current, reg)
    } catch {
      /* Optional projection. */
    }
    return {
      ok: false,
      error: { code: e.code, message: clean(e.message).slice(0, 256), ...(current && { current }) }
    }
  }
  validateIntent(saved, d)
  if (!plain(raw.snapshot) || !plain(raw.snapshot.passport)) throw Error('Invalid saved envelope')
  for (const key of ['coverStyle', 'pageStyle', 'signatureStyle'] as const) {
    if (raw.snapshot.passport[key] !== d[key]) throw Error('Saved style did not match intent')
  }
  const next = snapshot(raw.snapshot, reg),
    p = next.passport
  if (
    raw.ok !== true ||
    next.writeVersion !== (saved?.writeVersion ?? 0) + 1 ||
    p.revision !== nextRevision(saved, d.kind) ||
    (saved && (p.pid !== saved.passport.pid || p.createdAt !== saved.passport.createdAt)) ||
    editable.some(k => p[k] !== d[k])
  )
    throw Error('Save did not match intent')
  return { ok: true, snapshot: next }
}
export const storageKey = 'implets:passport:v1'
export type LocalState =
  | { state: 'ready'; saved: Snapshot | null }
  | { state: 'corrupt'; raw: string }
  | { state: 'unavailable' }
export function readLocal(win: Window): LocalState {
  let raw
  try {
    raw = win.localStorage.getItem(storageKey)
  } catch {
    return { state: 'unavailable' }
  }
  if (raw === null) return { state: 'ready', saved: null }
  try {
    const data = JSON.parse(raw)
    if (!plain(data) || data.v !== 1) throw Error()
    return { state: 'ready', saved: snapshot(data, 'SELF-ISSUED') }
  } catch {
    return { state: 'corrupt', raw }
  }
}
async function serialize<T>(win: Window, action: () => T, confirmed: () => boolean): Promise<T> {
  if (win.navigator.locks) return win.navigator.locks.request(storageKey, action)
  if (!win.indexedDB)
    throw Error('Saving requires Web Locks or IndexedDB. You can still view and back up your Passport.')
  return new Promise((resolve, reject) => {
    let blocked = false
    const request = win.indexedDB.open(storageKey, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('writers')
    request.onerror = () => reject(Error('IndexedDB coordination unavailable'))
    request.onblocked = () => {
      blocked = true
      reject(Error('IndexedDB coordination blocked'))
    }
    request.onsuccess = () => {
      const db = request.result
      if (blocked) {
        db.close()
        return
      }
      let result: T,
        written = false
      try {
        const tx = db.transaction('writers', 'readwrite')
        tx.oncomplete = () => {
          db.close()
          resolve(result)
        }
        tx.onabort = () => {
          db.close()
          try {
            if (written && confirmed()) return resolve(result)
          } catch {
            /* Unacknowledged write. */
          }
          reject(Error('Storage transaction interrupted'))
        }
        tx.objectStore('writers').get('lock').onsuccess = () => {
          try {
            result = action()
            written = true
          } catch (error) {
            reject(error)
            tx.abort()
          }
        }
      } catch (error) {
        db.close()
        reject(error)
      }
    }
  })
}
const reject = (code: Rejection['code'], message: string, current?: Snapshot): SaveReply => ({
  ok: false,
  error: { code, message, ...(current && { current }) }
})
export async function localWrite(
  win: Window,
  base: Snapshot | null,
  operation: { draft: Draft } | { imported: PassportPublic },
  onRecoveryBackup?: (p: PassportPublic) => void
): Promise<SaveReply> {
  let proposed: string | undefined, candidate: PassportPublic | undefined
  try {
    return await serialize(
      win,
      () => {
        const state = readLocal(win)
        if (state.state !== 'ready')
          return reject('unavailable', 'Storage unreadable. Recover the existing file before resetting.')
        const saved = state.saved
        if (saved?.passport.pid !== base?.passport.pid || saved?.writeVersion !== base?.writeVersion)
          return reject('conflict', 'This Passport changed in another tab or device', saved ?? undefined)
        if (saved?.writeVersion === Number.MAX_SAFE_INTEGER)
          return reject('unavailable', 'Storage version exhausted')
        let p: PassportPublic
        if ('imported' in operation) {
          p = project(operation.imported)
          if (p.registeredAt !== 'SELF-ISSUED') return reject('denied', 'Hosted backups are read-only')
        } else {
          const d = operation.draft
          validateIntent(saved, d)
          const previous = saved?.passport ?? {
            v: 1,
            pid: mintPid(),
            registeredAt: 'SELF-ISSUED',
            createdAt: Date.now()
          }
          p = project({
            ...previous,
            ...Object.fromEntries(editable.map(k => [k, d[k]])),
            revision: nextRevision(saved, d.kind)
          })
        }
        const next = { passport: p, writeVersion: (saved?.writeVersion ?? 0) + 1 }
        candidate = p
        proposed = JSON.stringify({ v: 1, ...next })
        win.localStorage.setItem(storageKey, proposed)
        return { ok: true as const, snapshot: next }
      },
      () => proposed !== undefined && win.localStorage.getItem(storageKey) === proposed
    )
  } catch (error) {
    if (candidate) onRecoveryBackup?.(candidate)
    return reject('unavailable', error instanceof Error ? error.message : 'Unable to save on this device')
  }
}
export async function resetCorrupt(win: Window, raw: string) {
  return serialize(
    win,
    () => {
      const state = readLocal(win)
      if (state.state !== 'corrupt' || state.raw !== raw)
        throw Error('Storage changed. Review before resetting.')
      win.localStorage.removeItem(storageKey)
    },
    () => win.localStorage.getItem(storageKey) === null
  )
}
// One controller per submitted intent. A late original reply and a reconciliation
// race through the same settlement gate. No new payload can enter this controller.
export function hostedIntent(
  host: PassportPreload,
  base: Snapshot | null,
  input: Draft,
  notify: (state: 'saving' | 'checking' | 'retry' | SaveReply) => void,
  timeout = 15000
) {
  const d = Object.freeze({ ...input })
  validateIntent(base, d)
  let settled = false,
    checking = false,
    generation = 0,
    started = false,
    retry = false
  let timer: ReturnType<typeof setTimeout>
  function settle(raw: unknown) {
    if (settled) return
    const reply = validateReply(raw, base, d, host.registrar)
    settled = true
    clearTimeout(timer)
    notify(reply)
  }
  async function check() {
    if (settled || checking) return
    checking = true
    retry = false
    notify('checking')
    try {
      let deadline: ReturnType<typeof setTimeout> | undefined
      let outcome: Outcome
      try {
        outcome = await Promise.race([
          host.reconcile(d.requestId),
          new Promise<Outcome>(resolve => {
            deadline = setTimeout(() => resolve({ state: 'pending' }), timeout)
          })
        ])
      } finally {
        clearTimeout(deadline)
      }
      if (settled) return
      if (outcome.state === 'settled') settle(outcome.reply)
      else if (outcome.state === 'absent') {
        retry = true
        notify('retry')
      }
    } catch {
      /* Pending and transport failures retain the same intent. */
    } finally {
      checking = false
    }
  }
  async function send() {
    if (settled || (started && !retry)) return
    started = true
    retry = false
    const attempt = ++generation
    notify('saving')
    timer = setTimeout(() => void check(), timeout)
    try {
      settle(await host.savePassport(d))
    } catch {
      if (!settled && attempt === generation) {
        clearTimeout(timer)
        await check()
      }
    }
  }
  return {
    send,
    check,
    dispose() {
      settled = true
      clearTimeout(timer)
    }
  }
}
