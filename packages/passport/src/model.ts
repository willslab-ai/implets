import { encodeImpletDna, parseImpletDna } from '@implets/core'

export const covers = ['obsidian', 'navy-gold', 'emerald-gold', 'arctic-slate'] as const
export const papers = ['obsidian', 'cream', 'ice'] as const
export const signatures = ['clean', 'diplomat', 'flourish', 'scribble', 'doodle'] as const
const tiers = ['verified', 'ranked', 'local'] as const
const inks = ['cobalt', 'teal', 'gold', 'sky', 'mint', 'rose'] as const
const shapes = ['hex', 'circle', 'rect', 'seal', 'banner'] as const
export type CoverStyle = (typeof covers)[number]
export type PageStyle = (typeof papers)[number]
export type SignatureStyle = (typeof signatures)[number]
export interface Styles {
  coverStyle: CoverStyle
  pageStyle: PageStyle
  signatureStyle: SignatureStyle
}
export const defaults: Styles = { coverStyle: 'obsidian', pageStyle: 'cream', signatureStyle: 'clean' }
export interface PublicFace {
  issuer: string
  stampId: string
  earnedAt: number
  title: string
  category?: string
  meta?: string
  tier: (typeof tiers)[number]
  shape: (typeof shapes)[number]
  ink: (typeof inks)[number]
}
export interface PassportStamp extends PublicFace {
  sig: string | null
}
export interface PassportRecord {
  game: string
  label: string
  value: string
  detail?: string
}
export interface PassportPublic extends Styles {
  v: 1
  pid: string
  displayName: string
  dna: string
  registeredAt: string
  registrarCode: string
  createdAt: number
  revision: number
  stamps: PassportStamp[]
  stampCount: number
  worldsCount?: number
  records: PassportRecord[]
}
export type Projection = { ok: true; value: PassportPublic } | { ok: false; reason: string }
export const plain = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && [null, Object.prototype].includes(Object.getPrototypeOf(v))
export const integer = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max
const epoch = (v: unknown): v is number => integer(v, 0, 253402300799999)
const forbidden = /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g
export const clean = (v: unknown) => (typeof v === 'string' ? v.replace(forbidden, '') : '')
export const normalizeName = (v: unknown) =>
  clean(v)
    .replace(/[^A-Za-z0-9 _-]/g, '')
    .trim()
    .replace(/ +/g, ' ')
const truncate = (s: string, n: number) => Array.from(s).slice(0, n).join('')
const faceText = (v: unknown, n: number) =>
  clean(v)
    .toUpperCase()
    .replace(/[^A-Z0-9 ★·:.'/&+-]/g, '')
    .trim()
    .replace(/ +/g, ' ')
    .slice(0, n)
    .trimEnd()
export const domain = (s: string) =>
  s.length <= 40 && /^[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i.test(s)
export function registrarCode(reg: string, code?: unknown) {
  if (reg === 'SELF-ISSUED') return 'SLF'
  return /^[A-Z]{3}$/.test(clean(code))
    ? clean(code)
    : reg
        .split('.')[0]
        .replace(/[^A-Z]/g, '')
        .slice(0, 3)
        .padEnd(3, 'X')
}
export function canonicalDna(input: unknown) {
  if (typeof input !== 'string' || Array.from(input).length > 512) return null
  const parsed = parseImpletDna(clean(input))
  const value = parsed && encodeImpletDna(parsed)
  return value && value.length <= 512 ? value : null
}
export const oneOf = <T extends string>(values: readonly T[], v: unknown): v is T =>
  typeof v === 'string' && values.includes(v as T)
function stamp(v: unknown, resolved: boolean): PassportStamp | null {
  if (!plain(v)) return null
  const issuer = clean(v.issuer).toLowerCase(),
    stampId = clean(v.stampId),
    title = faceText(v.title, 20)
  if (
    !domain(clean(v.issuer)) ||
    !domain(issuer) ||
    !/^[a-z0-9_]{1,32}$/.test(stampId) ||
    !epoch(v.earnedAt) ||
    !title ||
    !oneOf(tiers, v.tier)
  )
    return null
  const sig = v.sig == null ? null : clean(v.sig)
  if (v.sig != null && (typeof v.sig !== 'string' || Array.from(sig!).length > 256)) return null
  const category = faceText(v.category, 24),
    meta = faceText(v.meta, 16)
  return {
    issuer,
    stampId,
    title,
    earnedAt: v.earnedAt,
    tier: resolved ? v.tier : 'local',
    sig,
    shape: oneOf(shapes, v.shape) ? v.shape : 'rect',
    ink: oneOf(inks, v.ink) ? v.ink : 'cobalt',
    ...(category && { category }),
    ...(meta && { meta })
  }
}
const ascii = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
const keyOrder = (a: PublicFace, b: PublicFace) => ascii(a.issuer, b.issuer) || ascii(a.stampId, b.stampId)
function unique<T extends PublicFace>(items: T[]) {
  const seen = new Set<string>()
  return [...items]
    .sort((a, b) => a.earnedAt - b.earnedAt || keyOrder(a, b))
    .filter(s => {
      const key = s.issuer + '/' + s.stampId
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}
export const topFour = (items: PassportStamp[]) =>
  unique(items)
    .sort((a, b) => tiers.indexOf(a.tier) - tiers.indexOf(b.tier) || b.earnedAt - a.earnedAt || keyOrder(a, b))
    .slice(0, 4)
export function paginateVisas(items: PassportStamp[]) {
  const sorted = unique(items)
  return Array.from({ length: 2 * Math.ceil((Math.ceil(sorted.length / 4) + 1) / 2) }, (_, i) =>
    sorted.slice(i * 4, i * 4 + 4)
  )
}
function record(v: unknown): PassportRecord | null {
  if (!plain(v)) return null
  const field = (k: string) => truncate(clean(v[k]).trim(), 32).trimEnd()
  const game = field('game'),
    label = field('label'),
    value = field('value'),
    detail = field('detail')
  return game && label && value ? { game, label, value, ...(detail && { detail }) } : null
}
// A trusted adapter opts into registry-resolved faces. Backups always take the default path.
export function toPublicPassport(input: unknown, resolved = false): Projection {
  const fail = (field: string) => ({ ok: false as const, reason: 'Invalid ' + field })
  if (!plain(input) || input.v !== 1) return fail('Passport format')
  const pid = clean(input.pid),
    displayName = normalizeName(input.displayName),
    dna = canonicalDna(input.dna)
  const registeredAt = clean(input.registeredAt).toUpperCase()
  if (!/^[0-9A-HJKMNP-TV-Z]{10}$/.test(pid)) return fail('pid')
  if (displayName.length < 2 || displayName.length > 14) return fail('displayName')
  if (!dna) return fail('dna')
  if (
    !/^[\x00-\x7f]+$/.test(clean(input.registeredAt)) ||
    (registeredAt !== 'SELF-ISSUED' && !domain(registeredAt))
  )
    return fail('registrar')
  if (!epoch(input.createdAt)) return fail('createdAt')
  if (!integer(input.revision, 1, 9999)) return fail('revision')
  const list = input.stamps === undefined ? [] : input.stamps,
    entries = input.records === undefined ? [] : input.records
  if (!Array.isArray(list) || list.length > 500) return fail('stamps')
  if (!Array.isArray(entries) || entries.length > 20) return fail('records')
  const stamps = unique(
    list.map(s => stamp(s, resolved && registeredAt !== 'SELF-ISSUED')).filter(s => s !== null)
  )
  return {
    ok: true,
    value: {
      v: 1,
      pid,
      displayName,
      dna,
      registeredAt,
      registrarCode: registrarCode(registeredAt, input.registrarCode),
      revision: input.revision,
      createdAt: input.createdAt,
      coverStyle: oneOf(covers, input.coverStyle) ? input.coverStyle : 'obsidian',
      pageStyle: oneOf(papers, input.pageStyle) ? input.pageStyle : 'cream',
      signatureStyle: oneOf(signatures, input.signatureStyle) ? input.signatureStyle : 'clean',
      stamps,
      stampCount: Math.max(stamps.length, integer(input.stampCount, 0, 1e6) ? input.stampCount : 0),
      ...(integer(input.worldsCount, 0, 1e6) && { worldsCount: input.worldsCount }),
      records: entries.map(record).filter(r => r !== null)
    }
  }
}
export function project(input: unknown, resolved = false) {
  const result = toPublicPassport(input, resolved)
  if (!result.ok) throw new Error(result.reason)
  return result.value
}
export function safeHref(raw: unknown, base: string) {
  if (
    typeof raw !== 'string' ||
    !raw.trim() ||
    raw !== raw.trim() ||
    clean(raw) !== raw ||
    raw.includes('\\') ||
    raw.startsWith('//')
  )
    return null
  try {
    const url = new URL(raw, base)
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}
export async function readBackup(file: Blob) {
  if (file.size > 256000) throw new Error('Backup exceeds 256 KB')
  let data: unknown
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()))
  } catch {
    throw new Error('Invalid UTF-8 JSON backup')
  }
  if (!plain(data) || data.format !== 'passport' || data.v !== 1) throw new Error('Invalid backup envelope')
  return project(data.passport)
}
export const backupBlob = (p: PassportPublic) =>
  new Blob([JSON.stringify({ format: 'passport', v: 1, passport: project(p) })], { type: 'application/json' })
export function mintPid() {
  const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), b => alphabet[b & 31]).join('')
}
export const printedPid = (pid: string) =>
  pid ? 'IP-' + pid.slice(0, 4) + '-' + pid.slice(4, 8) : 'IP-····-····'
export const tagOf = (pid: string) => pid.slice(0, 3) || '···'
export const revisionLabel = (r: number) => 'R' + String(r).padStart(2, '0')
export const utcDate = (ms: number) =>
  new Date(ms)
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'UTC' })
    .toUpperCase()
export function mrz(
  p: Pick<PassportPublic, 'pid' | 'registeredAt' | 'displayName' | 'revision' | 'createdAt'> & {
    registrarCode?: string
  }
): [string, string] {
  const code = registrarCode(p.registeredAt, p.registrarCode)
  const first = (
    'P<' +
    code +
    normalizeName(p.displayName)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '<')
  )
    .padEnd(44, '<')
    .slice(0, 44)
  if (!p.pid) return [first, 'IP' + '<'.repeat(10) + code + '<'.repeat(29)]
  const date = new Date(p.createdAt).toISOString().slice(2, 10).replaceAll('-', '')
  const digit = (s: string) =>
    Array.from(s).reduce((sum, c, i) => sum + (c === '<' ? 0 : parseInt(c, 36)) * [7, 3, 1][i % 3], 0) % 10
  return [
    first,
    'IP' +
      p.pid +
      code +
      date +
      digit(date) +
      'I991231' +
      digit('991231') +
      '<'.repeat(12) +
      String(Math.min(99, p.revision)).padStart(2, '0')
  ]
}
