import { hashSeed } from './gaze.js'
import { clamp, nearestStepIndex } from './geometry.js'
import { BODY_PRESETS, canonicalItemColor, normalizeHex } from './palette.js'
import { getPack, getPackItemsForSlot, isPackToken } from './packs.js'
import {
  IMPLET_EYE_SHAPES, IMPLET_EYE_SIZE_DEFAULT, IMPLET_EYE_SIZE_STEPS, IMPLET_FINISHES,
  IMPLET_CATALOG, IMPLET_GLASSES_TINTS, IMPLET_ITEM_SCALE_DEFAULT, IMPLET_ITEM_SCALE_STEPS,
  IMPLET_VARIANTS, DEFAULT_IMPLET_CONFIG, type ImpletConfig, type ImpletSlot
} from './types.js'

const oneOf = <T extends string>(list: readonly T[], val: unknown, fallback: T): T =>
  typeof val === 'string' && (list as readonly string[]).includes(val) ? (val as T) : fallback

const SLOTS: Record<string, readonly [ImpletSlot, readonly string[]]> = IMPLET_CATALOG
const SLOT_ENTRIES = Object.entries(SLOTS)
function slotToken(key: string, val: unknown): string {
  return typeof val === 'string' && (SLOTS[key][1].includes(val) || isPackToken(val)) ? val : ''
}

function snapStep(val: unknown, steps: readonly number[], fallback: number): number {
  const n = typeof val === 'number' || typeof val === 'string' ? Number(val) : NaN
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
    if (slot === 'hair' || slot === 'flair') out[`${slot}Wisdom`] = raw[`${slot}Wisdom`] === true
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
  if (full.hair && full.hairWisdom) parts.push('hw=1')
  if (full.flair && full.flairWisdom) parts.push('fw=1')
  for (const [key, [slot]] of SLOT_ENTRIES) {
    if (!full[slot]) continue
    parts.push(`${key}=${full[slot]}`)
    if (full[`${slot}Color`] !== 'auto') parts.push(`${key}c=${full[`${slot}Color`]}`)
    if (full[`${slot}Scale`] !== IMPLET_ITEM_SCALE_DEFAULT) parts.push(`${key}s=${full[`${slot}Scale`]}`)
    if (slot === 'glasses' && full.glassesTint !== 'auto') parts.push(`gt=${full.glassesTint}`)
  }
  parts.push(`c=${full.color.slice(1)}`)
  return `${opts.versionPrefix !== false ? 'v2:' : ''}${full.variant}:${full.finish}:${parts.join(',')}`
}

/** Strict whitelist parser for Implet DNA (`v2:...` or bare `variant:finish:...`). */
export function parseImpletDna(raw: string | null | undefined): ImpletConfig | null {
  if (!raw || typeof raw !== 'string') return null
  const segs = raw.trim().replace(/^v2:/, '').split(':')
  if (segs.length < 2 || !(IMPLET_VARIANTS as readonly string[]).includes(segs[0]) || !(IMPLET_FINISHES as readonly string[]).includes(segs[1])) return null

  const out = { ...DEFAULT_IMPLET_CONFIG, variant: segs[0], finish: segs[1] } as ImpletConfig
  for (const kv of (segs[2] ?? '').split(',')) {
    const eq = kv.indexOf('=')
    const k = kv.slice(0, eq)
    const val = kv.slice(eq + 1)
    if (eq <= 0 || !val) continue
    const [, key, field] = /^([htrgfdnjiabx])([cs]?)$/.exec(k) ?? []
    if (key) {
      const slot = SLOTS[key][0]
      if (field === 'c') out[`${slot}Color`] = canonicalItemColor(val)
      else if (field === 's') out[`${slot}Scale`] = snapStep(val, IMPLET_ITEM_SCALE_STEPS, out[`${slot}Scale`])
      else out[slot] = slotToken(key, val) || out[slot]
    } else if (k === 'e') out.eyeSize = snapStep(val, IMPLET_EYE_SIZE_STEPS, out.eyeSize)
    else if (k === 'es') out.eyeShape = oneOf(IMPLET_EYE_SHAPES, val, out.eyeShape)
    else if (k === 'c') out.color = normalizeHex(val) ?? out.color
    else if (k === 'hw') out.hairWisdom = val === '1'
    else if (k === 'fw') out.flairWisdom = val === '1'
    else if (k === 'gt') out.glassesTint = oneOf(IMPLET_GLASSES_TINTS, val, out.glassesTint)
  }
  return out
}

/** Deterministic Implet generator from any seed (agent name, username, repo slug). */
export function impletFromSeed(seed: string): ImpletConfig {
  let state = hashSeed((seed || 'implet').trim().toLowerCase())
  // Seed identities use the base catalog only, independent of host extensions.
  return generate(() => ((state = Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32, false)
}

export function randomImpletConfig(rng: () => number = Math.random): ImpletConfig {
  return generate(rng, true)
}

function generate(rng: () => number, includeStudio: boolean): ImpletConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[clamp(Math.floor(rng() * arr.length), 0, arr.length - 1)]
  const cfg: ImpletConfig = {
    ...DEFAULT_IMPLET_CONFIG, variant: pick(IMPLET_VARIANTS), color: pick(BODY_PRESETS).hex,
    finish: rng() < .45 ? 'gloss' : 'clay', eyeShape: pick(IMPLET_EYE_SHAPES),
    eyeSize: pick(IMPLET_EYE_SIZE_STEPS.slice(1, 6))
  }
  const studio = includeStudio && !!getPack('studio')
  // Mix deliberate pairings with open combinations. Auto colors share the body's accent.
  const outfits: Partial<ImpletConfig>[] = [
    { topper: 'beanie', cheeks: 'freckles', neck: 'scarf' },
    { feature: 'halo', pendant: 'star-necklace' },
    { hair: 'quiff', glasses: 'round', neck: 'bowtie' },
    { topper: 'crown', pendant: 'pearls' }
  ]
  if (studio) outfits.push(
    { feature: '@studio/antenna', glasses: 'visor', audio: '@studio/headset' },
    { feature: '@studio/horns', wings: '@studio/bat' },
    { feature: '@studio/bear', cheeks: 'blush' }
  )
  if (rng() < .25) return { ...cfg, ...pick(outfits) }

  const equip = (keys: string) => {
    const [slot, ids] = SLOTS[pick(keys.split(''))]
    const extra = studio ? getPackItemsForSlot(slot).filter(p => p.pack.id === 'studio').map(p => p.token) : []
    const choices = [...ids, ...extra]
    if (choices.length) cfg[slot] = pick(choices)
  }
  equip('hhhttttrrg')
  equip('dndnjaif')
  if (rng() < .55) equip(cfg.glasses ? 'xxh' : 'ggxx')
  if (studio && rng() < .1) equip('b')
  return cfg
}

export function resolveImpletInput(input: string | Partial<ImpletConfig>): ImpletConfig {
  return typeof input === 'string' ? (parseImpletDna(input) ?? impletFromSeed(input)) : sanitizeImpletConfig(input)
}
