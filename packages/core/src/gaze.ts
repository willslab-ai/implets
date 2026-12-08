import { clamp, smoothstep } from './geometry.js'

export interface GazeAim {
  x: number
  y: number
}

export interface PointerTargetInput {
  dx: number
  dy: number
  radius: number
  prevX: number
  prevY: number
  dtMs: number
  gain?: number
}

export interface PointerStepResult extends GazeAim {
  snapped: boolean
  tx: number
  ty: number
}

const PURSUIT_SETTLE_MS = 85
const SACCADE_SNAP = 1.55
const NEAR_DEADZONE_RATIO = 0.55

/** 32-bit FNV-1a hash. */
export function hashSeed(name: string): number {
  let h = 2166136261
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619)
  return h >>> 0
}

export function botPhaseOffset(seed: string): number {
  return (hashSeed(seed || 'botling') % 1000) / 100
}

function aimVector(dx: number, dy: number, radius: number, gain = 1): GazeAim {
  const d = Math.hypot(dx, dy)
  if (d <= 1e-4) return { x: 0, y: 0 }
  const r = Math.max(8, radius)
  const amp = clamp(gain, 0, 1) * smoothstep(d / (r * NEAR_DEADZONE_RATIO)) * (0.35 + 0.65 * smoothstep(d / Math.max(r * 3.2, 64)))
  return { x: (dx / d) * amp, y: (dy / d) * amp }
}

export function stepPointerGaze(input: PointerTargetInput): PointerStepResult {
  const { x: tx, y: ty } = aimVector(input.dx, input.dy, input.radius, input.gain)
  const snapped = Math.hypot(tx - input.prevX, ty - input.prevY) > SACCADE_SNAP
  const k = snapped ? 1 : 1 - Math.exp(-Math.max(1, input.dtMs) / PURSUIT_SETTLE_MS)
  return { x: input.prevX + (tx - input.prevX) * k, y: input.prevY + (ty - input.prevY) * k, tx, ty, snapped }
}

/** Compute normalized gaze vector from a Botling bounding box toward any target point/rect. */
export function computeLookAtAim(from: { cx: number; cy: number; radius: number }, target: GazeAim): GazeAim {
  return aimVector(target.x - from.cx, target.y - from.cy, from.radius)
}

/** `t` wrapped into `[0, period)`. */
const wrap = (t: number, period: number) => ((t % period) + period) % period

export function blinkOpenness(t: number, phaseOffset: number, period = 4.3): number {
  const u = wrap(t + phaseOffset * 1.7, period) / 0.16
  return u >= 1 ? 1 : 0.08 + 0.92 * (0.5 + 0.5 * Math.cos(u * Math.PI * 2))
}

export function idleAmbientAim(t: number, phaseOffset: number): GazeAim {
  const u = t + phaseOffset * 2.3
  const cycle = Math.sin(u * 0.42) * 0.5 + Math.sin(u * 0.19 + 1.4) * 0.5
  const vertical = Math.sin(u * 0.31 + 0.8) * 0.35
  return { x: clamp(cycle * 0.48, -0.55, 0.55), y: clamp(vertical * 0.38, -0.35, 0.35) }
}

export type IdleMicroKind = 'wink' | 'curious' | 'cozy' | 'happy' | 'sleepy'
const MICRO_SEQUENCE: readonly IdleMicroKind[] = ['wink', 'curious', 'cozy', 'happy', 'sleepy']

export function idleMicroEmotion(t: number, phaseOffset: number): { kind: IdleMicroKind; strength: number } | null {
  const cycle = 9.8 + (phaseOffset % 3.5)
  const shifted = t + phaseOffset * 2.1
  const local = wrap(shifted, cycle)
  if (local >= 1.65) return null
  const env = Math.sin((local / 1.65) * Math.PI)
  return { kind: MICRO_SEQUENCE[Math.abs(Math.floor(shifted / cycle)) % MICRO_SEQUENCE.length], strength: env * env }
}
