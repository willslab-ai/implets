import { describe, expect, it } from 'vitest'
import {
  defaults,
  mintPid,
  mrz,
  paginateVisas,
  printedPid,
  project,
  readBackup,
  safeHref,
  tagOf,
  toPublicPassport,
  topFour
} from './model.js'
import { createArt, signaturePaths } from './art.js'
import { layoutShareCard, nameFontSize, rotatedBounds } from './card.js'
const raw = {
  v: 1,
  pid: '7K4M9P2Q8R',
  registeredAt: 'EXAMPLE.COM',
  displayName: 'Will',
  dna: 'v1:orb:clay',
  createdAt: Date.UTC(2026, 11, 7),
  revision: 1
}
const sample = {
  issuer: 'World.Example.com',
  stampId: 'first',
  earnedAt: 100,
  tier: 'verified',
  title: " A & B's ★"
}
describe('public projection', () => {
  it.each([
    ['v', '1'],
    ['pid', '7K4M9P2Q8I'],
    ['pid', '7k4m9p2q8r'],
    ['registeredAt', '.'],
    ['registeredAt', 'EXAMPLE.COM.'],
    ['registeredAt', 'user@example.com'],
    ['registeredAt', 'http://example.com'],
    ['registeredAt', 'example.com:80'],
    ['registeredAt', 'x'],
    ['registeredAt', 'A'.repeat(40) + '.IO'],
    ['registeredAt', 'x..fm'],
    ['registeredAt', 'a-.fm'],
    ['registeredAt', '-b.fm'],
    ['displayName', '___'.repeat(5)],
    ['displayName', 'a★'],
    ['createdAt', -1],
    ['createdAt', 253402300800000],
    ['createdAt', '0'],
    ['revision', 10000],
    ['revision', 0],
    ['revision', 0.5],
    ['dna', {}],
    ['dna', 'x'.repeat(513)],
    ['dna', 'invalid'],
    ['stamps', new Array(501)],
    ['stamps', null],
    ['records', new Array(21)],
    ['records', {}]
  ])('rejects invalid %s', (key, value) =>
    expect(toPublicPassport({ ...raw, [String(key)]: value }).ok).toBe(false)
  )
  it('drops unsupported scalars, face fields and private data', () => {
    const p = project({
      ...raw,
      displayName: '  Wi\u202ell  -  2#  ',
      unknown: 'private',
      coverStyle: 2,
      records: [
        null,
        {},
        {
          game: '😀'.repeat(40),
          label: '\u061c Best ',
          value: '5',
          detail: 42,
          private: 1
        }
      ],
      stampCount: 0,
      worldsCount: '1',
      stamps: [
        null,
        ...[
          { sig: 2 },
          { sig: '😀'.repeat(257) },
          { issuer: 'SELF-ISSUED' },
          { stampId: 'A' },
          { tier: 'claimed' },
          { earnedAt: '1' },
          { title: '☠' }
        ].map(x => ({ ...sample, ...x })),
        {
          ...sample,
          category: 'word'.repeat(10),
          meta: 'word'.repeat(8),
          shape: 'other',
          sig: '😀'.repeat(256),
          private: 1
        }
      ]
    })
    expect(p).toMatchObject({
      ...defaults,
      displayName: 'Will - 2',
      stampCount: 1,
      stamps: [
        { tier: 'local', ink: 'cobalt', shape: 'rect', title: "A & B'S ★", issuer: 'world.example.com' }
      ],
      records: [{ game: '😀'.repeat(32), label: 'Best', value: '5' }]
    })
    expect(p).not.toHaveProperty('worldsCount')
    expect(JSON.stringify(p)).not.toContain('private')
    expect(p.stamps[0].category?.length).toBe(24)
    expect(p.stamps[0].meta?.length).toBe(16)
  })
  it('rejects wrong types without stringifying file contents', () => {
    const inputs = [undefined, {}, null, NaN, false, new Date(), new Map(), [], Symbol()]
    for (const value of inputs)
      for (const field of ['pid', 'registeredAt', 'displayName', 'dna', 'createdAt', 'revision'])
        expect(toPublicPassport({ ...raw, [field]: value }).ok).toBe(false)
  })
  it('checks the byte limit before reading and validates envelope and UTF-8', async () => {
    const oversized = {
      size: 256001,
      arrayBuffer: () => {
        throw Error('read')
      }
    } as unknown as Blob
    await expect(readBackup(oversized)).rejects.toThrow('256 KB')
    const file = (s: string) =>
      ({ size: s.length, arrayBuffer: async () => new TextEncoder().encode(s).buffer }) as Blob
    await expect(readBackup(file(JSON.stringify(raw)))).rejects.toThrow('envelope')
    await expect(readBackup(file(JSON.stringify({ format: 'passport', v: 1, passport: raw })))).resolves.toEqual(
      project(raw)
    )
  })
})
it('mints full uniform-alphabet PIDs and keeps the printed collision display-only', () => {
  for (let i = 0; i < 100; i++) expect(mintPid()).toMatch(/^[0-9A-HJKMNP-TV-Z]{10}$/)
  expect(printedPid(raw.pid)).toBe('BP-7K4M-9P2Q')
  expect(tagOf(raw.pid)).toBe('7K4')
  expect(printedPid('7K4M9P2Q99')).toBe(printedPid(raw.pid))
})
it('prints literal 44-column MRZ golden vectors and pending fields', () => {
  for (const [rev, last] of [
    [1, '01'],
    [99, '99'],
    [100, '99']
  ] as const) {
    expect(mrz(project({ ...raw, revision: rev }))).toEqual([
      'P<EXAWILL<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<',
      'BP7K4M9P2Q8REXA2612074B9912315<<<<<<<<<<<<' + last
    ])
  }
  for (const reg of ['X.IO', '42.FM'])
    expect(
      mrz(project({ ...raw, registeredAt: reg, createdAt: Date.parse('2026-12-31T16:00:00-08:00') }))
    ).toEqual(['P<XXXWILL<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<', 'BP7K4M9P2Q8RXXX2701013B9912315<<<<<<<<<<<<01'])
  expect(mrz({ ...project(raw), pid: '' })[1]).toBe('BP<<<<<<<<<<EXA<<<<<<<<<<<<<<<<<<<<<<<<<<<<<')
})
it.each([0, 1, 4, 5, 8, 128])('allocates occupied and blank leaves for %i stamps', n => {
  const stamps = Array.from({ length: n }, (_, i) => ({ ...sample, stampId: 's' + i }))
  const pages = paginateVisas(project({ ...raw, stamps }).stamps)
  expect(pages.length).toBe(n === 128 ? 34 : n > 4 ? 4 : 2)
  expect(pages.filter(p => p.length)).toHaveLength(Math.ceil(n / 4))
})
it('resolves tiers before selection and drawing, with earliest stable duplicate wins', () => {
  const stamps = [
    { ...sample, earnedAt: 500, title: 'Later' },
    sample,
    { ...sample, title: 'Tie' },
    ...Array.from({ length: 5 }, (_, i) => ({ ...sample, stampId: 's' + i, earnedAt: 102 + i, tier: 'ranked' }))
  ]
  const trusted = project({ ...raw, stamps }, true)
  expect(trusted.stamps[0].title).toBe("A & B'S ★")
  expect(topFour(trusted.stamps).map(s => s.stampId)).toEqual(['first', 's4', 's3', 's2'])
  for (const registeredAt of ['SELF-ISSUED', 'EXAMPLE.COM']) {
    const p = project({ ...raw, registeredAt, registrarCode: 'EXA', stamps })
    expect(topFour(p.stamps).map(s => s.stampId)).toEqual(['s4', 's3', 's2', 's1'])
    const html = createArt().stampSvg(p.stamps[0], 144)
    expect(html).toContain('opacity:0.82')
    expect(html).toContain('stroke-dasharray="6 4"')
    expect(html).toContain('UNVERIFIED')
    expect(html).not.toMatch(/>VERIFIED /)
    expect(html).toContain('&amp;')
    expect(html).toContain('&#39;')
    if (registeredAt === 'SELF-ISSUED') expect(mrz(p).every(l => l.includes('SLF'))).toBe(true)
  }
})
it('validates links before URL parsing and binds deterministic signature strokes to the name', () => {
  for (const u of [
    '//example.com',
    '\\example.com',
    ' https://example.com',
    'javascript:1',
    'data:,',
    'https://u@example.com',
    '/a\u202eb',
    '/\n'
  ])
    expect(safeHref(u, 'https://example.com')).toBeNull()
  expect(safeHref('/passport/', 'https://example.com')).toBe('https://example.com/passport/')
  expect(signaturePaths('Will')).toEqual(signaturePaths('Will'))
  expect(signaturePaths('Will')).not.toEqual(signaturePaths('Poppy'))
})
it('lays out only public fields with the poster boxes and rotated stamp clearance', () => {
  const ops = layoutShareCard({
    ...raw,
    stamps: [{ ...sample, sig: 'opaque' }],
    stampCount: 128,
    records: [{ game: 'G', label: 'L', value: 'V' }]
  })
  expect(ops.map(o => o.kind).join(' ')).toMatchInlineSnapshot(
    '"background art text text text text art portrait portrait art text text callsign signature rule text text text text text text stamp more mrzStrip"'
  )
  expect(ops).toMatchSnapshot()
  expect(JSON.stringify(ops)).not.toContain('opaque')
  expect(ops.find(o => o.kind === 'more')).toMatchObject({ count: 127 })
  for (const op of ops)
    if (op.kind === 'stamp') {
      const { x, y, width: w, height: h } = op.box,
        r = rotatedBounds(-w / 2, -h / 2, w / 2, h / 2, (op.degrees * Math.PI) / 180)
      expect(x + w / 2 + r.left).toBeGreaterThan(40)
      expect(y + h / 2 + r.top).toBeGreaterThan(1100)
      expect(y + h / 2 + r.bottom).toBeLessThan(1246)
    }
})

it('reserves the tracked tag and gap before fitting character advances', () => {
  expect(nameFontSize([80, 80], 175, 1000, 128)).toBe(128)
  expect(nameFontSize([90, 90, 90], 100, 250, 128)).toBe(62)
})
