import { afterEach, describe, expect, it } from 'vitest'
import {
  BOTLING_FLAIRS,
  BOTLING_HAIR_TOPPERS,
  BOTLING_GLASSES,
  BOTLING_MOODS,
  BOTLING_NECKS,
  BOTLING_TOPPERS,
  BOTLING_VARIANTS,
  applyBotlingPose,
  autoColorForSlot,
  botlingFromSeed,
  clearPacks,
  encodeBotlingDna,
  isBotlingDna,
  needsLightEyes,
  parseBotlingDna,
  projectBotlingEye,
  randomBotlingConfig,
  registerPack,
  renderAccessoryThumbSvg,
  renderBotlingSvg,
  renderEyeGlyphSvg,
  sanitizeBotlingConfig
} from './index.js'

afterEach(() => {
  clearPacks()
})

describe('@botlings/core DNA codec', () => {
  it('round-trips versioned v1 DNA with new feminine and facial hair items', () => {
    const dna = encodeBotlingDna({
      variant: 'pebble',
      finish: 'clay',
      color: '#8b5cf6',
      eyeShape: 'round',
      eyeSize: 1.72,
      topper: 'bow-hair',
      topperColor: 'espresso',
      glasses: 'cat',
      glassesColor: 'rose',
      neck: 'pearls',
      flair: 'earrings',
      flairScale: 1.2
    })
    expect(dna.startsWith('v1:pebble:clay:')).toBe(true)
    const parsed = parseBotlingDna(dna)
    expect(parsed).not.toBeNull()
    expect(parsed?.topper).toBe('bow-hair')
    expect(parsed?.neck).toBe('pearls')
    expect(parsed?.flair).toBe('earrings')
    expect(parsed?.flairScale).toBe(1.2)
    expect(parsed?.eyeSize).toBe(1.72)
  })

  it('round-trips glasses lens tint (clear vs sun) and canonical facial hair', () => {
    const sunRound = encodeBotlingDna({ glasses: 'round', glassesTint: 'sun', flair: 'stubble' })
    expect(sunRound).toContain('gt=sun')
    expect(sunRound).toContain('f=beard')
    const parsedSun = parseBotlingDna(sunRound)
    expect(parsedSun?.glassesTint).toBe('sun')
    expect(parsedSun?.flair).toBe('beard')
    const svgSun = renderBotlingSvg(sunRound, { idPrefix: 'sunr' })
    expect(svgSun).toContain('fill="url(#ln-sunr)"')
    const beardLayer = svgSun.split('data-layer="flair"')[1].split('data-layer="eyes"')[0]
    expect(beardLayer).not.toContain('<circle')
    expect(beardLayer).not.toContain('M18.6 ')
    const longBeardLayer = renderBotlingSvg({ flair: 'long-beard' }, { idPrefix: 'lbrd' }).split('data-layer="flair"')[1].split('data-layer="eyes"')[0]
    expect(longBeardLayer).not.toContain('M18.6 ')

    const clearWayfarer = encodeBotlingDna({ glasses: 'shades', glassesTint: 'clear' })
    expect(clearWayfarer).toContain('gt=clear')
    const svgClear = renderBotlingSvg(clearWayfarer, { idPrefix: 'clrw' })
    expect(svgClear).toContain('fill="rgba(255,255,255,0.16)"')

    const legacyBeard = parseBotlingDna('v1:pebble:clay:f=long-beard,c=8b5cf6')
    expect(legacyBeard?.flair).toBe('long-beard')
    expect(parseBotlingDna('v1:pebble:clay:f=stubble')?.flair).toBe('beard')
  })

  it('preserves independent Wisdom settings through DNA, stage and thumbnails', () => {
    for (const topperWisdom of [false, true]) for (const flairWisdom of [false, true]) {
      const config = { topper: 'side-part', flair: 'beard', topperWisdom, flairWisdom }
      const dna = encodeBotlingDna(config)
      expect(parseBotlingDna(dna)).toMatchObject(config)
      expect(dna.includes('hw=1')).toBe(topperWisdom)
      expect(dna.includes('fw=1')).toBe(flairWisdom)
    }
    for (const topper of BOTLING_HAIR_TOPPERS) {
      const thumb = renderAccessoryThumbSvg('topper', topper, { topperWisdom: true }, 32, 'spec')
      expect(thumb).toContain('fill="url(#hw-spec)"')
      expect(thumb).toContain('stroke="#dee1df"')
    }
    for (const flair of ['beard', 'long-beard', 'goatee', 'mustache', 'sideburns']) {
      expect(renderBotlingSvg({ flair, flairWisdom: true }, { idPrefix: 'spec' })).toContain('fill="url(#fw-spec)"')
    }
    expect(renderBotlingSvg({ topper: 'cap', flair: 'blush', topperWisdom: true, flairWisdom: true })).not.toContain('<pattern')
    expect(parseBotlingDna('orb:clay:hw=true,fw=0')).toMatchObject({ topperWisdom: false, flairWisdom: false })
  })

  it('parses legacy botling: and bare DNA prefixes', () => {
    const legacy = parseBotlingDna('botling:orb:gloss:t=updo,n=star-necklace,f=sideburns,c=1f2430')
    expect(legacy?.variant).toBe('orb')
    expect(legacy?.finish).toBe('gloss')
    expect(legacy?.topper).toBe('updo')
    expect(legacy?.neck).toBe('star-necklace')
    expect(legacy?.flair).toBe('sideburns')
    expect(legacy?.color).toBe('#1f2430')
  })

  it('rejects untrusted / XSS tokens strictly', () => {
    const parsed = parseBotlingDna('v1:pebble:clay:t=<script>alert(1)</script>,c=zzzzzz,f=beard')
    expect(parsed?.topper).toBe('')
    expect(parsed?.color).toBe('#8b5cf6')
    expect(parsed?.flair).toBe('beard')
  })

  it('generates deterministic Botlings from seeds', () => {
    const a = botlingFromSeed('octocat')
    const b = botlingFromSeed('octocat')
    expect(a).toEqual(b)
    expect(BOTLING_VARIANTS).toContain(a.variant)
  })

  it('generates valid randomized Botling configs that round-trip through DNA', () => {
    let i = 0
    const seq = [0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 0.85, 0.9]
    const rng = () => seq[i++ % seq.length]
    for (let n = 0; n < 12; n++) {
      const cfg = randomBotlingConfig(rng)
      expect(cfg).toEqual(sanitizeBotlingConfig(cfg))
      const parsed = parseBotlingDna(encodeBotlingDna(cfg))
      expect(parsed).toEqual(cfg)
    }
  })
})

describe('@botlings/core WCAG contrast & smart auto colors', () => {
  it('picks dark eyes on violet/indigo and light eyes on obsidian/slate', () => {
    expect(needsLightEyes('#8b5cf6')).toBe(false)
    expect(needsLightEyes('#6366f1')).toBe(false)
    expect(needsLightEyes('#e7ecf3')).toBe(false)
    expect(needsLightEyes('#1f2430')).toBe(true)
    expect(needsLightEyes('#475569')).toBe(true)
  })

  it('matches facial hair auto color to hair topper, not to hats', () => {
    const withHair = autoColorForSlot('flair', '#8b5cf6', {
      topper: 'quiff',
      topperColor: 'auburn',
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

describe('@botlings/core SVG renderer & pack registry', () => {
  it('renders valid SVG across all 12 variants and all new accessories', () => {
    for (const variant of BOTLING_VARIANTS) {
      const svg = renderBotlingSvg(
        {
          variant,
          topper: 'updo',
          glasses: 'cat',
          neck: 'pearls',
          flair: 'earrings'
        },
        { idPrefix: `test-${variant}` }
      )
      expect(svg).toContain('<svg ')
      expect(svg).toContain('data-layer="body"')
      expect(svg).toContain('data-layer="eyes"')
      expect(svg).not.toContain('NaN')
    }
    expect(BOTLING_TOPPERS.length).toBe(20)
    expect(BOTLING_GLASSES.length).toBe(5)
    expect(BOTLING_NECKS.length).toBe(7)
    expect(BOTLING_FLAIRS.length).toBe(9)
  })

  it('renders zero-JS CSS-keyframe README mode safely', () => {
    const svg = renderBotlingSvg('v1:orb:gloss:f=sideburns,c=3b82f6', { mode: 'readme', idPrefix: 'rm' })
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
          category: 'hat',
          draw: ({ metrics }) => ({
            front: `<circle data-pack-santa="1" cx="22" cy="${metrics.crownY - 6}" r="3" fill="#fff"/>`
          })
        }
      ]
    })
    const dna = encodeBotlingDna({ topper: '@holidays/santa' })
    expect(dna).toContain('t=@holidays/santa')
    const svg = renderBotlingSvg(dna, { idPrefix: 'pack' })
    expect(svg).toContain('data-pack-santa="1"')
  })

  it('keeps projected eyes finite at extreme gazes across all variants', () => {
    const gazes: Array<[number, number]> = [[-1, -1], [1, -1], [-1, 1], [1, 1]]
    for (const variant of BOTLING_VARIANTS) {
      for (const [ax, ay] of gazes) {
        const left = projectBotlingEye(-1, variant, ax, ay, 2.22)
        const right = projectBotlingEye(1, variant, ax, ay, 2.22)
        expect(Number.isFinite(left.cx + left.cy + right.cx + right.cy)).toBe(true)
      }
    }
  })

  it('does not treat colon-containing seeds with invalid finish as DNA', () => {
    expect(isBotlingDna('star:wars-bot')).toBe(false)
    expect(parseBotlingDna('star:wars-bot')).toBeNull()
    expect(isBotlingDna('v1:star:clay:c=8b5cf6')).toBe(true)
  })

  it('sanitizes hostile config objects, moods, and render options strictly', () => {
    const hostileCfg = {
      variant: 'pebble"><script>alert(1)</script>' as never,
      color: '"><img src=x onerror=alert(1)>',
      eyeShape: 'pill" onclick="alert(1)' as never,
      eyeSize: Number.NaN,
      topper: '<svg onload=alert(1)>'
    }
    const clean = sanitizeBotlingConfig(hostileCfg)
    expect(clean.variant).toBe('pebble')
    expect(clean.color).toBe('#8b5cf6')
    expect(clean.eyeShape).toBe('pill')
    expect(clean.topper).toBe('')

    const svg = renderBotlingSvg(hostileCfg, {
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
    const a = renderBotlingSvg('v1:pebble:clay:c=8b5cf6')
    const b = renderBotlingSvg('v1:pebble:clay:c=8b5cf6')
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
    const svg = renderBotlingSvg(
      { topper: 'beanie', topperScale: 1.8, flair: '@testpack/wings', flairScale: 0.6 },
      { idPrefix: 'sc' }
    )
    expect(svg).toContain('data-back-flair="1"')
    expect(svg).toContain('scale(0.60)')
  })

  it('preserves custom lightX/lightY specular base position during pose updates', () => {
    const markup = renderBotlingSvg('v1:orb:gloss:c=3b82f6', { lightX: 0.8, lightY: 0.5, idPrefix: 'lt' })
    const host = document.createElement('div')
    host.innerHTML = markup
    const svg = host.querySelector('svg') as SVGSVGElement
    const beforeCx = Number(svg.querySelector('[data-sp]')?.getAttribute('cx'))
    applyBotlingPose(svg, { ax: 0, ay: 0, blink: 1 }, 0)
    const afterCx = Number(svg.querySelector('[data-sp]')?.getAttribute('cx'))
    expect(afterCx).toBeCloseTo(beforeCx, 1)
  })

  it('renders cropped thumbnails and eye glyphs cleanly', () => {
    expect(renderAccessoryThumbSvg('flair', 'sideburns')).toContain('<svg ')
    expect(renderAccessoryThumbSvg('neck', 'pearls')).toContain('<svg ')
    expect(renderEyeGlyphSvg('star')).toContain('<svg ')
  })

  it('renders static SVG moods accurately with eyelid shaping while keeping idle/none neutral', () => {
    const parse = (svg: string) => {
      const host = document.createElement('div')
      host.innerHTML = svg
      return host.querySelector('svg') as SVGSVGElement
    }

    const idleSvg = renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'idle', idPrefix: 'st' })
    const noneSvg = renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'none', idPrefix: 'st' })
    expect(idleSvg).toBe(noneSvg)
    const idleDoc = parse(idleSvg)
    const baseEyeH = Number(idleDoc.querySelector('[data-el]')?.getAttribute('height'))
    const baseEyeW = Number(idleDoc.querySelector('[data-er]')?.getAttribute('width'))
    const baseBodyD = idleDoc.querySelector('[data-b]')?.getAttribute('d')
    const baseClipL = idleDoc.querySelector('[data-cll]')?.getAttribute('d')

    const happyDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'happy', idPrefix: 'st' }))
    expect(happyDoc.querySelector('[data-eye]')?.getAttribute('opacity')).toBe('0')
    expect(happyDoc.querySelector('[data-arcl]')?.getAttribute('opacity')).toBe('1.00')
    expect(happyDoc.querySelector('[data-arcr]')?.getAttribute('opacity')).toBe('1.00')

    const winkDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'wink', idPrefix: 'st' }))
    expect(winkDoc.querySelector('[data-eye]')?.getAttribute('opacity')).toBe('1')
    expect(winkDoc.querySelector('[data-el]')?.getAttribute('opacity')).toBeNull()
    expect(winkDoc.querySelector('[data-er]')?.getAttribute('opacity')).toBe('0.00')
    expect(winkDoc.querySelector('[data-arcl]')?.getAttribute('opacity')).toBe('0.00')
    expect(winkDoc.querySelector('[data-arcr]')?.getAttribute('opacity')).toBe('1.00')

    const sleepyDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'sleepy', idPrefix: 'st' }))
    expect(sleepyDoc.querySelector('[data-cll]')?.getAttribute('d')).not.toBe(baseClipL)
    expect(sleepyDoc.querySelector('[data-h]')?.getAttribute('transform')).toBe('translate(0.00 0.98)')

    const asleepDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'asleep', idPrefix: 'st' }))
    expect(asleepDoc.querySelector('[data-eye]')?.getAttribute('opacity')).toBe('0')
    expect(asleepDoc.querySelector('[data-zzz]')?.getAttribute('opacity')).toBe('1')
    expect(asleepDoc.querySelectorAll('[data-z]')).toHaveLength(3)

    const curiousDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'curious', idPrefix: 'st' }))
    expect(Number(curiousDoc.querySelector('[data-er]')?.getAttribute('width'))).toBeGreaterThan(baseEyeW * 1.05)
    expect(curiousDoc.querySelector('[data-b]')?.getAttribute('d')).not.toBe(baseBodyD)

    const alertDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'alert', idPrefix: 'st' }))
    expect(Number(alertDoc.querySelector('[data-el]')?.getAttribute('height'))).toBeGreaterThan(baseEyeH * 1.1)

    const bashfulDoc = parse(renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood: 'bashful', idPrefix: 'st' }))
    expect(Number(bashfulDoc.querySelector('[data-blush]')?.getAttribute('opacity'))).toBeGreaterThan(0.5)

    for (const mood of BOTLING_MOODS) {
      const svg = renderBotlingSvg({ variant: 'pebble' }, { animated: false, mood, idPrefix: `m-${mood}` })
      expect(svg).not.toContain('NaN')
    }
  })
})
