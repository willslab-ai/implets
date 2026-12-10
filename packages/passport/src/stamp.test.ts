import { expect, it, vi } from 'vitest'
import vector from '../test/vectors/implet-stamp-v1.json'
import { stampMessage, verifyStamp } from './stamp.js'

const { stamp, passport, publicKey, kid } = vector
const keys = { [stamp.issuer]: { [kid]: publicKey }, 'other.example': { [kid]: publicKey } }
it('matches the signed message and accepts case-normalized domains', async () => {
  expect(Array.from(stampMessage(stamp, passport), b => b.toString(16).padStart(2, '0')).join('')).toBe(vector.messageHex)
  expect(await verifyStamp(stamp, { ...passport, registeredAt: passport.registeredAt.toUpperCase() }, keys)).toBe('valid')
})
it('authenticates every signed field', async () => {
  for (const p of [{ ...passport, pid: '123456789A' }, { ...passport, registeredAt: 'other.example' }])
    expect(await verifyStamp(stamp, p, keys)).toBe('invalid')
  for (const s of [{ ...stamp, stampId: 'other' }, { ...stamp, earnedAt: stamp.earnedAt + 1 }, { ...stamp, issuer: 'other.example' }])
    expect(await verifyStamp(s, passport, keys)).toBe('invalid')
})
it('distinguishes unsigned, malformed, unknown and unsupported signatures', async () => {
  expect(await verifyStamp({ ...stamp, sig: null }, passport, keys)).toBe('unsigned')
  expect(await verifyStamp({ ...stamp, sig: stamp.sig + '=' }, passport, keys)).toBe('invalid')
  expect(await verifyStamp(stamp, passport, {})).toBe('unknown-key')
  vi.stubGlobal('crypto', undefined)
  try { expect(await verifyStamp(stamp, passport, keys)).toBe('unsupported') } finally { vi.unstubAllGlobals() }
})
