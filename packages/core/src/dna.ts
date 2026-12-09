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
 * The glasses that existed when the seeded generators shipped. `impletFromSeed` and a seeded
 * `randomImpletConfig` must keep producing the same Implet, so they draw from this frozen list;
 * newer styles (like `aviator`) are opt-in through the Studio or DNA.
 */
const SEEDED_GLASSES = ['round', 'shades', 'cat', 'visor', 'monocle'] as const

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
  return {
    ...DEFAULT_IMPLET_CONFIG,
    variant: IMPLET_VARIANTS[h1 % IMPLET_VARIANTS.length],
    finish: (h2 & 3) === 0 ? 'gloss' : 'clay',
    color: BODY_PRESETS[(h1 >>> 4) % (BODY_PRESETS.length - 1)].hex,
    eyeShape: IMPLET_EYE_SHAPES[(h2 >>> 2) % IMPLET_EYE_SHAPES.length],
    topper: (h3 & 7) < 5 ? IMPLET_TOPPERS[(h3 >>> 3) % IMPLET_TOPPERS.length] : '',
    glasses: (h3 >>> 8) % 3 === 0 ? SEEDED_GLASSES[(h3 >>> 10) % SEEDED_GLASSES.length] : '',
    neck: (h3 >>> 14) % 3 === 0 ? IMPLET_NECKS[(h3 >>> 16) % IMPLET_NECKS.length] : '',
    flair: (h3 >>> 20) % 4 === 0 ? IMPLET_FLAIRS[(h3 >>> 22) % IMPLET_FLAIRS.length] : ''
  }
}

/** Generate a curated random Implet configuration using the given RNG. */
export function randomImpletConfig(rng: () => number = Math.random): ImpletConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[clamp(Math.floor(rng() * arr.length), 0, arr.length - 1)]
  // The order of rng() draws below is part of the contract: a seeded RNG must keep producing the same Implet.
  const topper = rng() < 0.85 ? pick(IMPLET_TOPPERS) : ''
  const glasses = rng() < 0.55 ? pick(SEEDED_GLASSES) : ''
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
