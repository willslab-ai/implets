import { clamp } from './geometry.js'
import {
  BOTLING_HAIR_TOPPERS,
  type BotlingAccessoryPalette,
  type BotlingConfig,
  type BotlingFinish,
  type BotlingPalette,
  type BotlingSlot
} from './types.js'

export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Hsl {
  h: number
  s: number
  l: number
}

export interface ShadeRamp {
  lit: string
  mid: string
  shadow: string
  stripe: string
}

export const BODY_PRESETS = [
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Indigo', hex: '#6366f1' },
  { name: 'Sky', hex: '#38bdf8' },
  { name: 'Cyan', hex: '#06b6d4' },
  { name: 'Teal', hex: '#14b8a6' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Lime', hex: '#84cc16' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Coral', hex: '#fb7185' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Fuchsia', hex: '#d946ef' },
  { name: 'Cobalt', hex: '#3b82f6' },
  { name: 'Gold', hex: '#eab308' },
  { name: 'Terracotta', hex: '#c26546' },
  { name: 'Slate', hex: '#475569' },
  { name: 'Obsidian', hex: '#1f2430' },
  { name: 'Pearl', hex: '#e7ecf3' }
] as const

export const ITEM_PRESETS = [
  { id: 'raven', name: 'Raven', hex: '#1f2330' },
  { id: 'espresso', name: 'Espresso', hex: '#543322' },
  { id: 'auburn', name: 'Auburn', hex: '#b84621' },
  { id: 'crimson', name: 'Crimson', hex: '#e11d48' },
  { id: 'gold', name: 'Gold', hex: '#eab308' },
  { id: 'emerald', name: 'Emerald', hex: '#10b981' },
  { id: 'cyan', name: 'Cyan', hex: '#0ea5e9' },
  { id: 'violet', name: 'Violet', hex: '#8b5cf6' },
  { id: 'rose', name: 'Rose', hex: '#ec4899' },
  { id: 'silver', name: 'Silver', hex: '#cbd5e1' }
] as const

const ITEM_HEX_BY_ID = new Map<string, string>(ITEM_PRESETS.map(p => [p.id, p.hex]))
const ITEM_ID_BY_HEX = new Map<string, string>(ITEM_PRESETS.map(p => [p.hex.toLowerCase(), p.id]))
const BODY_NAME_BY_HEX = new Map<string, string>(BODY_PRESETS.map(p => [p.hex.toLowerCase(), p.name]))

export function normalizeHex(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null
  let s = raw.trim().toLowerCase().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]
  return /^[0-9a-f]{6}$/.test(s) ? `#${s}` : null
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const hx = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  return `#${hx(r)}${hx(g)}${hx(b)}`
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = l - c / 2
  let r1 = 0, g1 = 0, b1 = 0
  if (hue < 60) [r1, g1, b1] = [c, x, 0]
  else if (hue < 120) [r1, g1, b1] = [x, c, 0]
  else if (hue < 180) [r1, g1, b1] = [0, c, x]
  else if (hue < 240) [r1, g1, b1] = [0, x, c]
  else if (hue < 300) [r1, g1, b1] = [x, 0, c]
  else [r1, g1, b1] = [c, 0, x]
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255)
  }
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  const d = max - min, l = (max + min) / 2
  if (d < 1e-6) return { h: 0, s: 0, l }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (max === rn) h = 60 * (((gn - bn) / d) % 6)
  else if (max === gn) h = 60 * ((bn - rn) / d + 2)
  else h = 60 * ((rn - gn) / d + 4)
  return { h: (h + 360) % 360, s, l }
}

export function parseCssColor(input: string): Rgb {
  const hex = normalizeHex(input)
  if (hex) {
    return {
      r: parseInt(hex.slice(1, 3), 16),
      g: parseInt(hex.slice(3, 5), 16),
      b: parseInt(hex.slice(5, 7), 16)
    }
  }
  const trimmed = (input || '').trim()
  const hslMatch = trimmed.match(/^hsla?\(\s*([-\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i)
  if (hslMatch) {
    return hslToRgb({
      h: parseFloat(hslMatch[1]),
      s: clamp(parseFloat(hslMatch[2]) / 100, 0, 1),
      l: clamp(parseFloat(hslMatch[3]) / 100, 0, 1)
    })
  }
  const rgbMatch = trimmed.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i)
  if (rgbMatch) {
    return {
      r: clamp(parseFloat(rgbMatch[1]), 0, 255),
      g: clamp(parseFloat(rgbMatch[2]), 0, 255),
      b: clamp(parseFloat(rgbMatch[3]), 0, 255)
    }
  }
  return { r: 139, g: 92, b: 246 }
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = (c: number) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

export function contrastRatio(lumA: number, lumB: number): number {
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05)
}

const DARK_EYE_LUM = relativeLuminance({ r: 20, g: 23, b: 32 })
const LIGHT_EYE_LUM = relativeLuminance({ r: 244, g: 247, b: 251 })

export function needsLightEyes(color: string): boolean {
  const lum = relativeLuminance(parseCssColor(color))
  return lum < 0.11 || contrastRatio(lum, LIGHT_EYE_LUM) > contrastRatio(lum, DARK_EYE_LUM) * 1.45
}

export function itemColorHex(token: string | null | undefined): string | undefined {
  if (!token || token === 'auto') return undefined
  return ITEM_HEX_BY_ID.get(token) ?? normalizeHex(token) ?? undefined
}

export function canonicalItemColor(token: string | null | undefined): string {
  if (!token || token === 'auto') return 'auto'
  if (ITEM_HEX_BY_ID.has(token)) return token
  const hex = normalizeHex(token)
  return hex ? (ITEM_ID_BY_HEX.get(hex) ?? hex.slice(1)) : 'auto'
}

export function labelForBodyColor(hex: string): string {
  const h = normalizeHex(hex)
  return (h && BODY_NAME_BY_HEX.get(h)) || (h ? h.toUpperCase() : 'Violet')
}

export function labelForItemColor(token: string | null | undefined): string {
  if (!token || token === 'auto') return 'Auto'
  const preset = ITEM_PRESETS.find(p => p.id === token)
  if (preset) return preset.name
  const hex = normalizeHex(token)
  if (hex) {
    const matchedId = ITEM_ID_BY_HEX.get(hex)
    if (matchedId) return ITEM_PRESETS.find(p => p.id === matchedId)?.name ?? hex.toUpperCase()
    return hex.toUpperCase()
  }
  return 'Auto'
}

export function buildShadeRamp(baseHex: string): ShadeRamp {
  const { h, s, l } = rgbToHsl(parseCssColor(baseHex))
  return {
    lit: rgbToHex(hslToRgb({ h, s: clamp(s * 0.9, 0, 1), l: clamp(l + 0.18, 0.22, 0.95) })),
    mid: baseHex,
    shadow: rgbToHex(hslToRgb({ h, s: clamp(s * 1.05, 0, 1), l: clamp(l - 0.18, 0.04, 0.62) })),
    stripe: rgbToHex(hslToRgb({ h: (h + 34) % 360, s: clamp(Math.max(s, 0.35), 0, 0.85), l: clamp(l + 0.26, 0.52, 0.92) }))
  }
}

export function buildBotlingPalette(color: string, finish: BotlingFinish = 'clay'): BotlingPalette {
  const rgb = parseCssColor(color)
  const { h, s, l } = rgbToHsl(rgb)
  const isDarkBody = needsLightEyes(color)
  const shiftHueToward = (target: number, amount: number) => {
    const diff = ((target - h + 540) % 360) - 180
    return (h + diff * amount + 360) % 360
  }
  const litH = s > 0.08 ? shiftHueToward(52, 0.08) : h
  const shH = s > 0.08 ? shiftHueToward(242, 0.14) : h
  const isG = finish === 'gloss'

  return {
    highlight: rgbToHex(hslToRgb({ h: litH, s: clamp(s * 0.75, 0, 1), l: clamp(l + (isG ? 0.36 : 0.26), 0.48, 0.97) })),
    lit: rgbToHex(hslToRgb({ h: litH, s: clamp(s * 0.96, 0, 1), l: clamp(l + (isG ? 0.18 : 0.14), 0.28, 0.92) })),
    mid: rgbToHex(hslToRgb({ h, s: clamp(s * 1.04, 0, 1), l: clamp(l, 0.14, 0.86) })),
    shadow: rgbToHex(hslToRgb({ h: shH, s: clamp(s * 1.08, 0, 1), l: clamp(l - (isG ? 0.24 : 0.2), 0.06, 0.62) })),
    deepShadow: rgbToHex(hslToRgb({ h: shH, s: clamp(s * 0.95, 0, 1), l: clamp(l - 0.3, 0.04, 0.48) })),
    rim: rgbToHex(hslToRgb({ h: (h + 18) % 360, s: clamp(s * 0.65, 0, 1), l: clamp(l + 0.22, 0.42, 0.94) })),
    eyeFill: isDarkBody ? '#f4f7fb' : '#141720',
    eyeRecess: isDarkBody ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.28)',
    eyeSheen: isDarkBody ? 'rgba(20,23,32,0.34)' : 'rgba(255,255,255,0.88)',
    edgeStroke: isDarkBody ? 'rgba(255,255,255,0.18)' : 'rgba(15,18,28,0.15)',
    groundShadow: `rgba(${Math.round(rgb.r * 0.22)},${Math.round(rgb.g * 0.22)},${Math.round(rgb.b * 0.28)},0.26)`,
    specularOpacity: isG ? 0.68 : 0.34,
    rimOpacity: isG ? 0.42 : 0.28,
    isDarkBody
  }
}

export function isFacialHair(flair: string): boolean {
  return ['mustache', 'beard', 'long-beard', 'sideburns', 'goatee'].includes(flair)
}

export function isHairTopper(topper: string): boolean {
  return (BOTLING_HAIR_TOPPERS as readonly string[]).includes(topper)
}

export function autoColorForSlot(slot: BotlingSlot, bodyColor: string, cfg: Pick<BotlingConfig, 'topper' | 'topperColor' | 'glasses' | 'neck' | 'flair'>): string {
  const rgb = parseCssColor(bodyColor)
  const { h, s } = rgbToHsl(rgb)
  const isDark = needsLightEyes(bodyColor)
  const ah = s < 0.12 ? 350 : (h + 155) % 360
  const autoAccent = rgbToHex(hslToRgb({ h: ah, s: 0.78, l: 0.5 }))
  const autoHair = isDark ? '#e6c370' : '#3d271c'

  if (slot === 'topper') {
    if (isHairTopper(cfg.topper)) return autoHair
    if (cfg.topper === 'crown' || cfg.topper === 'halo') return '#f59e0b'
    if (cfg.topper === 'cowboy') return '#8b4f24'
    if (cfg.topper === 'tophat') return '#232938'
    if (cfg.topper === 'wizard') return '#3b2d75'
    if (cfg.topper === 'sprout') return '#22c55e'
    if (cfg.topper === 'cat-ears') return bodyColor
    return autoAccent
  }
  if (slot === 'glasses') {
    if (cfg.glasses === 'round') return '#1e2432'
    if (cfg.glasses === 'shades') return '#0e1118'
    if (cfg.glasses === 'visor') return '#38bdf8'
    if (cfg.glasses === 'monocle') return '#f59e0b'
    return autoAccent
  }
  if (slot === 'neck') {
    if (cfg.neck === 'headphones') return '#1f2430'
    if (cfg.neck === 'pearls') return '#f4f6fa'
    if (cfg.neck === 'star-necklace') return '#f59e0b'
    return autoAccent
  }
  if (slot === 'flair') {
    if (cfg.flair === 'sparkle') return '#fde047'
    if (cfg.flair === 'earrings') return '#f59e0b'
    if (cfg.flair === 'blush') return '#fb7185'
    if (cfg.flair === 'freckles') return isDark ? '#f5d7af' : '#8a4424'
    const hairMatch = isHairTopper(cfg.topper) ? itemColorHex(cfg.topperColor) : undefined
    return hairMatch ?? autoHair
  }
  return autoAccent
}

export function buildAccessoryPalette(
  bodyColor: string,
  cfg: Pick<BotlingConfig, 'topper' | 'topperColor' | 'glassesColor' | 'neckColor' | 'flairColor'>
): BotlingAccessoryPalette {
  const rgb = parseCssColor(bodyColor)
  const { h, s } = rgbToHsl(rgb)
  const isDark = needsLightEyes(bodyColor)
  const ah = s < 0.12 ? 350 : (h + 155) % 360
  const autoAccent = rgbToHex(hslToRgb({ h: ah, s: 0.78, l: 0.5 }))
  const autoHair = isDark ? '#e6c370' : '#3d271c'

  const tc = itemColorHex(cfg.topperColor)
  const gc = itemColorHex(cfg.glassesColor)
  const nc = itemColorHex(cfg.neckColor)
  const fc = itemColorHex(cfg.flairColor)
  const hairMatch = isHairTopper(cfg.topper) ? tc : undefined

  const hair = buildShadeRamp(tc ?? autoHair)
  const hat = buildShadeRamp(tc ?? autoAccent)
  const glasses = buildShadeRamp(gc ?? autoAccent)
  const neck = buildShadeRamp(nc ?? autoAccent)
  const flair = buildShadeRamp(fc ?? hairMatch ?? autoHair)

  return {
    hairLit: hair.lit,
    hairMid: hair.mid,
    hairShadow: hair.shadow,
    hatLit: hat.lit,
    hatMid: hat.mid,
    hatShadow: hat.shadow,
    hatStripe: hat.stripe,
    hasCustomTopperColor: Boolean(tc),
    glassesLit: glasses.lit,
    glassesMid: glasses.mid,
    glassesShadow: glasses.shadow,
    hasCustomGlassesColor: Boolean(gc),
    neckLit: neck.lit,
    neckMid: neck.mid,
    neckShadow: neck.shadow,
    neckStripe: neck.stripe,
    hasCustomNeckColor: Boolean(nc),
    flairLit: flair.lit,
    flairMid: flair.mid,
    flairShadow: flair.shadow,
    hasCustomFlairColor: Boolean(fc),
    innerEar: 'rgba(255,138,174,0.56)',
    freckle: fc ? flair.mid : isDark ? 'rgba(245,215,175,0.68)' : 'rgba(138,68,36,0.65)',
    goldLit: '#fde047',
    goldShadow: '#ca8a04'
  }
}
