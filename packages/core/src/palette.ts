import { clamp } from './geometry.js'
import {
  BOTLING_HAIR_TOPPERS, type BotlingAccessoryPalette, type BotlingConfig, type BotlingFinish, type BotlingPalette,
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

const presets = (spec: string) => spec.split(' ').map(s => s.split(':'))

export const BODY_PRESETS: readonly { readonly name: string; readonly hex: string }[] = presets(
  'Violet:8b5cf6 Indigo:6366f1 Sky:38bdf8 Cyan:06b6d4 Teal:14b8a6 Emerald:10b981 Lime:84cc16 Amber:f59e0b Orange:f97316 Coral:fb7185 Rose:f43f5e Fuchsia:d946ef Cobalt:3b82f6 Gold:eab308 Terracotta:c26546 Slate:475569 Obsidian:1f2430 Pearl:e7ecf3'
).map(([name, hex]) => ({ name, hex: `#${hex}` }))

export const ITEM_PRESETS: readonly { readonly id: string; readonly name: string; readonly hex: string }[] = presets(
  'raven:1f2330 espresso:543322 auburn:b84621 crimson:e11d48 gold:eab308 emerald:10b981 cyan:0ea5e9 violet:8b5cf6 rose:ec4899 silver:cbd5e1'
).map(([id, hex]) => ({ id, name: id[0].toUpperCase() + id.slice(1), hex: `#${hex}` }))

const ITEM_BY_ID = new Map(ITEM_PRESETS.map(p => [p.id, p]))
const ITEM_BY_HEX = new Map(ITEM_PRESETS.map(p => [p.hex, p]))
const BODY_NAME_BY_HEX = new Map(BODY_PRESETS.map(p => [p.hex, p.name]))

export function normalizeHex(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null
  let s = raw.trim().toLowerCase().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]
  return /^[0-9a-f]{6}$/.test(s) ? `#${s}` : null
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map(n => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('')}`
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = l - c / 2
  // One [r, g, b] ordering of (c, x, 0) per 60° sextant; a non-finite hue falls through to the last.
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c]][Math.floor(hue / 60)] ?? [c, 0, x]
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) }
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  const d = max - min, l = (max + min) / 2
  if (d < 1e-6) return { h: 0, s: 0, l }
  const h = max === rn ? 60 * (((gn - bn) / d) % 6) : max === gn ? 60 * ((bn - rn) / d + 2) : 60 * ((rn - gn) / d + 4)
  return { h: (h + 360) % 360, s: d / (1 - Math.abs(2 * l - 1)), l }
}

export function parseCssColor(input: string): Rgb {
  const hex = normalizeHex(input)
  if (hex) return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) }
  const trimmed = (input || '').trim()
  const hsl = trimmed.match(/^hsla?\(\s*([-\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i)
  if (hsl) return hslToRgb({ h: parseFloat(hsl[1]), s: clamp(parseFloat(hsl[2]) / 100, 0, 1), l: clamp(parseFloat(hsl[3]) / 100, 0, 1) })
  const rgb = trimmed.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i)
  if (rgb) return { r: clamp(parseFloat(rgb[1]), 0, 255), g: clamp(parseFloat(rgb[2]), 0, 255), b: clamp(parseFloat(rgb[3]), 0, 255) }
  return { r: 139, g: 92, b: 246 }
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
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

const isAuto = (token: string | null | undefined): token is null | undefined | '' | 'auto' => !token || token === 'auto'

export function itemColorHex(token: string | null | undefined): string | undefined {
  return isAuto(token) ? undefined : (ITEM_BY_ID.get(token)?.hex ?? normalizeHex(token) ?? undefined)
}

export function canonicalItemColor(token: string | null | undefined): string {
  if (isAuto(token)) return 'auto'
  if (ITEM_BY_ID.has(token)) return token
  const hex = normalizeHex(token)
  return hex ? (ITEM_BY_HEX.get(hex)?.id ?? hex.slice(1)) : 'auto'
}

export function labelForBodyColor(hex: string): string {
  const h = normalizeHex(hex)
  return (h && BODY_NAME_BY_HEX.get(h)) || (h ? h.toUpperCase() : 'Violet')
}

export function labelForItemColor(token: string | null | undefined): string {
  if (isAuto(token)) return 'Auto'
  const hex = normalizeHex(token)
  return ITEM_BY_ID.get(token)?.name ?? (hex ? (ITEM_BY_HEX.get(hex)?.name ?? hex.toUpperCase()) : 'Auto')
}

/** Hex for an HSL colour whose saturation is scaled by `sMul` and whose lightness is shifted then clamped. */
function tone(h: number, s: number, sMul: number, l: number, lMin: number, lMax: number): string {
  return rgbToHex(hslToRgb({ h, s: clamp(s * sMul, 0, 1), l: clamp(l, lMin, lMax) }))
}

export function buildShadeRamp(baseHex: string): ShadeRamp {
  const { h, s, l } = rgbToHsl(parseCssColor(baseHex))
  return {
    lit: tone(h, s, 0.9, l + 0.18, 0.22, 0.95),
    mid: baseHex,
    shadow: tone(h, s, 1.05, l - 0.18, 0.04, 0.62),
    stripe: rgbToHex(hslToRgb({ h: (h + 34) % 360, s: clamp(Math.max(s, 0.35), 0, 0.85), l: clamp(l + 0.26, 0.52, 0.92) }))
  }
}

export function buildBotlingPalette(color: string, finish: BotlingFinish = 'clay'): BotlingPalette {
  const rgb = parseCssColor(color)
  const { h, s, l } = rgbToHsl(rgb)
  const isDarkBody = needsLightEyes(color)
  const isG = finish === 'gloss'
  // Lit tones lean warm (52°) and shadows lean cool (242°) unless the body is near-grey.
  const shiftHueToward = (target: number, amount: number) =>
    s > 0.08 ? (h + (((target - h + 540) % 360) - 180) * amount + 360) % 360 : h
  const litH = shiftHueToward(52, 0.08)
  const shH = shiftHueToward(242, 0.14)

  return {
    highlight: tone(litH, s, 0.75, l + (isG ? 0.36 : 0.26), 0.48, 0.97),
    lit: tone(litH, s, 0.96, l + (isG ? 0.18 : 0.14), 0.28, 0.92),
    mid: tone(h, s, 1.04, l, 0.14, 0.86),
    shadow: tone(shH, s, 1.08, l - (isG ? 0.24 : 0.2), 0.06, 0.62),
    deepShadow: tone(shH, s, 0.95, l - 0.3, 0.04, 0.48),
    rim: tone((h + 18) % 360, s, 0.65, l + 0.22, 0.42, 0.94),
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

function autoBase(bodyColor: string) {
  const { h, s } = rgbToHsl(parseCssColor(bodyColor))
  const isDark = needsLightEyes(bodyColor)
  return {
    isDark,
    autoAccent: rgbToHex(hslToRgb({ h: s < 0.12 ? 350 : (h + 155) % 360, s: 0.78, l: 0.5 })),
    autoHair: isDark ? '#e6c370' : '#3d271c'
  }
}

const AUTO_SLOT_HEX: Record<string, string> = {
  crown: '#f59e0b', halo: '#f59e0b', cowboy: '#8b4f24', tophat: '#232938', wizard: '#3b2d75', sprout: '#22c55e',
  round: '#1e2432', shades: '#0e1118', visor: '#38bdf8', monocle: '#f59e0b',
  headphones: '#1f2430', pearls: '#f4f6fa', 'star-necklace': '#f59e0b',
  sparkle: '#fde047', earrings: '#f59e0b', blush: '#fb7185'
}

export function autoColorForSlot(slot: BotlingSlot, bodyColor: string, cfg: Pick<BotlingConfig, 'topper' | 'topperColor' | 'glasses' | 'neck' | 'flair'>): string {
  const { isDark, autoAccent, autoHair } = autoBase(bodyColor)
  const item = cfg[slot]
  if (slot === 'topper' && isHairTopper(item)) return autoHair
  if (slot === 'topper' && item === 'cat-ears') return bodyColor
  if (slot === 'flair' && item === 'freckles') return isDark ? '#f5d7af' : '#8a4424'
  // Facial hair follows a hair topper's colour; everything else falls back to the body's accent.
  const fallback = slot === 'flair' ? ((isHairTopper(cfg.topper) ? itemColorHex(cfg.topperColor) : undefined) ?? autoHair) : autoAccent
  return AUTO_SLOT_HEX[item] ?? fallback
}

export function buildAccessoryPalette(
  bodyColor: string,
  cfg: Pick<BotlingConfig, 'topper' | 'topperColor' | 'glassesColor' | 'neckColor' | 'flairColor'>
): BotlingAccessoryPalette {
  const { isDark, autoAccent, autoHair } = autoBase(bodyColor)
  const tc = itemColorHex(cfg.topperColor)
  const gc = itemColorHex(cfg.glassesColor)
  const nc = itemColorHex(cfg.neckColor)
  const fc = itemColorHex(cfg.flairColor)
  const hair = buildShadeRamp(tc ?? autoHair)
  const hat = buildShadeRamp(tc ?? autoAccent)
  const glasses = buildShadeRamp(gc ?? autoAccent)
  const neck = buildShadeRamp(nc ?? autoAccent)
  const flair = buildShadeRamp(fc ?? (isHairTopper(cfg.topper) ? tc : undefined) ?? autoHair)

  return {
    hairLit: hair.lit, hairMid: hair.mid, hairShadow: hair.shadow,
    hatLit: hat.lit, hatMid: hat.mid, hatShadow: hat.shadow, hatStripe: hat.stripe,
    hasCustomTopperColor: Boolean(tc),
    glassesLit: glasses.lit, glassesMid: glasses.mid, glassesShadow: glasses.shadow,
    hasCustomGlassesColor: Boolean(gc),
    neckLit: neck.lit, neckMid: neck.mid, neckShadow: neck.shadow, neckStripe: neck.stripe,
    hasCustomNeckColor: Boolean(nc),
    flairLit: flair.lit, flairMid: flair.mid, flairShadow: flair.shadow,
    hasCustomFlairColor: Boolean(fc),
    innerEar: 'rgba(255,138,174,0.56)',
    freckle: fc ? flair.mid : isDark ? 'rgba(245,215,175,0.68)' : 'rgba(138,68,36,0.65)',
    goldLit: '#fde047',
    goldShadow: '#ca8a04'
  }
}
