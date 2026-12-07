import { hashSeed } from './gaze.js'
import { clamp, nearestStepIndex } from './geometry.js'
import { BODY_PRESETS, ITEM_PRESETS, canonicalItemColor, normalizeHex } from './palette.js'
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
  if (val === 'stubble') return 'beard'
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

  const ic = (v: unknown) => (typeof v === 'string' ? canonicalItemColor(v) : 'auto')
  const sc = (v: unknown) => snapStep(v, BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT)

  return {
    variant,
    finish,
    color,
    eyeSize,
    eyeShape,
    feeling,
    topper: isAllowedSlotToken(raw.topper, TOPPER_SET) ? raw.topper : '',
    topperWisdom: raw.topperWisdom === true,
    topperColor: ic(raw.topperColor),
    topperScale: sc(raw.topperScale),
    glasses: isAllowedSlotToken(raw.glasses, GLASSES_SET) ? raw.glasses : '',
    glassesColor: ic(raw.glassesColor),
    glassesScale: sc(raw.glassesScale),
    glassesTint:
      typeof raw.glassesTint === 'string' && GLASSES_TINT_SET.has(raw.glassesTint)
        ? (raw.glassesTint as BotlingGlassesTint)
        : 'auto',
    neck: isAllowedSlotToken(raw.neck, NECK_SET) ? raw.neck : '',
    neckColor: ic(raw.neckColor),
    neckScale: sc(raw.neckScale),
    flair: normalizeFlairToken(raw.flair),
    flairWisdom: raw.flairWisdom === true,
    flairColor: ic(raw.flairColor),
    flairScale: sc(raw.flairScale)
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

  if (full.topperWisdom) parts.push('hw=1')
  if (full.flairWisdom) parts.push('fw=1')
  const slots = [['topper', 't'], ['glasses', 'g'], ['neck', 'n'], ['flair', 'f']] as const
  for (const [slot, key] of slots) {
    if (!full[slot]) continue
    parts.push(`${key}=${full[slot]}`)
    const color = full[`${slot}Color`]
    const scale = full[`${slot}Scale`]
    if (color !== 'auto') parts.push(`${key}c=${color}`)
    if (scale !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`${key}s=${scale}`)
    if (slot === 'glasses' && full.glassesTint !== 'auto') parts.push(`gt=${full.glassesTint}`)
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
    const slotMap = {
      t: ['topper', TOPPER_SET],
      g: ['glasses', GLASSES_SET],
      n: ['neck', NECK_SET],
      f: ['flair', FLAIR_SET]
    } as const
    for (const kv of rawOpts.split(',')) {
      const eq = kv.indexOf('=')
      if (eq <= 0) continue
      const k = kv.slice(0, eq)
      const val = kv.slice(eq + 1)
      if (!val) continue
      if (k in slotMap) {
        const [slot, set] = slotMap[k as keyof typeof slotMap]
        const tok = slot === 'flair' ? normalizeFlairToken(val) : isAllowedSlotToken(val, set) ? val : ''
        if (tok) out[slot] = tok
      } else if (k.length === 2 && k[0] in slotMap && (k[1] === 'c' || k[1] === 's')) {
        const [slot] = slotMap[k[0] as keyof typeof slotMap]
        if (k[1] === 'c') out[`${slot}Color`] = canonicalItemColor(val)
        else out[`${slot}Scale`] = snapStep(val, BOTLING_ITEM_SCALE_STEPS, out[`${slot}Scale`])
      } else if (k === 'e') out.eyeSize = snapStep(val, BOTLING_EYE_SIZE_STEPS, out.eyeSize)
      else if (k === 'es' && EYE_SHAPE_SET.has(val)) out.eyeShape = val as BotlingEyeShape
      else if (k === 'em' && EMOTION_SET.has(val)) out.feeling = val as BotlingEmotionMode
      else if (k === 'c') {
        const hex = normalizeHex(val)
        if (hex) out.color = hex
      } else if (k === 'hw') out.topperWisdom = val === '1'
      else if (k === 'fw') out.flairWisdom = val === '1'
      else if (k === 'gt' && GLASSES_TINT_SET.has(val)) out.glassesTint = val as BotlingGlassesTint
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

const RANDOM_FEELINGS: readonly BotlingEmotionMode[] = ['auto', 'none', 'wink', 'curious', 'sleepy']

/** Generate a curated random Botling configuration using the given RNG. */
export function randomBotlingConfig(rng: () => number = Math.random): BotlingConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[clamp(Math.floor(rng() * arr.length), 0, arr.length - 1)]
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
  if (typeof input === 'string') {
    return parseBotlingDna(input) ?? botlingFromSeed(input)
  }
  return sanitizeBotlingConfig(input)
}
