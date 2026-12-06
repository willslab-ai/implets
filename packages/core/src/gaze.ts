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

export interface PointerStepResult {
  snapped: boolean
  tx: number
  ty: number
  x: number
  y: number
}

const PURSUIT_SETTLE_MS = 85
const SACCADE_SNAP = 1.55
const NEAR_DEADZONE_RATIO = 0.55

export function hashSeed(name: string): number {
  let h = 2166136261
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function botPhaseOffset(seed: string): number {
  return (hashSeed(seed || 'botling') % 1000) / 100
}

export function stepPointerGaze(input: PointerTargetInput): PointerStepResult {
  const d = Math.hypot(input.dx, input.dy)
  const r = Math.max(8, input.radius)
  const near = smoothstep(d / (r * NEAR_DEADZONE_RATIO))
  const reach = 0.35 + 0.65 * smoothstep(d / Math.max(r * 3.2, 64))
  const amp = clamp(input.gain ?? 1, 0, 1) * near * reach

  const tx = d > 1e-4 ? (input.dx / d) * amp : 0
  const ty = d > 1e-4 ? (input.dy / d) * amp : 0

  const jump = Math.hypot(tx - input.prevX, ty - input.prevY)
  const snapped = jump > SACCADE_SNAP
  const k = snapped ? 1 : 1 - Math.exp(-Math.max(1, input.dtMs) / PURSUIT_SETTLE_MS)

  return {
    x: input.prevX + (tx - input.prevX) * k,
    y: input.prevY + (ty - input.prevY) * k,
    tx,
    ty,
    snapped
  }
}

/** Compute normalized gaze vector from a Botling bounding box toward any target point/rect. */
export function computeLookAtAim(
  from: { cx: number; cy: number; radius: number },
  target: { x: number; y: number }
): GazeAim {
  const dx = target.x - from.cx
  const dy = target.y - from.cy
  const d = Math.hypot(dx, dy)
  const r = Math.max(8, from.radius)
  const near = smoothstep(d / (r * NEAR_DEADZONE_RATIO))
  const reach = 0.35 + 0.65 * smoothstep(d / Math.max(r * 3.2, 64))
  const amp = near * reach
  return d > 1e-4 ? { x: (dx / d) * amp, y: (dy / d) * amp } : { x: 0, y: 0 }
}

export function blinkOpenness(t: number, phaseOffset: number, period = 4.3): number {
  const local = (((t + phaseOffset * 1.7) % period) + period) % period
  const duration = 0.16
  if (local >= duration) return 1
  const u = local / duration
  return 0.08 + 0.92 * (0.5 + 0.5 * Math.cos(u * Math.PI * 2))
}

export function idleAmbientAim(t: number, phaseOffset: number): GazeAim {
  const u = t + phaseOffset * 2.3
  const cycle = Math.sin(u * 0.42) * 0.5 + Math.sin(u * 0.19 + 1.4) * 0.5
  const vertical = Math.sin(u * 0.31 + 0.8) * 0.35
  return {
    x: clamp(cycle * 0.48, -0.55, 0.55),
    y: clamp(vertical * 0.38, -0.35, 0.35)
  }
}

export type IdleMicroKind = 'wink' | 'curious' | 'happy' | 'sleepy'

export function idleMicroEmotion(t: number, phaseOffset: number): { kind: IdleMicroKind; strength: number } | null {
  const cycle = 9.8 + (phaseOffset % 3.5)
  const shifted = t + phaseOffset * 2.1
  const local = ((shifted % cycle) + cycle) % cycle
  if (local >= 1.65) return null
  const seq: readonly IdleMicroKind[] = ['wink', 'curious', 'happy', 'sleepy']
  const kind = seq[Math.abs(Math.floor(shifted / cycle)) % seq.length]
  const env = Math.sin((local / 1.65) * Math.PI)
  return { kind, strength: env * env }
}
