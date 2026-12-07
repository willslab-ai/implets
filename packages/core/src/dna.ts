import { hashSeed } from './gaze.js'
import { nearestStepIndex } from './geometry.js'
import { BODY_PRESETS, canonicalItemColor, normalizeHex } from './palette.js'
import { isPackToken } from './packs.js'
import {
  BOTLING_EMOTION_MODES,
  BOTLING_EYE_SHAPES,
  BOTLING_EYE_SIZE_DEFAULT,
  BOTLING_EYE_SIZE_STEPS,
  BOTLING_FINISHES,
  BOTLING_FLAIRS,
  BOTLING_GLASSES,
  BOTLING_GLASSES_TINTS,
  BOTLING_ITEM_SCALE_DEFAULT,
  BOTLING_ITEM_SCALE_STEPS,
  BOTLING_NECKS,
  BOTLING_TOPPERS,
  BOTLING_VARIANTS,
  DEFAULT_BOTLING_CONFIG,
  type BotlingConfig,
  type BotlingEmotionMode,
  type BotlingEyeShape,
  type BotlingFinish,
  type BotlingGlassesTint,
  type BotlingVariant
} from './types.js'

const VARIANT_SET = new Set<string>(BOTLING_VARIANTS)
const FINISH_SET = new Set<string>(BOTLING_FINISHES)
const EYE_SHAPE_SET = new Set<string>(BOTLING_EYE_SHAPES)
const EMOTION_SET = new Set<string>(BOTLING_EMOTION_MODES)
const TOPPER_SET = new Set<string>(BOTLING_TOPPERS)
const GLASSES_SET = new Set<string>(BOTLING_GLASSES)
const GLASSES_TINT_SET = new Set<string>(BOTLING_GLASSES_TINTS)
const NECK_SET = new Set<string>(BOTLING_NECKS)
const FLAIR_SET = new Set<string>(BOTLING_FLAIRS)

function isAllowedSlotToken(val: unknown, baseSet: Set<string>): val is string {
  return typeof val === 'string' && (baseSet.has(val) || isPackToken(val))
}

function normalizeFlairToken(val: unknown): string {
  if (val === 'long-beard') return 'beard'
  return isAllowedSlotToken(val, FLAIR_SET) ? val : ''
}

function snapStep(val: unknown, steps: readonly number[], fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val)
  return Number.isFinite(n) ? steps[nearestStepIndex(n, steps)] : fallback
}

/** Strictly whitelist and normalize any untrusted partial BotlingConfig object. */
export function sanitizeBotlingConfig(input?: Partial<BotlingConfig> | null): BotlingConfig {
  const raw = input && typeof input === 'object' ? input : {}
  const variant: BotlingVariant =
    typeof raw.variant === 'string' && VARIANT_SET.has(raw.variant)
      ? (raw.variant as BotlingVariant)
      : DEFAULT_BOTLING_CONFIG.variant
  const finish: BotlingFinish = raw.finish === 'gloss' ? 'gloss' : 'clay'
  const color = (typeof raw.color === 'string' ? normalizeHex(raw.color) : null) ?? DEFAULT_BOTLING_CONFIG.color
  const eyeSize = snapStep(raw.eyeSize, BOTLING_EYE_SIZE_STEPS, BOTLING_EYE_SIZE_DEFAULT)
  const eyeShape: BotlingEyeShape =
    typeof raw.eyeShape === 'string' && EYE_SHAPE_SET.has(raw.eyeShape)
      ? (raw.eyeShape as BotlingEyeShape)
      : DEFAULT_BOTLING_CONFIG.eyeShape
  const feeling: BotlingEmotionMode =
    typeof raw.feeling === 'string' && EMOTION_SET.has(raw.feeling)
      ? (raw.feeling as BotlingEmotionMode)
      : DEFAULT_BOTLING_CONFIG.feeling

  return {
    variant,
    finish,
    color,
    eyeSize,
    eyeShape,
    feeling,
    topper: isAllowedSlotToken(raw.topper, TOPPER_SET) ? raw.topper : '',
    topperColor: typeof raw.topperColor === 'string' ? canonicalItemColor(raw.topperColor) : 'auto',
    topperScale: snapStep(raw.topperScale, BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT),
    glasses: isAllowedSlotToken(raw.glasses, GLASSES_SET) ? raw.glasses : '',
    glassesColor: typeof raw.glassesColor === 'string' ? canonicalItemColor(raw.glassesColor) : 'auto',
    glassesScale: snapStep(raw.glassesScale, BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT),
    glassesTint:
      typeof raw.glassesTint === 'string' && GLASSES_TINT_SET.has(raw.glassesTint)
        ? (raw.glassesTint as BotlingGlassesTint)
        : 'auto',
    neck: isAllowedSlotToken(raw.neck, NECK_SET) ? raw.neck : '',
    neckColor: typeof raw.neckColor === 'string' ? canonicalItemColor(raw.neckColor) : 'auto',
    neckScale: snapStep(raw.neckScale, BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT),
    flair: normalizeFlairToken(raw.flair),
    flairColor: typeof raw.flairColor === 'string' ? canonicalItemColor(raw.flairColor) : 'auto',
    flairScale: snapStep(raw.flairScale, BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT)
  }
}

export function isBotlingDna(value: string | null | undefined): boolean {
  if (!value || typeof value !== 'string') return false
  const stripped = value.trim().replace(/^(?:v1:|botling:)/, '')
  const segs = stripped.split(':')
  return segs.length >= 2 && VARIANT_SET.has(segs[0]) && FINISH_SET.has(segs[1])
}

export function encodeBotlingDna(cfg: Partial<BotlingConfig>, opts: { versionPrefix?: boolean } = {}): string {
  const full = sanitizeBotlingConfig(cfg)
  const parts: string[] = []

  if (full.eyeSize !== BOTLING_EYE_SIZE_DEFAULT) parts.push(`e=${full.eyeSize}`)
  if (full.eyeShape !== 'pill') parts.push(`es=${full.eyeShape}`)
  if (full.feeling !== 'auto') parts.push(`em=${full.feeling}`)

  if (full.topper) {
    parts.push(`t=${full.topper}`)
    if (full.topperColor !== 'auto') parts.push(`tc=${full.topperColor}`)
    if (full.topperScale !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`ts=${full.topperScale}`)
  }
  if (full.glasses) {
    parts.push(`g=${full.glasses}`)
    if (full.glassesColor !== 'auto') parts.push(`gc=${full.glassesColor}`)
    if (full.glassesScale !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`gs=${full.glassesScale}`)
    if (full.glassesTint !== 'auto') parts.push(`gt=${full.glassesTint}`)
  }
  if (full.neck) {
    parts.push(`n=${full.neck}`)
    if (full.neckColor !== 'auto') parts.push(`nc=${full.neckColor}`)
    if (full.neckScale !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`ns=${full.neckScale}`)
  }
  if (full.flair) {
    parts.push(`f=${full.flair}`)
    if (full.flairColor !== 'auto') parts.push(`fc=${full.flairColor}`)
    if (full.flairScale !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`fs=${full.flairScale}`)
  }

  parts.push(`c=${full.color.slice(1)}`)

  const prefix = opts.versionPrefix !== false ? 'v1:' : ''
  return `${prefix}${full.variant}:${full.finish}:${parts.join(',')}`
}

/** Strict whitelist parser for Botling DNA (`v1:...`, `botling:...`, or bare `variant:finish:...`). */
export function parseBotlingDna(raw: string | null | undefined): BotlingConfig | null {
  if (!raw || typeof raw !== 'string') return null
  const stripped = raw.trim().replace(/^(?:v1:|botling:)/, '')
  const segs = stripped.split(':')
  if (segs.length < 2 || !VARIANT_SET.has(segs[0]) || !FINISH_SET.has(segs[1])) return null

  const out: BotlingConfig = {
    ...DEFAULT_BOTLING_CONFIG,
    variant: segs[0] as BotlingVariant,
    finish: (segs[1] === 'gloss' ? 'gloss' : 'clay') as BotlingFinish
  }

  const rawOpts = segs[2] ?? ''
  if (rawOpts) {
    for (const kv of rawOpts.split(',')) {
      const eq = kv.indexOf('=')
      if (eq <= 0) continue
      const k = kv.slice(0, eq)
      const val = kv.slice(eq + 1)
      if (!val) continue
      switch (k) {
        case 'e': {
          const n = Number(val)
          if (Number.isFinite(n)) out.eyeSize = BOTLING_EYE_SIZE_STEPS[nearestStepIndex(n, BOTLING_EYE_SIZE_STEPS)]
          break
        }
        case 'es':
          if (EYE_SHAPE_SET.has(val)) out.eyeShape = val as BotlingEyeShape
          break
        case 'em':
          if (EMOTION_SET.has(val)) out.feeling = val as BotlingEmotionMode
          break
        case 'c': {
          const hex = normalizeHex(val)
          if (hex) out.color = hex
          break
        }
        case 't':
          if (isAllowedSlotToken(val, TOPPER_SET)) out.topper = val
          break
        case 'tc':
          out.topperColor = canonicalItemColor(val)
          break
        case 'ts': {
          const n = Number(val)
          if (Number.isFinite(n)) out.topperScale = BOTLING_ITEM_SCALE_STEPS[nearestStepIndex(n, BOTLING_ITEM_SCALE_STEPS)]
          break
        }
        case 'g':
          if (isAllowedSlotToken(val, GLASSES_SET)) out.glasses = val
          break
        case 'gc':
          out.glassesColor = canonicalItemColor(val)
          break
        case 'gs': {
          const n = Number(val)
          if (Number.isFinite(n)) out.glassesScale = BOTLING_ITEM_SCALE_STEPS[nearestStepIndex(n, BOTLING_ITEM_SCALE_STEPS)]
          break
        }
        case 'gt':
          if (GLASSES_TINT_SET.has(val)) out.glassesTint = val as BotlingGlassesTint
          break
        case 'n':
          if (isAllowedSlotToken(val, NECK_SET)) out.neck = val
          break
        case 'nc':
          out.neckColor = canonicalItemColor(val)
          break
        case 'ns': {
          const n = Number(val)
          if (Number.isFinite(n)) out.neckScale = BOTLING_ITEM_SCALE_STEPS[nearestStepIndex(n, BOTLING_ITEM_SCALE_STEPS)]
          break
        }
        case 'f': {
          const flair = normalizeFlairToken(val)
          if (flair) out.flair = flair
          break
        }
        case 'fc':
          out.flairColor = canonicalItemColor(val)
          break
        case 'fs': {
          const n = Number(val)
          if (Number.isFinite(n)) out.flairScale = BOTLING_ITEM_SCALE_STEPS[nearestStepIndex(n, BOTLING_ITEM_SCALE_STEPS)]
          break
        }
      }
    }
  }

  return out
}

/** Deterministic Botling generator from any seed (agent name, username, repo slug). */
export function botlingFromSeed(seed: string): BotlingConfig {
  const key = (seed || 'botling').trim().toLowerCase()
  const h1 = hashSeed(key)
  const h2 = hashSeed(`${key}:style`)
  const h3 = hashSeed(`${key}:gear`)

  const variant = BOTLING_VARIANTS[h1 % BOTLING_VARIANTS.length]
  const color = BODY_PRESETS[(h1 >>> 4) % (BODY_PRESETS.length - 1)].hex
  const finish: BotlingFinish = (h2 & 3) === 0 ? 'gloss' : 'clay'
  const eyeShape = BOTLING_EYE_SHAPES[(h2 >>> 2) % BOTLING_EYE_SHAPES.length]
  const topper = (h3 & 7) < 5 ? BOTLING_TOPPERS[(h3 >>> 3) % BOTLING_TOPPERS.length] : ''
  const glasses = (h3 >>> 8) % 3 === 0 ? BOTLING_GLASSES[(h3 >>> 10) % BOTLING_GLASSES.length] : ''
  const neck = (h3 >>> 14) % 3 === 0 ? BOTLING_NECKS[(h3 >>> 16) % BOTLING_NECKS.length] : ''
  const flair = (h3 >>> 20) % 4 === 0 ? BOTLING_FLAIRS[(h3 >>> 22) % BOTLING_FLAIRS.length] : ''

  return {
    ...DEFAULT_BOTLING_CONFIG,
    variant,
    finish,
    color,
    eyeShape,
    topper,
    glasses,
    neck,
    flair
  }
}

export function resolveBotlingInput(input: string | Partial<BotlingConfig>): BotlingConfig {
  if (typeof input === 'string') {
    return parseBotlingDna(input) ?? botlingFromSeed(input)
  }
  return sanitizeBotlingConfig(input)
}
