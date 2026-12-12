import { expect, it } from 'vitest'
import { readBackup, safeHref, toPublicPassport } from './model.js'

it('projects seeded mixtures of boundary lengths, Unicode, shapes and envelopes', async () => {
  let seed = 9303
  const random = (limit: number) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed % limit
  }
  const alphabet = Array.from("aB7_- .'/&+★😀\u0000\u009f\u061c\u200e\u202e\u2069")
  const sizes = [0, 1, 2, 14, 15, 20, 24, 32, 40, 64, 256, 257, 512, 513]
  const text = () =>
    Array.from({ length: sizes[random(sizes.length)] }, () => alphabet[random(alphabet.length)]).join('')
  const base = {
    v: 1,
    pid: '7K4M9P2Q8R',
    registeredAt: 'SELF-ISSUED',
    revision: 1,
    createdAt: 0,
    displayName: 'Will',
    dna: 'v2:orb:clay'
  }
  const fields = ['displayName', 'pid', 'dna', 'registeredAt', 'createdAt', 'revision', 'records', 'stamps']
  let valid = 0,
    invalid = 0
  for (let i = 0; i < 256; i++) {
    const value = text(),
      field = fields[random(fields.length)]
    const stamp = {
      issuer: 'example.com',
      stampId: 'a',
      tier: 'ranked',
      earnedAt: 0,
      title: 'Hello' + value,
      shape: value,
      sig: value
    }
    const input = { ...base, stamps: [stamp, null], ...(i % 3 === 0 ? { [field]: value } : {}) }
    const result = toPublicPassport(input)
    const envelope = { format: i % 7 === 0 ? 'unknown' : 'passport', v: 1, passport: input }
    const bytes = new TextEncoder().encode(JSON.stringify(envelope))
    const file = { size: bytes.length, arrayBuffer: async () => bytes.buffer } as Blob
    if (result.ok && envelope.format === 'passport') {
      valid++
      expect(await readBackup(file)).toEqual(result.value)
      expect(toPublicPassport(result.value)).toEqual(result)
      for (const face of result.value.stamps) {
        expect(face.tier).toBe('local')
        expect(face.title.length).toBeLessThanOrEqual(20)
        expect(face.shape).toBe('rect')
      }
    } else {
      invalid++
      await expect(readBackup(file)).rejects.toThrow()
    }
    const href = safeHref(value, 'https://studio.example.com/')
    if (href) {
      const url = new URL(href)
      expect(['http:', 'https:']).toContain(url.protocol)
      expect(url.username + url.password).toBe('')
      expect(value).not.toMatch(/[\u0000-\u001f\u007f-\u009f\u061c\u200e\u202e\u2069\\]/)
    }
  }
  expect(valid).toBeGreaterThan(100)
  expect(invalid).toBeGreaterThan(30)
})
