import { hashSeed } from './gaze.js'
import { clamp, nearestStepIndex } from './geometry.js'
import { BODY_PRESETS, ITEM_PRESETS, canonicalItemColor, normalizeHex } from './palette.js'
import { isPackToken } from './packs.js'
import {
  BOTLING_EMOTION_MODES, BOTLING_EYE_SHAPES, BOTLING_EYE_SIZE_DEFAULT, BOTLING_EYE_SIZE_STEPS, BOTLING_FINISHES,
  BOTLING_FLAIRS, BOTLING_GLASSES, BOTLING_GLASSES_TINTS, BOTLING_ITEM_SCALE_DEFAULT, BOTLING_ITEM_SCALE_STEPS,
  BOTLING_NECKS, BOTLING_TOPPERS, BOTLING_VARIANTS, DEFAULT_BOTLING_CONFIG, type BotlingConfig, type BotlingEmotionMode,
  type BotlingSlot
} from './types.js'

const VARIANTS = new Set<string>(BOTLING_VARIANTS)
const FINISHES = new Set<string>(BOTLING_FINISHES)
const EYE_SHAPES = new Set<string>(BOTLING_EYE_SHAPES)
const EMOTIONS = new Set<string>(BOTLING_EMOTION_MODES)
const TINTS = new Set<string>(BOTLING_GLASSES_TINTS)
/** DNA key letter and built-in item whitelist for each accessory slot. */
const SLOTS: Record<string, [BotlingSlot, Set<string>]> = {
  t: ['topper', new Set(BOTLING_TOPPERS)],
  g: ['glasses', new Set(BOTLING_GLASSES)],
  n: ['neck', new Set(BOTLING_NECKS)],
  f: ['flair', new Set(BOTLING_FLAIRS)]
}
const SLOT_ENTRIES = Object.entries(SLOTS)

/** `val` if it is a whitelisted member of `set`, else `fallback`. */
function oneOf<T extends string>(set: Set<string>, val: unknown, fallback: T): T {
  return typeof val === 'string' && set.has(val) ? (val as T) : fallback
}

/** A built-in or `@pack/item` token for the slot keyed `key`, else `''` (legacy `stubble` maps to `beard`). */
function slotToken(key: string, val: unknown): string {
  if (key === 'f' && val === 'stubble') return 'beard'
  return typeof val === 'string' && (SLOTS[key][1].has(val) || isPackToken(val)) ? val : ''
}

function snapStep(val: unknown, steps: readonly number[], fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val)
  return Number.isFinite(n) ? steps[nearestStepIndex(n, steps)] : fallback
}

/** Strictly whitelist and normalize any untrusted partial BotlingConfig object. */
export function sanitizeBotlingConfig(input?: Partial<BotlingConfig> | null): BotlingConfig {
  const raw: Partial<BotlingConfig> = input && typeof input === 'object' ? input : {}
  const out = {
    variant: oneOf(VARIANTS, raw.variant, DEFAULT_BOTLING_CONFIG.variant),
    finish: raw.finish === 'gloss' ? 'gloss' : 'clay',
    color: (typeof raw.color === 'string' ? normalizeHex(raw.color) : null) ?? DEFAULT_BOTLING_CONFIG.color,
    eyeSize: snapStep(raw.eyeSize, BOTLING_EYE_SIZE_STEPS, BOTLING_EYE_SIZE_DEFAULT),
    eyeShape: oneOf(EYE_SHAPES, raw.eyeShape, DEFAULT_BOTLING_CONFIG.eyeShape),
    feeling: oneOf(EMOTIONS, raw.feeling, DEFAULT_BOTLING_CONFIG.feeling)
  } as BotlingConfig
  for (const [key, [slot]] of SLOT_ENTRIES) {
    const color = raw[`${slot}Color`]
    out[slot] = slotToken(key, raw[slot])
    if (slot === 'topper' || slot === 'flair') out[`${slot}Wisdom`] = raw[`${slot}Wisdom`] === true
    out[`${slot}Color`] = typeof color === 'string' ? canonicalItemColor(color) : 'auto'
    out[`${slot}Scale`] = snapStep(raw[`${slot}Scale`], BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT)
    if (slot === 'glasses') out.glassesTint = oneOf(TINTS, raw.glassesTint, 'auto')
  }
  return out
}

export function isBotlingDna(value: string | null | undefined): boolean {
  return parseBotlingDna(value) !== null
}

export function encodeBotlingDna(cfg: Partial<BotlingConfig>, opts: { versionPrefix?: boolean } = {}): string {
  const full = sanitizeBotlingConfig(cfg)
  const parts: string[] = []
  if (full.eyeSize !== BOTLING_EYE_SIZE_DEFAULT) parts.push(`e=${full.eyeSize}`)
  if (full.eyeShape !== 'pill') parts.push(`es=${full.eyeShape}`)
  if (full.feeling !== 'auto') parts.push(`em=${full.feeling}`)
  if (full.topperWisdom) parts.push('hw=1')
  if (full.flairWisdom) parts.push('fw=1')
  for (const [key, [slot]] of SLOT_ENTRIES) {
    if (!full[slot]) continue
    parts.push(`${key}=${full[slot]}`)
    if (full[`${slot}Color`] !== 'auto') parts.push(`${key}c=${full[`${slot}Color`]}`)
    if (full[`${slot}Scale`] !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`${key}s=${full[`${slot}Scale`]}`)
    if (slot === 'glasses' && full.glassesTint !== 'auto') parts.push(`gt=${full.glassesTint}`)
  }
  parts.push(`c=${full.color.slice(1)}`)
  return `${opts.versionPrefix !== false ? 'v1:' : ''}${full.variant}:${full.finish}:${parts.join(',')}`
}

/** Strict whitelist parser for Botling DNA (`v1:...`, `botling:...`, or bare `variant:finish:...`). */
export function parseBotlingDna(raw: string | null | undefined): BotlingConfig | null {
  if (!raw || typeof raw !== 'string') return null
  const segs = raw.trim().replace(/^(?:v1:|botling:)/, '').split(':')
  if (segs.length === 1 && raw.trim().startsWith('botling:')) segs.push('clay')
  if (segs.length < 2 || !VARIANTS.has(segs[0]) || !FINISHES.has(segs[1])) return null

  const out = { ...DEFAULT_BOTLING_CONFIG, variant: segs[0], finish: segs[1] } as BotlingConfig
  for (const kv of (segs[2] ?? '').split(',')) {
    const eq = kv.indexOf('=')
    const k = kv.slice(0, eq)
    const val = kv.slice(eq + 1)
    if (eq <= 0 || !val) continue
    const [, key, field] = /^([tgnf])([cs]?)$/.exec(k) ?? []
    if (key) {
      const slot = SLOTS[key][0]
      if (field === 'c') out[`${slot}Color`] = canonicalItemColor(val)
      else if (field === 's') out[`${slot}Scale`] = snapStep(val, BOTLING_ITEM_SCALE_STEPS, out[`${slot}Scale`])
      else out[slot] = slotToken(key, val) || out[slot]
    } else if (k === 'e') out.eyeSize = snapStep(val, BOTLING_EYE_SIZE_STEPS, out.eyeSize)
    else if (k === 'es') out.eyeShape = oneOf(EYE_SHAPES, val, out.eyeShape)
    else if (k === 'em') out.feeling = oneOf(EMOTIONS, val, out.feeling)
    else if (k === 'c') out.color = normalizeHex(val) ?? out.color
    else if (k === 'hw') out.topperWisdom = val === '1'
    else if (k === 'fw') out.flairWisdom = val === '1'
    else if (k === 'gt') out.glassesTint = oneOf(TINTS, val, out.glassesTint)
  }
  return out
}

/** Deterministic Botling generator from any seed (agent name, username, repo slug). */
export function botlingFromSeed(seed: string): BotlingConfig {
  const key = (seed || 'botling').trim().toLowerCase()
  const h1 = hashSeed(key)
  const h2 = hashSeed(`${key}:style`)
  const h3 = hashSeed(`${key}:gear`)
  return {
    ...DEFAULT_BOTLING_CONFIG,
    variant: BOTLING_VARIANTS[h1 % BOTLING_VARIANTS.length],
    finish: (h2 & 3) === 0 ? 'gloss' : 'clay',
    color: BODY_PRESETS[(h1 >>> 4) % (BODY_PRESETS.length - 1)].hex,
    eyeShape: BOTLING_EYE_SHAPES[(h2 >>> 2) % BOTLING_EYE_SHAPES.length],
    topper: (h3 & 7) < 5 ? BOTLING_TOPPERS[(h3 >>> 3) % BOTLING_TOPPERS.length] : '',
    glasses: (h3 >>> 8) % 3 === 0 ? BOTLING_GLASSES[(h3 >>> 10) % BOTLING_GLASSES.length] : '',
    neck: (h3 >>> 14) % 3 === 0 ? BOTLING_NECKS[(h3 >>> 16) % BOTLING_NECKS.length] : '',
    flair: (h3 >>> 20) % 4 === 0 ? BOTLING_FLAIRS[(h3 >>> 22) % BOTLING_FLAIRS.length] : ''
  }
}

const RANDOM_FEELINGS: readonly BotlingEmotionMode[] = ['auto', 'none', 'wink', 'curious', 'sleepy']

/** Generate a curated random Botling configuration using the given RNG. */
export function randomBotlingConfig(rng: () => number = Math.random): BotlingConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[clamp(Math.floor(rng() * arr.length), 0, arr.length - 1)]
  // The order of rng() draws below is part of the contract: a seeded RNG must keep producing the same Botling.
  const topper = rng() < 0.85 ? pick(BOTLING_TOPPERS) : ''
  const glasses = rng() < 0.55 ? pick(BOTLING_GLASSES) : ''
  const flair = rng() < 0.55 ? pick(BOTLING_FLAIRS) : ''
  const neck = rng() < 0.6 ? pick(BOTLING_NECKS) : ''
  const col = (on: string, p: number) => (on && rng() >= p ? pick(ITEM_PRESETS).id : 'auto')
  return {
    ...DEFAULT_BOTLING_CONFIG,
    variant: pick(BOTLING_VARIANTS),
    finish: rng() < 0.35 ? 'gloss' : 'clay',
    color: pick(BODY_PRESETS).hex,
    eyeSize: pick(BOTLING_EYE_SIZE_STEPS.slice(1, 6)),
    eyeShape: pick(BOTLING_EYE_SHAPES),
    feeling: rng() < 0.65 ? 'auto' : pick(RANDOM_FEELINGS),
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

export function resolveBotlingInput(input: string | Partial<BotlingConfig>): BotlingConfig {
  return typeof input === 'string' ? (parseBotlingDna(input) ?? botlingFromSeed(input)) : sanitizeBotlingConfig(input)
}
