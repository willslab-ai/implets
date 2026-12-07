import {
  BOTLING_EYE_SIZE_DEFAULT,
  BOTLING_EYE_SIZE_MAX,
  BOTLING_EYE_SIZE_MIN,
  type BotlingVariant,
  type VariantMetrics
} from './types.js'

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
  let bestDist = Infinity
  for (let i = 0; i < steps.length; i++) {
    const d = Math.abs(steps[i] - value)
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  }
  return best
}

export function botlingEyeScale(eyeSize: number = BOTLING_EYE_SIZE_DEFAULT): { w: number; h: number; sep: number } {
  const s = clamp(Number.isFinite(eyeSize) ? eyeSize : BOTLING_EYE_SIZE_DEFAULT, BOTLING_EYE_SIZE_MIN, BOTLING_EYE_SIZE_MAX)
  if (s <= 1) {
    const t = (s - BOTLING_EYE_SIZE_MIN) / (1 - BOTLING_EYE_SIZE_MIN)
    return { w: s, h: 0.75 + 0.25 * t, sep: 0.96 + 0.04 * t }
  }
  return { w: s, h: 1 + (s - 1) * 0.94, sep: 1 + (s - 1) * 0.24 }
}

const RAW_METRICS: Record<BotlingVariant, readonly [number, number, number, number, number, number, number, number, number, number, number]> = {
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
  Object.entries(RAW_METRICS).map(([k, [eyeSep, eyeY, eyeW, eyeH, faceRx, faceRy, crownY, crownScale, chinY, sideRx, earY]]) => [
    k,
    { eyeSep, eyeY, eyeW, eyeH, faceRx, faceRy, crownY, crownScale, chinY, sideRx, earY }
  ])
) as Record<BotlingVariant, VariantMetrics>

export function variantMetrics(variant: BotlingVariant): VariantMetrics {
  return VARIANT_METRICS[variant]
}

function cubicPoint(p0: FacePoint, p1: FacePoint, p2: FacePoint, p3: FacePoint, t: number): FacePoint {
  const u = 1 - t
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
  ]
}

const ringCache = new Map<string, FacePoint[]>()

export function sampleBotlingRing(variant: BotlingVariant, steps = 60): FacePoint[] {
  const cacheKey = `${variant}:${steps}`
  const cached = ringCache.get(cacheKey)
  if (cached) return cached

  let pts: FacePoint[]
  if (variant === 'cloud') {
    const segs: Array<[FacePoint, FacePoint, FacePoint, FacePoint]> = [
      [[11.5, 32.5], [4.8, 32.5], [3.6, 23.2], [9.2, 19.6]],
      [[9.2, 19.6], [8.8, 11.4], [19.4, 7.6], [25.6, 12.6]],
      [[25.6, 12.6], [33.2, 10.8], [39.6, 17.6], [37.4, 24.8]],
      [[37.4, 24.8], [39.0, 29.8], [35.6, 32.5], [31.5, 32.5]],
      [[31.5, 32.5], [25.5, 32.9], [17.5, 32.9], [11.5, 32.5]]
    ]
    pts = []
    const perSeg = Math.max(8, Math.round(steps / segs.length))
    for (const [p0, p1, p2, p3] of segs) {
      for (let i = 0; i < perSeg; i++) pts.push(cubicPoint(p0, p1, p2, p3, i / perSeg))
    }
  } else if (variant === 'drop') {
    pts = []
    const third = Math.max(10, Math.floor(steps / 3))
    for (let i = 0; i < third; i++) pts.push(cubicPoint([22, 4.2], [22, 4.2], [7.2, 19.5], [7.2, 26.5], i / third))
    for (let i = 0; i <= third; i++) {
      const th = (i / third) * Math.PI
      pts.push([22 - 14.8 * Math.cos(th), 26.5 + 11.8 * Math.sin(th)])
    }
    for (let i = 1; i <= third; i++) pts.push(cubicPoint([36.8, 26.5], [36.8, 19.5], [22, 4.2], [22, 4.2], i / third))
  } else if (variant === 'dome') {
    pts = []
    const arch = Math.max(24, Math.floor(steps * 0.65))
    const base = Math.max(12, steps - arch)
    for (let i = 0; i < arch; i++) {
      const a = Math.PI + (i / arch) * Math.PI
      pts.push([BOTLING_CX + 15.6 * Math.cos(a), 24.5 + 18.8 * Math.sin(a)])
    }
    const segs: Array<[FacePoint, FacePoint, FacePoint, FacePoint]> = [
      [[37.6, 24.5], [37.6, 33.8], [34.4, 36.4], [28.0, 36.4]],
      [[28.0, 36.4], [24.0, 36.6], [20.0, 36.6], [16.0, 36.4]],
      [[16.0, 36.4], [9.6, 36.4], [6.4, 33.8], [6.4, 24.5]]
    ]
    const per = Math.max(4, Math.floor(base / 3))
    for (const [p0, p1, p2, p3] of segs) {
      for (let i = 0; i < per; i++) pts.push(cubicPoint(p0, p1, p2, p3, i / per))
    }
  } else {
    pts = []
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 - Math.PI / 2
      const c = Math.cos(a)
      const s = Math.sin(a)
      let rx = 16.8
      let ry = 16.8
      let cy = BOTLING_CY
      switch (variant) {
        case 'orb':
          rx = ry = 16.9
          break
        case 'pebble': {
          const wobble = 1 + 0.065 * Math.sin(2 * a + 0.45) + 0.042 * Math.cos(3 * a - 0.35)
          rx = 17.1 * wobble
          ry = 16.1 * (1 - 0.03 * Math.cos(2 * a) + 0.025 * Math.sin(a))
          break
        }
        case 'squircle':
          rx = ry = 16.8 / ((Math.abs(c) ** 4.4 + Math.abs(s) ** 4.4) ** (1 / 4.4) || 1)
          break
        case 'pill':
          rx = ry = 17.8 / ((Math.abs(c) ** 7.5 + Math.abs(s / 0.72) ** 7.5) ** (1 / 7.5) || 1)
          break
        case 'clover':
          rx = ry = 14.8 + 2.75 * Math.cos(4 * a)
          break
        case 'star':
          rx = ry = 14.3 + 3.35 * Math.cos(5 * a)
          break
        case 'gem':
          rx = ry = 16.6 / ((Math.abs(c) ** 1.68 + Math.abs(s) ** 1.68) ** (1 / 1.68) || 1)
          break
        case 'hex': {
          const seg = Math.PI / 3
          const hex = Math.cos(seg / 2) / Math.cos(a - seg * Math.round(a / seg))
          rx = ry = 16.2 * (0.35 + 0.65 * hex)
          break
        }
        case 'wedge': {
          const u = (a + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)
          const sector = (u / ((Math.PI * 2) / 3)) % 1
          const tri = 13.8 / Math.max(0.47, Math.cos((sector - 0.5) * 1.82))
          rx = ry = 0.28 * 15.5 + 0.72 * tri
          cy = 23.0
          break
        }
      }
      pts.push([BOTLING_CX + rx * c, cy + ry * s])
    }
  }

  ringCache.set(cacheKey, pts)
  return pts
}

export function projectBotlingRing(pts: FacePoint[], turn: number, tilt: number, roll: number): FacePoint[] {
  const deg = Math.PI / 180
  const r = roll * deg
  const cr = Math.cos(r)
  const sr = Math.sin(r)
  const sx = 0.86 + 0.14 * Math.abs(Math.cos(turn * deg))
  const sy = 0.9 + 0.1 * Math.abs(Math.cos(tilt * deg))
  const shiftX = Math.sin(turn * deg) * 0.9
  const shiftY = Math.sin(tilt * deg) * 0.7

  return pts.map(([x, y]) => {
    const dx = x - BOTLING_CX
    const dy = y - BOTLING_CY
    const xr = dx * cr - dy * sr
    const yr = dx * sr + dy * cr
    return [BOTLING_CX + xr * sx + shiftX, BOTLING_CY + yr * sy + shiftY]
  })
}

export function pointsToSvgPath(pts: FacePoint[]): string {
  if (!pts.length) return ''
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
  for (let i = 1; i < pts.length; i++) {
    d += `L${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}`
  }
  return `${d}Z`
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
  side: -1 | 1,
  variant: BotlingVariant,
  aimX: number,
  aimY: number,
  eyeSize: number = BOTLING_EYE_SIZE_DEFAULT
): ProjectedEye {
  const m = variantMetrics(variant)
  const sepScale = botlingEyeScale(eyeSize).sep
  const restX = side * m.eyeSep * sepScale
  const restY = m.eyeY - BOTLING_CY

  const nx = clamp(restX / m.faceRx, -0.82, 0.82)
  const ny = clamp(restY / m.faceRy, -0.82, 0.82)
  const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny))

  const yaw = clamp(aimX, -1, 1) * MAX_YAW_RAD
  const pitch = clamp(aimY, -1, 1) * MAX_PITCH_RAD

  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const x1 = nx * cy + nz * sy
  const z1 = nz * cy - nx * sy

  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  const y2 = ny * cp + z1 * sp
  const z2 = z1 * cp - ny * sp

  const rho = Math.hypot(x1, y2)
  const clampFactor = z2 <= 0 || rho > LIMB_LIMIT ? LIMB_LIMIT / Math.max(rho, 1e-4) : 1
  const px = x1 * clampFactor
  const py = y2 * clampFactor
  const pz = z2 <= 0 || rho > LIMB_LIMIT ? Math.sqrt(1 - LIMB_LIMIT * LIMB_LIMIT) : z2

  const restScaleX = Math.sqrt(Math.max(0.15, 1 - nx * nx))
  const nowScaleX = Math.sqrt(Math.max(0.12, 1 - px * px))
  const sx = clamp(nowScaleX / restScaleX, 0.48, 1)

  const restScaleY = Math.sqrt(Math.max(0.2, 1 - ny * ny))
  const nowScaleY = Math.sqrt(Math.max(0.18, 1 - py * py))
  const syScale = clamp(nowScaleY / restScaleY, 0.62, 1)

  const tiltDeg = clamp((pz - 1) * px * py * 18, -7, 7)

  return {
    cx: BOTLING_CX + px * m.faceRx,
    cy: BOTLING_CY + py * m.faceRy,
    sx,
    sy: syScale,
    tiltDeg
  }
}

export function scaleAround(cx: number, cy: number, scale: number): string {
  return Math.abs(scale - 1) < 0.005
    ? ''
    : `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${scale.toFixed(2)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`
}

export function starEyePath(cx: number, cy: number, rx: number, ry: number): string {
  const ir = 0.38
  const pts: string[] = []
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2
    const r = i % 2 === 0 ? 1 : ir
    pts.push(`${(cx + Math.cos(a) * rx * r).toFixed(2)} ${(cy + Math.sin(a) * ry * r).toFixed(2)}`)
  }
  return `M${pts[0]}L${pts.slice(1).join('L')}Z`
}

export function happyArcPath(cx: number, cy: number, w: number, h: number): string {
  const hw = w * 0.56
  const lift = h * 0.44
  return `M${(cx - hw).toFixed(2)} ${(cy + lift * 0.35).toFixed(2)} Q${cx.toFixed(2)} ${(cy - lift * 1.15).toFixed(2)} ${(cx + hw).toFixed(2)} ${(cy + lift * 0.35).toFixed(2)}`
}
