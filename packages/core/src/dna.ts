import { hashSeed } from './gaze.js'
import { clamp, nearestStepIndex } from './geometry.js'
import { BODY_PRESETS, ITEM_PRESETS, canonicalItemColor, normalizeHex } from './palette.js'
import { isPackToken } from './packs.js'
import {
  IMPLET_EYE_SHAPES, IMPLET_EYE_SIZE_DEFAULT, IMPLET_EYE_SIZE_STEPS, IMPLET_FINISHES,
  IMPLET_FLAIRS, IMPLET_GLASSES, IMPLET_GLASSES_TINTS, IMPLET_ITEM_SCALE_DEFAULT, IMPLET_ITEM_SCALE_STEPS,
  IMPLET_NECKS, IMPLET_TOPPERS, IMPLET_VARIANTS, DEFAULT_IMPLET_CONFIG, type ImpletConfig, type ImpletSlot
} from './types.js'

const oneOf = <T extends string>(list: readonly T[], val: unknown, fallback: T): T =>
  typeof val === 'string' && (list as readonly string[]).includes(val) ? (val as T) : fallback

/** DNA key letter and built-in item whitelist for each accessory slot. */
const SLOTS: Record<string, [ImpletSlot, readonly string[]]> = {
  t: ['topper', IMPLET_TOPPERS],
  g: ['glasses', IMPLET_GLASSES],
  n: ['neck', IMPLET_NECKS],
  f: ['flair', IMPLET_FLAIRS]
}
const SLOT_ENTRIES = Object.entries(SLOTS)

/**
 * `impletFromSeed` gives a name (an agent, a username, a repo) a stable identity, so it draws from
 * this frozen snapshot of the 0.4.0 catalogue instead of the live lists. New shapes, colors and
 * accessories never change an existing seed's Implet; they reach seeds only through DNA.
 * `randomImpletConfig` uses the live lists, so every new accessory joins Randomize automatically.
 */
const SEED_CATALOGUE = {
  variants: ['pebble', 'orb', 'squircle', 'pill', 'cloud', 'clover', 'star', 'gem', 'drop', 'hex', 'dome', 'wedge'],
  colors: ['#8b5cf6', '#6366f1', '#38bdf8', '#06b6d4', '#14b8a6', '#10b981', '#84cc16', '#f59e0b', '#f97316', '#fb7185', '#f43f5e', '#d946ef', '#3b82f6', '#eab308', '#c26546', '#475569', '#1f2430', '#e7ecf3'],
  eyeShapes: ['pill', 'round', 'almond', 'happy', 'anime', 'star'],
  toppers: ['tuft', 'quiff', 'curly', 'mohawk', 'bob', 'pigtails', 'ponytail', 'bow-hair', 'updo', 'side-part', 'beanie', 'beret', 'cowboy', 'cap', 'crown', 'tophat', 'wizard', 'cat-ears', 'sprout', 'halo'],
  glasses: ['round', 'shades', 'cat', 'visor', 'monocle'],
  necks: ['bowtie', 'scarf', 'tie', 'headphones', 'bandana', 'pearls', 'star-necklace'],
  flairs: ['freckles', 'blush', 'earrings', 'sparkle', 'mustache', 'beard', 'goatee', 'long-beard', 'sideburns']
} as const

/** A built-in or `@pack/item` token for the slot keyed `key`, else `''` (legacy `stubble` maps to `beard`). */
function slotToken(key: string, val: unknown): string {
  if (key === 'f' && val === 'stubble') return 'beard'
  return typeof val === 'string' && (SLOTS[key][1].includes(val) || isPackToken(val)) ? val : ''
}

function snapStep(val: unknown, steps: readonly number[], fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val)
  return Number.isFinite(n) ? steps[nearestStepIndex(n, steps)] : fallback
}

/** Strictly whitelist and normalize any untrusted partial ImpletConfig object. */
export function sanitizeImpletConfig(input?: Partial<ImpletConfig> | null): ImpletConfig {
  const raw: Partial<ImpletConfig> = input && typeof input === 'object' ? input : {}
  const out = {
    variant: oneOf(IMPLET_VARIANTS, raw.variant, DEFAULT_IMPLET_CONFIG.variant),
    finish: raw.finish === 'gloss' ? 'gloss' : 'clay',
    color: (typeof raw.color === 'string' ? normalizeHex(raw.color) : null) ?? DEFAULT_IMPLET_CONFIG.color,
    eyeSize: snapStep(raw.eyeSize, IMPLET_EYE_SIZE_STEPS, IMPLET_EYE_SIZE_DEFAULT),
    eyeShape: oneOf(IMPLET_EYE_SHAPES, raw.eyeShape, DEFAULT_IMPLET_CONFIG.eyeShape)
  } as ImpletConfig
  for (const [key, [slot]] of SLOT_ENTRIES) {
    const color = raw[`${slot}Color`]
    out[slot] = slotToken(key, raw[slot])
    if (slot === 'topper' || slot === 'flair') out[`${slot}Wisdom`] = raw[`${slot}Wisdom`] === true
    out[`${slot}Color`] = typeof color === 'string' ? canonicalItemColor(color) : 'auto'
    out[`${slot}Scale`] = snapStep(raw[`${slot}Scale`], IMPLET_ITEM_SCALE_STEPS, IMPLET_ITEM_SCALE_DEFAULT)
    if (slot === 'glasses') out.glassesTint = oneOf(IMPLET_GLASSES_TINTS, raw.glassesTint, 'auto')
  }
  return out
}

export function isImpletDna(value: string | null | undefined): boolean {
  return !!parseImpletDna(value)
}

export function encodeImpletDna(cfg: Partial<ImpletConfig>, opts: { versionPrefix?: boolean } = {}): string {
  const full = sanitizeImpletConfig(cfg)
  const parts: string[] = []
  if (full.eyeSize !== IMPLET_EYE_SIZE_DEFAULT) parts.push(`e=${full.eyeSize}`)
  if (full.eyeShape !== 'pill') parts.push(`es=${full.eyeShape}`)
  if (full.topperWisdom) parts.push('hw=1')
  if (full.flairWisdom) parts.push('fw=1')
  for (const [key, [slot]] of SLOT_ENTRIES) {
    if (!full[slot]) continue
    parts.push(`${key}=${full[slot]}`)
    if (full[`${slot}Color`] !== 'auto') parts.push(`${key}c=${full[`${slot}Color`]}`)
    if (full[`${slot}Scale`] !== IMPLET_ITEM_SCALE_DEFAULT) parts.push(`${key}s=${full[`${slot}Scale`]}`)
    if (slot === 'glasses' && full.glassesTint !== 'auto') parts.push(`gt=${full.glassesTint}`)
  }
  parts.push(`c=${full.color.slice(1)}`)
  return `${opts.versionPrefix !== false ? 'v1:' : ''}${full.variant}:${full.finish}:${parts.join(',')}`
}

/** Strict whitelist parser for Implet DNA (`v1:...` or bare `variant:finish:...`). */
export function parseImpletDna(raw: string | null | undefined): ImpletConfig | null {
  if (!raw || typeof raw !== 'string') return null
  const segs = raw.trim().replace(/^v1:/, '').split(':')
  if (segs.length < 2 || !(IMPLET_VARIANTS as readonly string[]).includes(segs[0]) || !(IMPLET_FINISHES as readonly string[]).includes(segs[1])) return null

  const out = { ...DEFAULT_IMPLET_CONFIG, variant: segs[0], finish: segs[1] } as ImpletConfig
  for (const kv of (segs[2] ?? '').split(',')) {
    const eq = kv.indexOf('=')
    const k = kv.slice(0, eq)
    const val = kv.slice(eq + 1)
    if (eq <= 0 || !val) continue
    const [, key, field] = /^([tgnf])([cs]?)$/.exec(k) ?? []
    if (key) {
      const slot = SLOTS[key][0]
      if (field === 'c') out[`${slot}Color`] = canonicalItemColor(val)
      else if (field === 's') out[`${slot}Scale`] = snapStep(val, IMPLET_ITEM_SCALE_STEPS, out[`${slot}Scale`])
      else out[slot] = slotToken(key, val) || out[slot]
    } else if (k === 'e') out.eyeSize = snapStep(val, IMPLET_EYE_SIZE_STEPS, out.eyeSize)
    else if (k === 'es') out.eyeShape = oneOf(IMPLET_EYE_SHAPES, val, out.eyeShape)
    else if (k === 'c') out.color = normalizeHex(val) ?? out.color
    else if (k === 'hw') out.topperWisdom = val === '1'
    else if (k === 'fw') out.flairWisdom = val === '1'
    else if (k === 'gt') out.glassesTint = oneOf(IMPLET_GLASSES_TINTS, val, out.glassesTint)
  }
  return out
}

/** Deterministic Implet generator from any seed (agent name, username, repo slug). */
export function impletFromSeed(seed: string): ImpletConfig {
  const key = (seed || 'implet').trim().toLowerCase()
  const h1 = hashSeed(key)
  const h2 = hashSeed(`${key}:style`)
  const h3 = hashSeed(`${key}:gear`)
  const S = SEED_CATALOGUE, at = <T,>(list: readonly T[], n: number) => list[n % list.length]
  return {
    ...DEFAULT_IMPLET_CONFIG,
    variant: at(S.variants, h1),
    finish: (h2 & 3) === 0 ? 'gloss' : 'clay',
    // The last preset (near-white) is skipped for seeds.
    color: S.colors[(h1 >>> 4) % (S.colors.length - 1)],
    eyeShape: at(S.eyeShapes, h2 >>> 2),
    topper: (h3 & 7) < 5 ? at(S.toppers, h3 >>> 3) : '',
    glasses: (h3 >>> 8) % 3 === 0 ? at(S.glasses, h3 >>> 10) : '',
    neck: (h3 >>> 14) % 3 === 0 ? at(S.necks, h3 >>> 16) : '',
    flair: (h3 >>> 20) % 4 === 0 ? at(S.flairs, h3 >>> 22) : ''
  }
}

/**
 * Generate a curated random Implet using the given RNG. It draws from the live catalogue, so new
 * shapes and accessories join Randomize as soon as they ship. A seeded RNG is repeatable within one
 * version only; persist an Implet as DNA, not as a seed.
 */
export function randomImpletConfig(rng: () => number = Math.random): ImpletConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[clamp(Math.floor(rng() * arr.length), 0, arr.length - 1)]
  const topper = rng() < 0.85 ? pick(IMPLET_TOPPERS) : ''
  const glasses = rng() < 0.55 ? pick(IMPLET_GLASSES) : ''
  const flair = rng() < 0.55 ? pick(IMPLET_FLAIRS) : ''
  const neck = rng() < 0.6 ? pick(IMPLET_NECKS) : ''
  const col = (on: string, p: number) => (on && rng() >= p ? pick(ITEM_PRESETS).id : 'auto')
  return {
    ...DEFAULT_IMPLET_CONFIG,
    variant: pick(IMPLET_VARIANTS),
    finish: rng() < 0.35 ? 'gloss' : 'clay',
    color: pick(BODY_PRESETS).hex,
    eyeSize: pick(IMPLET_EYE_SIZE_STEPS.slice(1, 6)),
    eyeShape: pick(IMPLET_EYE_SHAPES),
    topper,
    topperColor: col(topper, 0.45),
    glasses,
    glassesColor: col(glasses, 0.5),
    glassesTint: glasses ? (rng() < 0.4 ? 'sun' : 'clear') : 'auto',
    flair,
    flairColor: col(flair, 0.5),
    neck,
    neckColor: col(neck, 0.45)
  }
}

export function resolveImpletInput(input: string | Partial<ImpletConfig>): ImpletConfig {
  return typeof input === 'string' ? (parseImpletDna(input) ?? impletFromSeed(input)) : sanitizeImpletConfig(input)
}
