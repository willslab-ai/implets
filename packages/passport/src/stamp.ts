import { domain, type PassportPublic, type PassportStamp } from './model.js'

type Identity = Pick<PassportPublic, 'pid' | 'registeredAt'>
type Stamp = Pick<PassportStamp, 'issuer' | 'stampId' | 'earnedAt'> & { sig?: string | null }
export type StampKeys = Readonly<Record<string, Readonly<Record<string, string>>>>
export type StampVerification = 'valid' | 'invalid' | 'unsigned' | 'unknown-key' | 'unsupported'

export function stampMessage(stamp: Stamp, passport: Identity): Uint8Array<ArrayBuffer> {
  if (!domain(passport.registeredAt) || !domain(stamp.issuer) ||
      !/^[0-9A-HJKMNP-TV-Z]{10}$/.test(passport.pid) || !/^[a-z0-9_]{1,32}$/.test(stamp.stampId) ||
      !Number.isSafeInteger(stamp.earnedAt) || stamp.earnedAt < 0) throw Error('Invalid signed stamp fields')
  return new TextEncoder().encode(['implet-stamp/v1', passport.registeredAt.toLowerCase(), passport.pid,
    stamp.issuer.toLowerCase(), stamp.stampId, String(stamp.earnedAt)].join('\n'))
}

function decode(text: string, length: number) {
  if (text.length !== Math.ceil(length * 4 / 3) || !/^[A-Za-z0-9_-]+$/.test(text)) throw Error()
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  if (btoa(bin).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_') !== text) throw Error()
  return Uint8Array.from(bin, c => c.charCodeAt(0))
}

export async function verifyStamp(stamp: Stamp, passport: Identity, keys: StampKeys): Promise<StampVerification> {
  if (stamp.sig == null) return 'unsigned'
  const parts = /^ed25519:([A-Za-z0-9_-]{12}):([A-Za-z0-9_-]{86})$/.exec(stamp.sig)
  if (!parts) return 'invalid'
  try {
    const message = stampMessage(stamp, passport), issuer = stamp.issuer.toLowerCase()
    const signature = decode(parts[2], 64)
    if (!Object.hasOwn(keys, issuer) || !Object.hasOwn(keys[issuer], parts[1])) return 'unknown-key'
    const raw = decode(keys[issuer][parts[1]], 32)
    if (!globalThis.crypto?.subtle) return 'unsupported'
    const key = await crypto.subtle.importKey('raw', raw, 'Ed25519', false, ['verify'])
    return await crypto.subtle.verify('Ed25519', key, signature, message) ? 'valid' : 'invalid'
  } catch (error) {
    return error instanceof Error && error.name === 'NotSupportedError' ? 'unsupported' : 'invalid'
  }
}
