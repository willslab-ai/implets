import { studioPack } from './studio-pack.js'
import { afterEach, describe, expect, it } from 'vitest'
import {
  IMPLET_MOODS, IMPLET_CATALOG, IMPLET_SLOTS,
  IMPLET_ITEM_SCALE_STEPS,
  IMPLET_EYE_SIZE_STEPS,
  IMPLET_VARIANTS,
  applyImpletPose,
  autoColorForSlot,
  impletFromSeed,
  clearPacks,
  encodeImpletDna,
  isImpletDna,
  needsLightEyes,
  parseImpletDna,
  projectImpletEye,
  randomImpletConfig,
  registerPack,
  renderAccessoryThumbSvg,
  renderImpletSvg,
  renderEyeGlyphSvg,
  sanitizeImpletConfig,
  hashSeed
} from './index.js'

afterEach(() => {
  clearPacks()
})

describe('@implets/core DNA codec', () => {
  it('round-trips v2 DNA with independent jewelry layers', () => {
    const dna = encodeImpletDna({
      variant: 'pebble',
      finish: 'clay',
      color: '#8b5cf6',
      eyeShape: 'round',
      eyeSize: 1.72,
      topper: 'bow-hair',
      topperColor: 'espresso',
      glasses: 'cat',
      glassesColor: 'rose',
      pendant: 'pearls',
      earrings: 'earrings',
      earringsScale: 1.2
    })
    expect(dna.startsWith('v2:pebble:clay:')).toBe(true)
    const parsed = parseImpletDna(dna)
    expect(parsed).not.toBeNull()
    expect(parsed?.topper).toBe('bow-hair')
    expect(parsed?.pendant).toBe('pearls')
    expect(parsed?.earrings).toBe('earrings')
    expect(parsed?.earringsScale).toBe(1.2)
    expect(parsed?.eyeSize).toBe(1.72)
  })

  it('round-trips glasses lens tint (clear vs sun) and canonical facial hair', () => {
    const sunRound = encodeImpletDna({ glasses: 'round', glassesTint: 'sun', flair: 'beard' })
    expect(sunRound).toContain('gt=sun')
    expect(sunRound).toContain('f=beard')
    const parsedSun = parseImpletDna(sunRound)
    expect(parsedSun?.glassesTint).toBe('sun')
    expect(parsedSun?.flair).toBe('beard')
    const svgSun = renderImpletSvg(sunRound, { idPrefix: 'sunr' })
    expect(svgSun).toContain('fill="url(#ln-sunr)"')
    const beardLayer = svgSun.split('data-layer="flair"')[1].split('data-layer="eyes"')[0]
    expect(beardLayer).not.toContain('<circle')
    expect(beardLayer).not.toContain('M18.6 ')
    const longBeardLayer = renderImpletSvg({ flair: 'long-beard' }, { idPrefix: 'lbrd' }).split('data-layer="flair"')[1].split('data-layer="eyes"')[0]
    expect(longBeardLayer).not.toContain('M18.6 ')

    const clearWayfarer = encodeImpletDna({ glasses: 'shades', glassesTint: 'clear' })
    expect(clearWayfarer).toContain('gt=clear')
    const svgClear = renderImpletSvg(clearWayfarer, { idPrefix: 'clrw' })
    expect(svgClear).toContain('fill="rgba(255,255,255,0.16)"')

    const longBeard = parseImpletDna('v2:pebble:clay:f=long-beard,c=8b5cf6')
    expect(longBeard?.flair).toBe('long-beard')
    expect(parseImpletDna('v2:pebble:clay:f=stubble')?.flair).toBe('')
  })

  it('preserves independent Wisdom settings through DNA, stage and thumbnails', () => {
    for (const hairWisdom of [false, true]) for (const flairWisdom of [false, true]) {
      const config = { hair: 'side-part', flair: 'beard', hairWisdom, flairWisdom }
      const dna = encodeImpletDna(config)
      expect(parseImpletDna(dna)).toMatchObject(config)
      expect(dna.includes('hw=1')).toBe(hairWisdom)
      expect(dna.includes('fw=1')).toBe(flairWisdom)
    }
    for (const hair of IMPLET_CATALOG.h[1]) {
      const thumb = renderAccessoryThumbSvg('hair', hair, { hairWisdom: true }, 32, 'spec')
      expect(thumb).toContain('fill="url(#hw-spec)"')
      expect(thumb).toContain('stroke="#dee1df"')
    }
    for (const flair of ['beard', 'long-beard', 'goatee', 'mustache']) {
      expect(renderImpletSvg({ flair, flairWisdom: true }, { idPrefix: 'spec' })).toContain('fill="url(#fw-spec)"')
    }
    expect(renderImpletSvg({ topper: 'cap', cheeks: 'blush', hairWisdom: true, flairWisdom: true })).not.toContain('<pattern')
    expect(parseImpletDna('orb:clay:hw=true,fw=0')).toMatchObject({ hairWisdom: false, flairWisdom: false })
  })

  it('parses bare DNA without the v2: prefix', () => {
    const bare = parseImpletDna('orb:gloss:h=updo,j=star-necklace,f=goatee,c=1f2430')
    expect(bare?.variant).toBe('orb')
    expect(bare?.finish).toBe('gloss')
    expect(bare?.hair).toBe('updo')
    expect(bare?.pendant).toBe('star-necklace')
    expect(bare?.flair).toBe('goatee')
    expect(bare?.color).toBe('#1f2430')
  })

  it('rejects untrusted / XSS tokens strictly', () => {
    const parsed = parseImpletDna('v2:pebble:clay:t=<script>alert(1)</script>,c=zzzzzz,f=beard')
    expect(parsed?.topper).toBe('')
    expect(parsed?.color).toBe('#8b5cf6')
    expect(parsed?.flair).toBe('beard')
  })

  it('generates deterministic Implets from seeds', () => {
    const a = impletFromSeed('octocat')
    const b = impletFromSeed('octocat')
    expect(a).toEqual(b)
    expect(IMPLET_VARIANTS).toContain(a.variant)
  })

  it('generates valid randomized Implet configs that round-trip through DNA', () => {
    let i = 0
    const seq = [0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 0.85, 0.9]
    const rng = () => seq[i++ % seq.length]
    for (let n = 0; n < 12; n++) {
      const cfg = randomImpletConfig(rng)
      expect(cfg).toEqual(sanitizeImpletConfig(cfg))
      const parsed = parseImpletDna(encodeImpletDna(cfg))
      expect(parsed).toEqual(cfg)
    }
  })
})

describe('@implets/core WCAG contrast & smart auto colors', () => {
  it('picks dark eyes on violet/indigo and light eyes on obsidian/slate', () => {
    expect(needsLightEyes('#8b5cf6')).toBe(false)
    expect(needsLightEyes('#6366f1')).toBe(false)
    expect(needsLightEyes('#e7ecf3')).toBe(false)
    expect(needsLightEyes('#1f2430')).toBe(true)
    expect(needsLightEyes('#475569')).toBe(true)
  })

  it('matches facial hair auto color to hair topper, not to hats', () => {
    const withHair = autoColorForSlot('flair', '#8b5cf6', {
      hair: 'quiff',
      hairColor: 'auburn',
      glasses: '',
      neck: '',
      flair: 'beard'
    })
    expect(withHair).toBe('#b84621')

    const withHat = autoColorForSlot('flair', '#8b5cf6', {
      topper: 'beret',
      topperColor: 'crimson',
      glasses: '',
      neck: '',
      flair: 'beard'
    })
    expect(withHat).toBe('#3d271c')
  })
})

describe('@implets/core SVG renderer & pack registry', () => {
  it('renders valid SVG across all 12 variants and all new accessories', () => {
    for (const variant of IMPLET_VARIANTS) {
      const svg = renderImpletSvg(
        {
          variant,
          hair: 'updo',
          glasses: 'cat',
          pendant: 'pearls',
          earrings: 'earrings'
        },
        { idPrefix: `test-${variant}` }
      )
      expect(svg).toContain('<svg ')
      expect(svg).toContain('data-layer="body"')
      expect(svg).toContain('data-layer="eyes"')
      expect(svg).not.toContain('NaN')
    }
    expect(Object.values(IMPLET_CATALOG).flatMap(([, items]) => [...items])).toHaveLength(40)
  })

  it('renders zero-JS CSS-keyframe README mode safely', () => {
    const svg = renderImpletSvg('v2:orb:gloss:f=goatee,c=3b82f6', { mode: 'readme', idPrefix: 'rm' })
    expect(svg).toContain('<style>')
    expect(svg).toContain('@keyframes')
    expect(svg).not.toContain('data-bot="1"')
  })

  it('supports lazy-loaded namespaced accessory packs', () => {
    registerPack({
      id: 'holidays',
      name: 'Holidays',
      items: [
        {
          id: 'santa',
          slot: 'topper',
          label: 'Santa Hat',
          draw: ({ metrics }) => ({
            front: `<circle data-pack-santa="1" cx="22" cy="${metrics.crownY - 6}" r="3" fill="#fff"/>`
          })
        }
      ]
    })
    const dna = encodeImpletDna({ topper: '@holidays/santa' })
    expect(dna).toContain('t=@holidays/santa')
    const svg = renderImpletSvg(dna, { idPrefix: 'pack' })
    expect(svg).toContain('data-pack-santa="1"')
  })

  it('keeps projected eyes finite at extreme gazes across all variants', () => {
    const gazes: Array<[number, number]> = [[-1, -1], [1, -1], [-1, 1], [1, 1]]
    for (const variant of IMPLET_VARIANTS) {
      for (const [ax, ay] of gazes) {
        const left = projectImpletEye(-1, variant, ax, ay, 2.22)
        const right = projectImpletEye(1, variant, ax, ay, 2.22)
        expect(Number.isFinite(left.cx + left.cy + right.cx + right.cy)).toBe(true)
      }
    }
  })

  it('does not treat colon-containing seeds with invalid finish as DNA', () => {
    expect(isImpletDna('star:wars-bot')).toBe(false)
    expect(parseImpletDna('star:wars-bot')).toBeNull()
    expect(isImpletDna('v2:star:clay:c=8b5cf6')).toBe(true)
  })

  it('sanitizes hostile config objects, moods, and render options strictly', () => {
    const hostileCfg = {
      variant: 'pebble"><script>alert(1)</script>' as never,
      color: '"><img src=x onerror=alert(1)>',
      eyeShape: 'pill" onclick="alert(1)' as never,
      eyeSize: Number.NaN,
      topper: '<svg onload=alert(1)>'
    }
    const clean = sanitizeImpletConfig(hostileCfg)
    expect(clean.variant).toBe('pebble')
    expect(clean.color).toBe('#8b5cf6')
    expect(clean.eyeShape).toBe('pill')
    expect(clean.topper).toBe('')

    const svg = renderImpletSvg(hostileCfg, {
      mood: '"><img src=x onerror=alert(1)>' as never,
      idPrefix: 'x"><script>alert(1)</script>',
      viewBox: '0 0 44 44" onload="alert(1)',
      size: Number.NaN,
      lightX: Number.NaN,
      lightY: Number.POSITIVE_INFINITY,
      ariaLabel: 'Bot "quoted" <tag>'
    })
    expect(svg).not.toContain('<script')
    expect(svg).not.toContain('<img')
    expect(svg).not.toContain('onerror')
    expect(svg).not.toContain('onload')
    expect(svg).not.toContain('NaN')
    expect(svg).toContain('data-mood="idle"')
    expect(svg).toContain('viewBox="-8 -16 60 68"')
    expect(svg).toContain('aria-label="Bot &quot;quoted&quot; &lt;tag&gt;"')
  })

  it('emits deterministic IDs across repeated renders without idPrefix', () => {
    const a = renderImpletSvg('v2:pebble:clay:c=8b5cf6')
    const b = renderImpletSvg('v2:pebble:clay:c=8b5cf6')
    expect(a).toBe(b)
  })

  it('scales pack flair and glasses back layers with their own slot scale', () => {
    registerPack({
      id: 'testpack',
      name: 'Test',
      items: [
        {
          id: 'wings',
          slot: 'flair',
          label: 'Wings',
          draw: () => ({ back: '<circle data-back-flair="1" cx="22" cy="22" r="2"/>' })
        }
      ]
    })
    const svg = renderImpletSvg(
      { topper: 'beanie', topperScale: 1.8, flair: '@testpack/wings', flairScale: 0.6 },
      { idPrefix: 'sc' }
    )
    expect(svg).toContain('data-back-flair="1"')
    expect(svg).toContain('scale(0.60)')
  })

  it('preserves custom lightX/lightY specular base position during pose updates', () => {
    const markup = renderImpletSvg('v2:orb:gloss:c=3b82f6', { lightX: 0.8, lightY: 0.5, idPrefix: 'lt' })
    const host = document.createElement('div')
    host.innerHTML = markup
    const svg = host.querySelector('svg') as SVGSVGElement
    const beforeCx = Number(svg.querySelector('[data-sp]')?.getAttribute('cx'))
    applyImpletPose(svg, { ax: 0, ay: 0, blink: 1 }, 0)
    const afterCx = Number(svg.querySelector('[data-sp]')?.getAttribute('cx'))
    expect(afterCx).toBeCloseTo(beforeCx, 1)
  })

  it('renders accessory thumbnails and eye glyphs cleanly', () => {
    expect(renderAccessoryThumbSvg('flair', 'goatee')).toContain('<svg ')
    expect(renderAccessoryThumbSvg('pendant', 'pearls')).toContain('<svg ')
    expect(renderEyeGlyphSvg('star')).toContain('<svg ')
  })

  it('renders static SVG moods accurately with eyelid shaping while keeping idle/none neutral', () => {
    const parse = (svg: string) => {
      const host = document.createElement('div')
      host.innerHTML = svg
      return host.querySelector('svg') as SVGSVGElement
    }

    const idleSvg = renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'idle', idPrefix: 'st' })
    const noneSvg = renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'none', idPrefix: 'st' })
    expect(idleSvg).toBe(noneSvg)
    const idleDoc = parse(idleSvg)
    const baseEyeH = Number(idleDoc.querySelector('[data-el]')?.getAttribute('height'))
    const baseEyeW = Number(idleDoc.querySelector('[data-er]')?.getAttribute('width'))
    const baseBodyD = idleDoc.querySelector('[data-b]')?.getAttribute('d')
    const baseClipL = idleDoc.querySelector('[data-cll]')?.getAttribute('d')

    const happyDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'happy', idPrefix: 'st' }))
    expect(happyDoc.querySelector('[data-eye]')?.getAttribute('opacity')).toBe('0')
    expect(happyDoc.querySelector('[data-arcl]')?.getAttribute('opacity')).toBe('1.00')
    expect(happyDoc.querySelector('[data-arcr]')?.getAttribute('opacity')).toBe('1.00')

    const winkDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'wink', idPrefix: 'st' }))
    expect(winkDoc.querySelector('[data-eye]')?.getAttribute('opacity')).toBe('1')
    expect(winkDoc.querySelector('[data-el]')?.getAttribute('opacity')).toBeNull()
    expect(winkDoc.querySelector('[data-er]')?.getAttribute('opacity')).toBe('0.00')
    expect(winkDoc.querySelector('[data-arcl]')?.getAttribute('opacity')).toBe('0.00')
    expect(winkDoc.querySelector('[data-arcr]')?.getAttribute('opacity')).toBe('1.00')

    const sleepyDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'sleepy', idPrefix: 'st' }))
    expect(sleepyDoc.querySelector('[data-cll]')?.getAttribute('d')).not.toBe(baseClipL)
    expect(sleepyDoc.querySelector('[data-h]')?.getAttribute('transform')).toBe('translate(0.00 0.98)')

    const asleepDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'asleep', idPrefix: 'st' }))
    expect(asleepDoc.querySelector('[data-eye]')?.getAttribute('opacity')).toBe('0')
    expect(asleepDoc.querySelector('[data-zzz]')?.getAttribute('opacity')).toBe('1')
    expect(asleepDoc.querySelectorAll('[data-z]')).toHaveLength(3)

    const curiousDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'curious', idPrefix: 'st' }))
    expect(Number(curiousDoc.querySelector('[data-er]')?.getAttribute('width'))).toBeGreaterThan(baseEyeW * 1.05)
    expect(curiousDoc.querySelector('[data-b]')?.getAttribute('d')).not.toBe(baseBodyD)

    const alertDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'alert', idPrefix: 'st' }))
    expect(Number(alertDoc.querySelector('[data-el]')?.getAttribute('height'))).toBeGreaterThan(baseEyeH * 1.1)

    const bashfulDoc = parse(renderImpletSvg({ variant: 'pebble' }, { animated: false, mood: 'bashful', idPrefix: 'st' }))
    expect(Number(bashfulDoc.querySelector('[data-blush]')?.getAttribute('opacity'))).toBeGreaterThan(0.5)

    for (const mood of IMPLET_MOODS) {
      const svg = renderImpletSvg({ variant: 'pebble' }, { animated: false, mood, idPrefix: `m-${mood}` })
      expect(svg).not.toContain('NaN')
    }
  })
})

describe('aviator glasses', () => {
  it('round-trips through DNA and defaults to sun lenses on a silver frame', () => {
    const cfg = parseImpletDna('v2:dome:clay:g=aviator,c=c2a878')
    expect(cfg?.glasses).toBe('aviator')
    expect(encodeImpletDna(cfg!)).toBe('v2:dome:clay:g=aviator,c=c2a878')
    const svg = renderImpletSvg(cfg!, { animated: false, idPrefix: 'av' })
    expect(svg).toContain('fill="url(#ln-av)"')
    expect(svg).toContain('stroke="#94a3b8"')
    expect(svg).not.toContain('NaN')
  })

  it('honours clear lenses and a custom frame color', () => {
    const clear = renderImpletSvg('v2:dome:clay:g=aviator,gt=clear,c=c2a878', { animated: false, idPrefix: 'avc' })
    expect(clear).not.toContain('fill="url(#ln-avc)"')
    const navy = renderImpletSvg('v2:dome:clay:g=aviator,gc=crimson,c=c2a878', { animated: false, idPrefix: 'avn' })
    expect(navy).not.toContain('stroke="#94a3b8"')
  })
})

describe('v2 wardrobe', () => {
  it('keeps 500 seeded identities independent of loaded packs', () => {
    const sample = () => Array.from({ length: 500 }, (_, i) => encodeImpletDna(impletFromSeed(`seed-${i}`)))
    const base = sample()
    registerPack(studioPack)
    expect(sample()).toEqual(base)
    expect(new Set(base).size).toBeGreaterThan(490)
  })

  it('draws all 60 items with a bias toward two or three pieces', () => {
    registerPack(studioPack)
    let state = hashSeed('wardrobe'), simple = 0, facial = 0
    const seen = new Set<string>()
    for (let i = 0; i < 2000; i++) {
      const c = randomImpletConfig(() => ((state = Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32)
      const chosen = IMPLET_SLOTS.map(slot => c[slot]).filter(Boolean)
      chosen.forEach(token => seen.add(token))
      if ([2, 3].includes(chosen.length)) simple++
      if (c.flair) facial++
    }
    expect(seen.size).toBe(60)
    expect(simple).toBeGreaterThan(1700)
    expect(facial).toBeLessThan(350)
  })

  it('round trips every layer, including colors and scales, through shared links', () => {
    registerPack(studioPack)
    const c = sanitizeImpletConfig()
    for (const [slot, ids] of Object.values(IMPLET_CATALOG)) {
      c[slot] = ids[0] ?? '@studio/fairy'
      c[`${slot}Color`] = 'rose'
      c[`${slot}Scale`] = 1.4
    }
    const dna = encodeImpletDna(c)
    expect(parseImpletDna(dna)).toEqual(c)
    expect(renderImpletSvg(dna, { idPrefix: 'all' })).toEqual(renderImpletSvg(c, { idPrefix: 'all' }))
    expect(parseImpletDna('v1:orb:clay')).toBeNull()
    expect(parseImpletDna('v2:orb:clay:h=cap,t=quiff,d=beard')).toMatchObject({ hair: '', topper: '', cheeks: '' })
  })
})

describe('fitted accessories', () => {
  it('keeps all eight accessory sizes through 200% in DNA and clamps oversized input', () => {
    expect(IMPLET_ITEM_SCALE_STEPS).toEqual([.6, .8, 1, 1.2, 1.4, 1.6, 1.8, 2])
    for (const [key, [slot, ids]] of Object.entries(IMPLET_CATALOG)) {
      const item = ids[0] ?? '@studio/fairy'
      for (const size of IMPLET_ITEM_SCALE_STEPS) {
        const dna = encodeImpletDna({ [slot]: item, [slot + 'Scale']: size })
        expect(parseImpletDna(dna)?.[`${slot}Scale`]).toBe(size)
      }
      expect(parseImpletDna(`v2:orb:gloss:${key}=${item},${key}s=999`)?.[`${slot}Scale`]).toBe(2)
    }
  })

  it('grows the Afro behind the head without moving the hairline over glasses', () => {
    registerPack(studioPack)
    for (const variant of IMPLET_VARIANTS) for (const topper of ['', 'beanie']) {
      const looks = IMPLET_ITEM_SCALE_STEPS.map(hairScale => {
        const svg = renderImpletSvg({
          variant, topper, hair: '@studio/afro', hairScale, glasses: 'round', eyeSize: 2.22
        }, { idPrefix: 'fit' })
        const back = svg.split('data-layer="back">')[1].split('data-face=')[0]
        const front = svg.split('data-layer="topper">')[1].split('data-layer="neck"')[0]
        return { back, front }
      })
      expect(new Set(looks.map(item => item.back)).size).toBe(IMPLET_ITEM_SCALE_STEPS.length)
      expect(new Set(looks.map(item => item.front)).size).toBe(1)
      expect(looks[0].front).toContain('url(#afro-fit)')
    }
  })

  it('keeps both ends of each necklace attached while sizing the jewelry', () => {
    for (const variant of IMPLET_VARIANTS) for (const neck of ['pearls', 'star-necklace']) {
      const strands = IMPLET_ITEM_SCALE_STEPS.map(neckScale => {
        const svg = renderImpletSvg({ variant, pendant: neck, pendantScale: neckScale }, { idPrefix: 'strand' })
        const layer = svg.split('data-layer="neck">')[1]
        const [start, curve] = layer.split('d="M')[1].split('Q')
        const end = curve.split('"')[0].match(/-?\d+(?:\.\d+)?/g)!.slice(-2).join(' ')
        return { start, end, layer }
      })
      expect(new Set(strands.map(s => s.start + s.end)).size).toBe(1)
      expect(new Set(strands.map(s => s.layer)).size).toBe(IMPLET_ITEM_SCALE_STEPS.length)
    }
  })

  it('pins the headband, moves earrings below the cushions and drapes pearls over beards', () => {
    const draw = (audioScale: number) =>
      renderImpletSvg({ variant: 'star', audio: 'headphones', earrings: 'earrings', audioScale }, { idPrefix: 'fit' })
    const part = (s: string, name: string) => s.split('data-layer="' + name + '">')[1].split('data-layer=')[0]
    expect(part(draw(.6), 'back').match(/ d="[^"]+"/)?.[0]).toBe(part(draw(2), 'back').match(/ d="[^"]+"/)?.[0])
    const earrings = (size: number) => part(draw(size), 'neck').match(/translate\([\d.-]+ ([\d.-]+)\)"><circle cy="-.8"/)?.[1]
    expect(Number(earrings(2))).toBeGreaterThan(Number(earrings(.6)))
    for (const pendantScale of IMPLET_ITEM_SCALE_STEPS) {
      const strand = (flair: string) => part(renderImpletSvg({ variant: 'star', pendant: 'pearls', flair, pendantScale },
        { idPrefix: 'fit' }), 'neck')
      expect(strand('long-beard')).toContain('url(#pr-fit)')
      expect(strand('long-beard')).not.toBe(strand(''))
    }
  })

  it('centers round frames at rest and lets eyes move under glasses during gaze', () => {
    const host = document.createElement('div')
    const bareHost = document.createElement('div')
    for (const eyeSize of IMPLET_EYE_SIZE_STEPS) for (const glassesScale of IMPLET_ITEM_SCALE_STEPS) {
      host.innerHTML = renderImpletSvg({ variant: 'orb', glasses: 'round', eyeSize, glassesScale })
      bareHost.innerHTML = renderImpletSvg({ variant: 'orb', eyeSize })
      const svg = host.querySelector('svg')!
      const bareSvg = bareHost.querySelector('svg')!
      const lens = svg.querySelector('[data-layer=glasses] circle')!
      const eye = svg.querySelector('[data-el]')!
      const bareEye = bareSvg.querySelector('[data-el]')!
      applyImpletPose(svg, { ax: 0, ay: 0, blink: 1 }, 0)
      const restCenter = Number(eye.getAttribute('x')) + Number(eye.getAttribute('width')) / 2
      expect(Math.abs(restCenter - Number(lens.getAttribute('cx')))).toBeLessThan(0.1)
      for (const ax of [-1, 1]) {
        applyImpletPose(svg, { ax, ay: ax, blink: 1 }, 0)
        applyImpletPose(bareSvg, { ax, ay: ax, blink: 1 }, 0)
        expect(eye.getAttribute('x')).toBe(bareEye.getAttribute('x'))
        expect(eye.getAttribute('y')).toBe(bareEye.getAttribute('y'))
        const gazedCenter = Number(eye.getAttribute('x')) + Number(eye.getAttribute('width')) / 2
        expect(Math.abs(gazedCenter - Number(lens.getAttribute('cx')))).toBeGreaterThan(2)
        expect(svg.querySelector('[data-face]')?.getAttribute('transform')).toContain('translate(')
      }
    }
  })
})
