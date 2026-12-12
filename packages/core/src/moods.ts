import {
  impletEyeScale, clamp, happyArcPath, pointsToSvgPath, projectImpletEye, projectImpletRing, sampleImpletRing,
  starEyePath, variantMetrics
} from './geometry.js'
import {
  IMPLET_EYE_SHAPE_ASPECT, IMPLET_MOODS, type ImpletEyeShape, type ImpletVariant, type VariantMetrics
} from './types.js'

const f2 = (n: number) => n.toFixed(2)
const xy = (x: number, y: number) => `${f2(x)} ${f2(y)}`

// 18-float morph vector: [0:roll, 1:dropY, 2:arcL, 3:arcR, 4:slp, 5:blush, 6..11:L, 12..17:R]
// Per-eye (6): [0:td, 1:tt, 2:br, 3:bc, 4:sc, 5:dy]
const N = [0, 0, 0, 0, 1, 0]
const SMILE = [0, 0, 0.25, 0.2]
type Row = [number, number, number, number, number, number[]?, number[]?]

// Parallel to IMPLET_MOODS; flags: 1=arcL, 2=arcR, 4=slp, 8=blush, 16=directedGaze, 32=workScan
const ROWS: (Row | 0)[] = [
  0,
  [0, 0, 0, -0.3, 3], // happy
  [0, 0, 0, 0, 0, SMILE], // cozy
  [0, 0, -4, 0, 2, SMILE, N], // wink
  [0.15, 0, 7, 0, 16, [0.2, -0.05, 0.15, 0.05], [0, 0, 0, 0, 1.1]], // curious
  [0.45, -0.45, -5, 0, 16, [0, 0, 0.1, 0.1]], // think
  [0.15, 0.25, 0, 0.15, 48, [0.1, 0, 0.3]], // work
  [0, 0.15, 0, 0.85, 16, [0.55, 0, 0.15, 0.15]], // sleepy
  [0, 0.2, 4, 1, 20], // asleep
  [0, 0, 0, -0.45, 0, [0, 0, 0, 0, 1.15]], // alert
  [0, 0.15, 0, 0.45, 16, [0.25, -0.2, 0.05, 0.15]], // worried
  [-0.35, 0, 2, 0, 16, [0, 0, 0.05, 0, 1.1, -0.6], [0.45, 0, 0.2, 0, 1.05]], // skeptical
  [0.35, 0, -4, 0, 16, [0.2, 0.15, 0.25, 0.2]], // mischievous
  [0, 0, 0, 0.15, 0, [0.45]], // deadpan
  [-0.25, 0.15, 4.5, 0.2, 24, [0.1, -0.1, 0.25, 0.2]] // bashful
]

const rowOf = (mood: string): Row | 0 => ROWS[(IMPLET_MOODS as readonly string[]).indexOf(mood)] || 0

export function moodGaze(mood: string, t: number, phase: number): { x: number; y: number } | null {
  const r = rowOf(mood)
  if (!r || !(r[4] & 16)) return null
  const w = r[4] & 32
  return r[4] & 4
    ? { x: r[0], y: r[1] }
    : { x: r[0] + Math.sin(t * (w ? 2 : 1) + phase) * (w ? 0.25 : 0.15), y: r[1] + Math.sin(t * 0.8 + phase) * 0.05 }
}

export function moodTarget(mood: string, strength = 1): [number, number, number[]] {
  const s = clamp(strength, 0, 1), r = rowOf(mood), v = [0, 0, 0, 0, 0, 0, ...N, ...N]
  if (!r || s <= 0) return [0, 0, v]
  const fl = r[4], l = r[5] || N, ri = r[6] || l
  v[0] = r[2] * s; v[1] = r[3] * s
  for (let i = 0; i < 6; i++) {
    if (i < 4) v[2 + i] = fl & (1 << i) ? s : 0
    v[6 + i] = N[i] + ((l[i] ?? N[i]) - N[i]) * s
    v[12 + i] = N[i] + ((ri[i] ?? N[i]) - N[i]) * s
  }
  return [r[0] * s, r[1] * s, v]
}

export type EyeFrame = [
  'l' | 'r', number, number, number, number, number, number, string,
  number, number, number, number, number, number, number, number, string, number, string, number
]

/** Compute body silhouette + both eyes' complete eyelid/arc/star/glint geometry (shared by SSR & 60fps runtime). */
export function computePoseFrame(
  v: ImpletVariant, es: number, esh: ImpletEyeShape,
  ax: number, ay: number, roll: number, buf: number[], blink: number, expressive: boolean, framed = false
): [VariantMetrics, number, string, boolean, boolean, [EyeFrame, EyeFrame]] {
  const m = variantMetrics(v)
  const esc = impletEyeScale(es)
  const ea = IMPLET_EYE_SHAPE_ASPECT[esh] ?? IMPLET_EYE_SHAPE_ASPECT.pill
  const ring = sampleImpletRing(v)
  const turn = clamp(ax * 14, -14, 14)
  const tilt = clamp(ay * 11, -11, 11)
  const bodyD = pointsToSvgPath(turn || tilt || roll ? projectImpletRing(ring, turn, tilt, roll) : ring)

  const mSlp = buf[4]
  const forceHappy = expressive && esh === 'happy' && mSlp < 0.5
  const arcL = forceHappy ? 1 : buf[2]
  const arcR = forceHappy ? 1 : buf[3]
  const useStars = expressive && esh === 'star' && arcL < 0.5 && mSlp < 0.5
  const hideEyes = useStars || (arcL > 0.65 && arcR > 0.65) || mSlp > 0.65
  const baseW = m.eyeW * esc.w * ea.w
  const baseH = m.eyeH * esc.h * ea.h
  const lidMix = blink > 0.65 ? 1 : clamp((blink - 0.3) / 0.35, 0, 1)
  const isAnime = esh === 'anime'

  const eyes: [EyeFrame, EyeFrame] = ([-1, 1] as const).map((sideSign, idx) => {
    const side: 'l' | 'r' = idx ? 'r' : 'l'
    const o = idx ? 12 : 6
    const arcVal = idx ? arcR : arcL
    const pos = projectImpletEye(sideSign, v, framed ? ax * .09 : ax, framed ? ay * .08 : ay, es)
    const td = buf[o] * lidMix, tt = buf[o + 1] * lidMix, br = buf[o + 2] * lidMix, bc = buf[o + 3] * lidMix
    const sc = buf[o + 4], ey = pos.cy + buf[o + 5]
    const ew = baseW * pos.sx * sc * (1 + buf[o + 3] * 0.65)
    const eh = Math.max(0.75, baseH * pos.sy * sc * (1 - buf[o + 3] * 0.32) * blink)
    const x0 = pos.cx - ew / 2, x1 = pos.cx + ew / 2, y0 = ey - eh / 2, y1 = ey + eh / 2
    const t0 = td || tt ? y0 + td * eh : y0 - 2
    const tD = sideSign * tt * eh
    const b0 = br || bc ? y1 - br * eh : y1 + 2
    const d = `M${xy(x0 - 0.5, t0 + tD)}Q${xy(pos.cx, t0 - (td && bc > 0.05 ? 0.08 * eh : 0))} ${xy(x1 + 0.5, t0 - tD)}V${f2(b0)}Q${xy(pos.cx, b0 - bc * eh * 1.65)} ${xy(x0 - 0.5, b0)}Z`
    const vT = y0 + td * eh, vB = y1 - (br + bc * 0.82) * eh
    const gR = Math.max(0.55, Math.min(ew * (isAnime ? 0.24 : 0.18), Math.max(1.2, vB - vT) * 0.22))
    const mG = vT + gR + 0.48
    const arcMix = Math.max(arcVal, mSlp)
    const rectOp = useStars ? 0 : clamp(1 - arcMix * 1.6, 0, 1)
    const shine = rectOp > 0.25 && blink > 0.45 ? (td > 0.48 ? 0.7 : 1) * rectOp : 0
    const isSlp = mSlp > arcVal
    return [
      side, pos.cx, x0, y0, ew, eh, Math.min(ew, eh) * ea.rxRatio, d,
      pos.cx - ew * 0.18, clamp(ey - eh * 0.24, mG, Math.max(mG, vB - gR - 0.45)), gR,
      pos.cx + ew * 0.22, ey + eh * 0.2, rectOp, shine, isAnime ? 0.82 * shine : 0,
      happyArcPath(pos.cx, ey + (isSlp ? 0.5 : 0), baseW * pos.sx, baseH * pos.sy, isSlp ? -1 : 1),
      clamp((arcMix - 0.25) * 1.4, 0, 1),
      useStars ? starEyePath(pos.cx, ey, ew * 0.66, Math.max(1.2, eh * 0.62)) : '',
      arcVal > 0.5 ? 0 : 1
    ]
  }) as [EyeFrame, EyeFrame]

  return [m, baseW, bodyD, hideEyes, useStars, eyes]
}

export function zzzFrame(u: number, m: VariantMetrics): [string, number] {
  const c = ((u % 1) + 1) % 1
  return [
    `translate(${xy(20.5 + m.sideRx * 0.5 + c * 7.5 + Math.sin(c * 6.3), m.crownY + 6.5 - c * 13)}) scale(${f2(0.4 + c * 0.8)})`,
    clamp(Math.min(c * 6, (1 - c) * 2.5), 0, 1)
  ]
}
