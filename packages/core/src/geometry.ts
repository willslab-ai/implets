import { BOTLING_EYE_SIZE_DEFAULT, BOTLING_EYE_SIZE_MAX, BOTLING_EYE_SIZE_MIN, type BotlingVariant, type VariantMetrics } from './types.js'

export type FacePoint = [number, number]

export const BOTLING_CX = 22
export const BOTLING_CY = 21

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1)
  return c * c * (3 - 2 * c)
}

export function nearestStepIndex(value: number, steps: readonly number[]): number {
  let best = 0
  for (let i = 1; i < steps.length; i++) if (Math.abs(steps[i] - value) < Math.abs(steps[best] - value)) best = i
  return best
}

export function botlingEyeScale(eyeSize: number = BOTLING_EYE_SIZE_DEFAULT): { w: number; h: number; sep: number } {
  const s = clamp(Number.isFinite(eyeSize) ? eyeSize : BOTLING_EYE_SIZE_DEFAULT, BOTLING_EYE_SIZE_MIN, BOTLING_EYE_SIZE_MAX)
  if (s > 1) return { w: s, h: 1 + (s - 1) * 0.94, sep: 1 + (s - 1) * 0.24 }
  const t = (s - BOTLING_EYE_SIZE_MIN) / (1 - BOTLING_EYE_SIZE_MIN)
  return { w: s, h: 0.75 + 0.25 * t, sep: 0.96 + 0.04 * t }
}

const METRIC_KEYS = 'eyeSep eyeY eyeW eyeH faceRx faceRy crownY crownScale chinY sideRx earY'.split(' ')
const RAW_METRICS: Record<BotlingVariant, number[]> = {
  pebble: [4.9, 19.6, 3.3, 5.5, 12.2, 11.4, 5.4, 1.0, 36.2, 16.8, 20.4],
  orb: [5.0, 19.8, 3.3, 5.6, 12.6, 12.4, 4.8, 1.0, 36.8, 16.8, 20.6],
  squircle: [5.2, 19.8, 3.3, 5.5, 13.0, 12.6, 4.8, 1.1, 36.8, 16.9, 20.5],
  pill: [5.6, 20.6, 3.2, 5.1, 13.6, 9.8, 8.6, 1.12, 33.4, 17.6, 21.0],
  cloud: [4.8, 22.8, 3.1, 4.9, 12.2, 9.2, 10.6, 0.94, 32.6, 16.0, 23.0],
  clover: [4.6, 20.4, 3.2, 5.2, 11.4, 11.2, 5.6, 0.88, 36.4, 16.6, 21.0],
  star: [4.4, 20.6, 3.1, 5.0, 10.8, 10.6, 6.4, 0.84, 34.4, 15.6, 21.0],
  gem: [4.6, 20.6, 3.1, 5.0, 11.2, 11.2, 6.6, 0.86, 36.0, 16.2, 21.0],
  drop: [4.4, 23.6, 3.1, 5.0, 10.8, 10.2, 9.2, 0.8, 37.2, 14.8, 24.8],
  hex: [4.9, 20.2, 3.2, 5.3, 12.0, 11.8, 5.6, 0.96, 36.4, 16.0, 20.8],
  dome: [4.8, 21.4, 3.2, 5.3, 11.8, 11.4, 6.2, 0.96, 35.8, 15.6, 22.0],
  wedge: [4.4, 23.4, 3.0, 4.8, 10.4, 9.6, 9.0, 0.82, 35.0, 15.2, 24.4]
}

export const VARIANT_METRICS = Object.fromEntries(
  Object.entries(RAW_METRICS).map(([variant, row]) => [variant, Object.fromEntries(row.map((n, i) => [METRIC_KEYS[i], n]))])
) as Record<BotlingVariant, VariantMetrics>

export function variantMetrics(variant: BotlingVariant): VariantMetrics {
  return VARIANT_METRICS[variant]
}

type Cubic = [FacePoint, FacePoint, FacePoint, FacePoint]

function cubicPoint([p0, p1, p2, p3]: Cubic, t: number): FacePoint {
  const u = 1 - t
  const at = (k: 0 | 1) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]
  return [at(0), at(1)]
}

/** Sample `f(i / n)` for `i` in `[from, to]` (defaults to the half-open run `0 … n - 1`). */
function span(n: number, f: (t: number) => FacePoint, from = 0, to = n - 1): FacePoint[] {
  return Array.from({ length: to - from + 1 }, (_, i) => f((from + i) / n))
}
const bezier = (segs: Cubic[], per: number) => segs.flatMap(seg => span(per, t => cubicPoint(seg, t)))
const superellipse = (r: number, n: number, squash = 1) => (_a: number, c: number, s: number) =>
  r / ((Math.abs(c) ** n + Math.abs(s / squash) ** n) ** (1 / n) || 1)

/** Polar outlines: radius (or `[rx, ry, cy]`) for angle `a`, with `c`/`s` its cosine/sine. */
const RADIAL: Partial<Record<BotlingVariant, (a: number, c: number, s: number) => number | [number, number, number?]>> = {
  orb: () => 16.9,
  pebble: a => [17.1 * (1 + 0.065 * Math.sin(2 * a + 0.45) + 0.042 * Math.cos(3 * a - 0.35)), 16.1 * (1 - 0.03 * Math.cos(2 * a) + 0.025 * Math.sin(a))],
  squircle: superellipse(16.8, 4.4),
  pill: superellipse(17.8, 7.5, 0.72),
  clover: a => 14.8 + 2.75 * Math.cos(4 * a),
  star: a => 14.3 + 3.35 * Math.cos(5 * a),
  gem: superellipse(16.6, 1.68),
  hex: a => {
    const seg = Math.PI / 3
    return 16.2 * (0.35 + 0.65 * (Math.cos(seg / 2) / Math.cos(a - seg * Math.round(a / seg))))
  },
  wedge: a => {
    const sector = (((a + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / 3)) % 1
    const r = 0.28 * 15.5 + 0.72 * (13.8 / Math.max(0.47, Math.cos((sector - 0.5) * 1.82)))
    return [r, r, 23.0]
  }
}

const ringCache = new Map<string, FacePoint[]>()

export function sampleBotlingRing(variant: BotlingVariant, steps = 60): FacePoint[] {
  const cacheKey = `${variant}:${steps}`
  let pts = ringCache.get(cacheKey)
  if (pts) return pts

  if (variant === 'cloud') {
    pts = bezier([
      [[11.5, 32.5], [4.8, 32.5], [3.6, 23.2], [9.2, 19.6]],
      [[9.2, 19.6], [8.8, 11.4], [19.4, 7.6], [25.6, 12.6]],
      [[25.6, 12.6], [33.2, 10.8], [39.6, 17.6], [37.4, 24.8]],
      [[37.4, 24.8], [39.0, 29.8], [35.6, 32.5], [31.5, 32.5]],
      [[31.5, 32.5], [25.5, 32.9], [17.5, 32.9], [11.5, 32.5]]
    ], Math.max(8, Math.round(steps / 5)))
  } else if (variant === 'drop') {
    const third = Math.max(10, Math.floor(steps / 3))
    pts = [
      ...span(third, t => cubicPoint([[22, 4.2], [22, 4.2], [7.2, 19.5], [7.2, 26.5]], t)),
      ...span(third, t => [22 - 14.8 * Math.cos(t * Math.PI), 26.5 + 11.8 * Math.sin(t * Math.PI)], 0, third),
      ...span(third, t => cubicPoint([[36.8, 26.5], [36.8, 19.5], [22, 4.2], [22, 4.2]], t), 1, third)
    ]
  } else if (variant === 'dome') {
    const arch = Math.max(24, Math.floor(steps * 0.65))
    pts = [
      ...span(arch, t => [BOTLING_CX + 15.6 * Math.cos(Math.PI + t * Math.PI), 24.5 + 18.8 * Math.sin(Math.PI + t * Math.PI)]),
      ...bezier([
        [[37.6, 24.5], [37.6, 33.8], [34.4, 36.4], [28.0, 36.4]],
        [[28.0, 36.4], [24.0, 36.6], [20.0, 36.6], [16.0, 36.4]],
        [[16.0, 36.4], [9.6, 36.4], [6.4, 33.8], [6.4, 24.5]]
      ], Math.max(4, Math.floor(Math.max(12, steps - arch) / 3)))
    ]
  } else {
    pts = span(steps, t => {
      const a = t * Math.PI * 2 - Math.PI / 2
      const c = Math.cos(a)
      const s = Math.sin(a)
      const r = RADIAL[variant]?.(a, c, s) ?? 16.8
      const [rx, ry, cy = BOTLING_CY] = typeof r === 'number' ? [r, r] : r
      return [BOTLING_CX + rx * c, cy + ry * s]
    })
  }

  ringCache.set(cacheKey, pts)
  return pts
}

export function projectBotlingRing(pts: FacePoint[], turn: number, tilt: number, roll: number): FacePoint[] {
  const deg = Math.PI / 180
  const cr = Math.cos(roll * deg)
  const sr = Math.sin(roll * deg)
  const sx = 0.86 + 0.14 * Math.abs(Math.cos(turn * deg))
  const sy = 0.9 + 0.1 * Math.abs(Math.cos(tilt * deg))
  const shiftX = Math.sin(turn * deg) * 0.9
  const shiftY = Math.sin(tilt * deg) * 0.7

  return pts.map(([x, y]) => {
    const dx = x - BOTLING_CX
    const dy = y - BOTLING_CY
    return [BOTLING_CX + (dx * cr - dy * sr) * sx + shiftX, BOTLING_CY + (dx * sr + dy * cr) * sy + shiftY]
  })
}

const xy = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`

export function pointsToSvgPath(pts: FacePoint[]): string {
  return pts.length ? `M${pts.map(p => xy(p[0], p[1])).join('L')}Z` : ''
}

export interface ProjectedEye {
  cx: number
  cy: number
  sx: number
  sy: number
  tiltDeg: number
}

const MAX_YAW_RAD = 0.56
const MAX_PITCH_RAD = 0.44
const LIMB_LIMIT = 0.92

export function projectBotlingEye(
  side: -1 | 1, variant: BotlingVariant, aimX: number, aimY: number, eyeSize: number = BOTLING_EYE_SIZE_DEFAULT
): ProjectedEye {
  const m = variantMetrics(variant)
  // Rest position on a unit sphere, then rotate by yaw (aimX) and pitch (aimY).
  const nx = clamp((side * m.eyeSep * botlingEyeScale(eyeSize).sep) / m.faceRx, -0.82, 0.82)
  const ny = clamp((m.eyeY - BOTLING_CY) / m.faceRy, -0.82, 0.82)
  const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny))
  const yaw = clamp(aimX, -1, 1) * MAX_YAW_RAD
  const pitch = clamp(aimY, -1, 1) * MAX_PITCH_RAD
  const x1 = nx * Math.cos(yaw) + nz * Math.sin(yaw)
  const z1 = nz * Math.cos(yaw) - nx * Math.sin(yaw)
  const y2 = ny * Math.cos(pitch) + z1 * Math.sin(pitch)
  const z2 = z1 * Math.cos(pitch) - ny * Math.sin(pitch)

  // Keep the eye on the visible limb, then foreshorten it relative to its rest size.
  const rho = Math.hypot(x1, y2)
  const overLimb = z2 <= 0 || rho > LIMB_LIMIT
  const clampFactor = overLimb ? LIMB_LIMIT / Math.max(rho, 1e-4) : 1
  const px = x1 * clampFactor
  const py = y2 * clampFactor
  const pz = overLimb ? Math.sqrt(1 - LIMB_LIMIT * LIMB_LIMIT) : z2
  return {
    cx: BOTLING_CX + px * m.faceRx,
    cy: BOTLING_CY + py * m.faceRy,
    sx: clamp(Math.sqrt(Math.max(0.12, 1 - px * px)) / Math.sqrt(Math.max(0.15, 1 - nx * nx)), 0.48, 1),
    sy: clamp(Math.sqrt(Math.max(0.18, 1 - py * py)) / Math.sqrt(Math.max(0.2, 1 - ny * ny)), 0.62, 1),
    tiltDeg: clamp((pz - 1) * px * py * 18, -7, 7)
  }
}

export function scaleAround(cx: number, cy: number, scale: number): string {
  return Math.abs(scale - 1) < 0.005 ? '' : `translate(${xy(cx, cy)}) scale(${scale.toFixed(2)}) translate(${xy(-cx, -cy)})`
}

export function starEyePath(cx: number, cy: number, rx: number, ry: number): string {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 - Math.PI / 2
    const r = i % 2 === 0 ? 1 : 0.38
    return xy(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r)
  })
  return `M${pts.join('L')}Z`
}

export function happyArcPath(cx: number, cy: number, w: number, h: number, flip = 1): string {
  const hw = w * 0.56
  const lift = h * (flip > 0 ? 0.44 : -0.36)
  return `M${xy(cx - hw, cy + lift * 0.35)} Q${xy(cx, cy - lift * 1.15)} ${xy(cx + hw, cy + lift * 0.35)}`
}
