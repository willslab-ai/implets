import { botlingEyeScale, scaleAround, variantMetrics } from './geometry.js'
import { resolvePackItem } from './packs.js'
import type {
  BotlingAccessoryAnchors,
  BotlingAccessoryPalette,
  BotlingConfig,
  BotlingPalette
} from './types.js'

export interface RenderedAccessoryParts {
  back: string
  flair: string
  glasses: string
  topper: string
  neck: string
}

function wrapScale(inner: string, transform: string): string {
  return inner && transform ? `<g transform="${transform}">${inner}</g>` : inner
}

export function renderAccessoryParts(
  cfg: BotlingConfig,
  uid: string,
  p: BotlingPalette,
  acc: BotlingAccessoryPalette
): RenderedAccessoryParts {
  const m = variantMetrics(cfg.variant)
  const s = m.crownScale
  const cy = m.crownY
  const side = m.sideRx
  const chin = m.chinY
  const es = botlingEyeScale(cfg.eyeSize)
  const sep = m.eyeSep * es.sep
  const eyeY = m.eyeY
  const lensR = Math.min(sep * 0.92, Math.max(3.6, Math.min(6.4, m.eyeH * es.h * 0.58)))
  const lx = 22 - sep
  const rx = 22 + sep
  const cheekY = Math.min(chin - 2.4, eyeY + m.eyeH * es.h * 0.56 + 1.8)

  const anchors: BotlingAccessoryAnchors = { metrics: m, eyeSep: sep, eyeY, lensR, cheekY, uid }

  const ts = cfg.topperScale || 1
  const gs = cfg.glassesScale || 1
  const ns = cfg.neckScale || 1
  const fs = cfg.flairScale || 1

  const topXf = scaleAround(22, cy + 2, ts)
  const glXf = scaleAround(22, eyeY, gs)
  const nkXf = scaleAround(22, cfg.neck === 'headphones' ? m.earY : chin, ns)
  const flAnchorY = cfg.flair === 'beard' || cfg.flair === 'goatee' || cfg.flair === 'long-beard' ? chin - 1.5 : cheekY + 1
  const flXf = scaleAround(22, flAnchorY, fs)
  const spXf = scaleAround(22 + side + 1.2, cy + 5.3, fs)

  const hF = `url(#hr-${uid})`
  const hatF = `url(#ht-${uid})`
  const glF = `url(#gl-${uid})`
  const nkF = `url(#nk-${uid})`
  const flF = `url(#fl-${uid})`
  const gF = `url(#gd-${uid})`
  const lF = `url(#lt-${uid})`
  const lnF = `url(#ln-${uid})`
  const prF = `url(#pr-${uid})`
  const px = (dx: number) => (22 + dx * s).toFixed(2)
  const py = (dy: number) => (cy + dy).toFixed(2)

  let backHp = ''
  let backTop = ''
  let backFlair = ''
  let backGl = ''

  if (cfg.neck === 'headphones') {
    const band = acc.hasCustomNeckColor ? acc.neckShadow : '#242936'
    const bandHi = acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8'
    backHp = `<path d="M${(22 - side - 1.2).toFixed(1)} ${(m.earY - 1).toFixed(1)} C${(22 - side - 2).toFixed(1)} ${(cy - 7.4).toFixed(1)} ${(22 + side + 2).toFixed(1)} ${(cy - 7.4).toFixed(1)} ${(22 + side + 1.2).toFixed(1)} ${(m.earY - 1).toFixed(1)}" fill="none" stroke="${band}" stroke-linecap="round" stroke-width="3.5"/><path d="M${(22 - side * 0.55).toFixed(1)} ${(cy - 4.1).toFixed(1)} Q22 ${(cy - 6.8).toFixed(1)} ${(22 + side * 0.55).toFixed(1)} ${(cy - 4.1).toFixed(1)}" fill="none" opacity="0.7" stroke="${bandHi}" stroke-linecap="round" stroke-width="1.15"/>`
  }

  if (cfg.topper === 'bob') {
    backTop += `<path d="M22 ${(cy - 4.2).toFixed(1)} C${(22 - side * 0.86).toFixed(1)} ${(cy - 4.2).toFixed(1)} ${(22 - side - 2.6).toFixed(1)} ${(cy + 4.4).toFixed(1)} ${(22 - side - 2.5).toFixed(1)} ${(m.earY + 3).toFixed(1)} C${(22 - side - 2.3).toFixed(1)} ${(chin - 3.2).toFixed(1)} ${(22 - side + 0.8).toFixed(1)} ${(chin + 0.4).toFixed(1)} ${(22 - side + 4.4).toFixed(1)} ${(chin - 0.8).toFixed(1)} L${(22 + side - 4.4).toFixed(1)} ${(chin - 0.8).toFixed(1)} C${(22 + side - 0.8).toFixed(1)} ${(chin + 0.4).toFixed(1)} ${(22 + side + 2.3).toFixed(1)} ${(chin - 3.2).toFixed(1)} ${(22 + side + 2.5).toFixed(1)} ${(m.earY + 3).toFixed(1)} C${(22 + side + 2.6).toFixed(1)} ${(cy + 4.4).toFixed(1)} ${(22 + side * 0.86).toFixed(1)} ${(cy - 4.2).toFixed(1)} 22 ${(cy - 4.2).toFixed(1)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width="0.6"/>`
  }
  if (cfg.topper === 'pigtails') {
    backTop += `<path d="M${(22 - side * 0.72).toFixed(1)} ${(cy + 2.6).toFixed(1)} C${(22 - side - 5.4).toFixed(1)} ${(cy + 0.8).toFixed(1)} ${(22 - side - 7.6).toFixed(1)} ${(m.earY + 3.6).toFixed(1)} ${(22 - side - 4.4).toFixed(1)} ${(m.earY + 8.6).toFixed(1)} C${(22 - side - 2.4).toFixed(1)} ${(m.earY + 10.2).toFixed(1)} ${(22 - side + 0.6).toFixed(1)} ${(m.earY + 7.2).toFixed(1)} ${(22 - side - 0.2).toFixed(1)} ${(m.earY + 3.6).toFixed(1)} C${(22 - side * 0.7).toFixed(1)} ${(cy + 6.4).toFixed(1)} ${(22 - side * 0.62).toFixed(1)} ${(cy + 5).toFixed(1)} ${(22 - side * 0.72).toFixed(1)} ${(cy + 2.6).toFixed(1)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${(22 + side * 0.72).toFixed(1)} ${(cy + 2.6).toFixed(1)} C${(22 + side + 5.4).toFixed(1)} ${(cy + 0.8).toFixed(1)} ${(22 + side + 7.6).toFixed(1)} ${(m.earY + 3.6).toFixed(1)} ${(22 + side + 4.4).toFixed(1)} ${(m.earY + 8.6).toFixed(1)} C${(22 + side + 2.4).toFixed(1)} ${(m.earY + 10.2).toFixed(1)} ${(22 + side - 0.6).toFixed(1)} ${(m.earY + 7.2).toFixed(1)} ${(22 + side + 0.2).toFixed(1)} ${(m.earY + 3.6).toFixed(1)} C${(22 + side * 0.7).toFixed(1)} ${(cy + 6.4).toFixed(1)} ${(22 + side * 0.62).toFixed(1)} ${(cy + 5).toFixed(1)} ${(22 + side * 0.72).toFixed(1)} ${(cy + 2.6).toFixed(1)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><ellipse cx="${(22 - side * 0.84).toFixed(1)}" cy="${(cy + 3.6).toFixed(1)}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.4" transform="rotate(-25 ${(22 - side * 0.84).toFixed(1)} ${(cy + 3.6).toFixed(1)})"/><ellipse cx="${(22 + side * 0.84).toFixed(1)}" cy="${(cy + 3.6).toFixed(1)}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.4" transform="rotate(25 ${(22 + side * 0.84).toFixed(1)} ${(cy + 3.6).toFixed(1)})"/>`
  }
  if (cfg.topper === 'ponytail') {
    backTop += `<path d="M${(22 + 6.4 * s).toFixed(1)} ${(cy + 0.4).toFixed(1)} C${(22 + 15.6 * s).toFixed(1)} ${(cy - 5.2).toFixed(1)} ${(22 + side + 7.6).toFixed(1)} ${(cy + 5.6).toFixed(1)} ${(22 + side + 3.8).toFixed(1)} ${(m.earY + 8.6).toFixed(1)} C${(22 + side + 1.2).toFixed(1)} ${(m.earY + 9.4).toFixed(1)} ${(22 + side + 0.2).toFixed(1)} ${(m.earY + 4.8).toFixed(1)} ${(22 + side + 1.4).toFixed(1)} ${(m.earY + 0.2).toFixed(1)} C${(22 + 10.6 * s).toFixed(1)} ${(cy + 1.6).toFixed(1)} ${(22 + 8.4 * s).toFixed(1)} ${(cy + 2.6).toFixed(1)} ${(22 + 6.4 * s).toFixed(1)} ${(cy + 2.8).toFixed(1)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><ellipse cx="${(22 + 7.8 * s).toFixed(1)}" cy="${(cy + 1).toFixed(1)}" rx="2.5" ry="1.6" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.4" transform="rotate(30 ${(22 + 7.8 * s).toFixed(1)} ${(cy + 1).toFixed(1)})"/>`
  }
  if (cfg.topper === 'bow-hair') {
    backTop += `<path d="M22 ${(cy - 3.6).toFixed(1)} C${(22 - side * 0.92).toFixed(1)} ${(cy - 3.6).toFixed(1)} ${(22 - side - 2.2).toFixed(1)} ${(cy + 4.2).toFixed(1)} ${(22 - side - 1.8).toFixed(1)} ${(m.earY + 4.4).toFixed(1)} C${(22 - side - 1.0).toFixed(1)} ${(m.earY + 8.2).toFixed(1)} ${(22 - side + 3.2).toFixed(1)} ${(m.earY + 7.6).toFixed(1)} ${(22 - side + 5.0).toFixed(1)} ${(m.earY + 4.8).toFixed(1)} L${(22 + side - 5.0).toFixed(1)} ${(m.earY + 4.8).toFixed(1)} C${(22 + side - 3.2).toFixed(1)} ${(m.earY + 7.6).toFixed(1)} ${(22 + side + 1.0).toFixed(1)} ${(m.earY + 8.2).toFixed(1)} ${(22 + side + 1.8).toFixed(1)} ${(m.earY + 4.4).toFixed(1)} C${(22 + side + 2.2).toFixed(1)} ${(cy + 4.2).toFixed(1)} ${(22 + side * 0.92).toFixed(1)} ${(cy - 3.6).toFixed(1)} 22 ${(cy - 3.6).toFixed(1)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width="0.58"/>`
  }
  if (cfg.topper === 'updo') {
    backTop += `<path d="M22 ${(cy - 3.2).toFixed(1)} C${(22 - side * 0.84).toFixed(1)} ${(cy - 3.0).toFixed(1)} ${(22 - side - 0.9).toFixed(1)} ${(cy + 3.8).toFixed(1)} ${(22 - side + 0.6).toFixed(1)} ${(cy + 8.4).toFixed(1)} L${(22 + side - 0.6).toFixed(1)} ${(cy + 8.4).toFixed(1)} C${(22 + side + 0.9).toFixed(1)} ${(cy + 3.8).toFixed(1)} ${(22 + side * 0.84).toFixed(1)} ${(cy - 3.0).toFixed(1)} 22 ${(cy - 3.2).toFixed(1)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/>`
  }
  if (cfg.topper === 'cat-ears') {
    const earL = acc.hasCustomTopperColor ? acc.hatMid : p.mid
    const earR = acc.hasCustomTopperColor ? acc.hatShadow : p.shadow
    backTop += `<path d="M${(22 - 10.8 * s).toFixed(1)} ${(cy + 5.8).toFixed(1)} L${(22 - 12 * s).toFixed(1)} ${(cy - 5.2).toFixed(1)} Q${(22 - 11.8 * s).toFixed(1)} ${(cy - 6.8).toFixed(1)} ${(22 - 10.2 * s).toFixed(1)} ${(cy - 5.8).toFixed(1)} L${(22 - 2.8 * s).toFixed(1)} ${(cy + 0.8).toFixed(1)} Z" fill="${earL}" stroke="${p.edgeStroke}" stroke-width="0.75"/><path d="M${(22 - 9.8 * s).toFixed(1)} ${(cy + 3.4).toFixed(1)} L${(22 - 10.5 * s).toFixed(1)} ${(cy - 3.2).toFixed(1)} L${(22 - 5 * s).toFixed(1)} ${(cy + 1).toFixed(1)} Z" fill="${acc.innerEar}"/><path d="M${(22 + 10.8 * s).toFixed(1)} ${(cy + 5.8).toFixed(1)} L${(22 + 12 * s).toFixed(1)} ${(cy - 5.2).toFixed(1)} Q${(22 + 11.8 * s).toFixed(1)} ${(cy - 6.8).toFixed(1)} ${(22 + 10.2 * s).toFixed(1)} ${(cy - 5.8).toFixed(1)} L${(22 + 2.8 * s).toFixed(1)} ${(cy + 0.8).toFixed(1)} Z" fill="${earR}" stroke="${p.edgeStroke}" stroke-width="0.75"/><path d="M${(22 + 9.8 * s).toFixed(1)} ${(cy + 3.4).toFixed(1)} L${(22 + 10.5 * s).toFixed(1)} ${(cy - 3.2).toFixed(1)} L${(22 + 5 * s).toFixed(1)} ${(cy + 1).toFixed(1)} Z" fill="${acc.innerEar}"/>`
  }

  let flair = ''
  let flairCustomScaled = false

  if (cfg.flair === 'freckles') {
    flair = `<g fill="${acc.freckle}" opacity="${acc.hasCustomFlairColor ? 0.78 : 1}"><circle cx="${(22 - sep - 3.2).toFixed(2)}" cy="${(cheekY - 0.3).toFixed(2)}" r="0.95"/><circle cx="${(22 - sep - 1.1).toFixed(2)}" cy="${(cheekY + 0.7).toFixed(2)}" r="0.85"/><circle cx="${(22 - sep - 4.1).toFixed(2)}" cy="${(cheekY + 1.4).toFixed(2)}" r="0.78"/><circle cx="${(22 + sep + 3.2).toFixed(2)}" cy="${(cheekY - 0.3).toFixed(2)}" r="0.95"/><circle cx="${(22 + sep + 1.1).toFixed(2)}" cy="${(cheekY + 0.7).toFixed(2)}" r="0.85"/><circle cx="${(22 + sep + 4.1).toFixed(2)}" cy="${(cheekY + 1.4).toFixed(2)}" r="0.78"/></g>`
  } else if (cfg.flair === 'blush') {
    const bFill = acc.hasCustomFlairColor ? acc.flairMid : '#fb7185'
    const bHi = acc.hasCustomFlairColor ? acc.flairLit : '#ffe4e6'
    const blx = 22 - sep - 2.6
    const brx = 22 + sep + 2.6
    const bly = cheekY + 0.2
    flair = `<g opacity="0.62"><ellipse cx="${blx.toFixed(2)}" cy="${bly.toFixed(2)}" rx="3.0" ry="1.65" fill="${bFill}"/><ellipse cx="${brx.toFixed(2)}" cy="${bly.toFixed(2)}" rx="3.0" ry="1.65" fill="${bFill}"/></g><g stroke="${bHi}" stroke-linecap="round" stroke-width="0.65" opacity="0.55"><line x1="${(blx - 1.0).toFixed(2)}" y1="${(bly + 0.4).toFixed(2)}" x2="${(blx - 0.2).toFixed(2)}" y2="${(bly - 0.5).toFixed(2)}"/><line x1="${(blx + 0.4).toFixed(2)}" y1="${(bly + 0.5).toFixed(2)}" x2="${(blx + 1.2).toFixed(2)}" y2="${(bly - 0.4).toFixed(2)}"/><line x1="${(brx - 1.2).toFixed(2)}" y1="${(bly + 0.4).toFixed(2)}" x2="${(brx - 0.4).toFixed(2)}" y2="${(bly - 0.5).toFixed(2)}"/><line x1="${(brx + 0.2).toFixed(2)}" y1="${(bly + 0.5).toFixed(2)}" x2="${(brx + 1.0).toFixed(2)}" y2="${(bly - 0.4).toFixed(2)}"/></g>`
  } else if (cfg.flair === 'earrings') {
    const elx = 22 - side - 0.4
    const erx = 22 + side + 0.4
    const ey = m.earY + 1.6
    const lXf = scaleAround(elx, ey, fs)
    const rXf = scaleAround(erx, ey, fs)
    const ringCol = acc.hasCustomFlairColor ? acc.flairMid : '#f59e0b'
    const ringStr = acc.hasCustomFlairColor ? acc.flairShadow : '#b45309'
    const dropFill = acc.hasCustomFlairColor ? flF : prF
    const drawEar = (ex: number) =>
      `<circle cx="${ex.toFixed(2)}" cy="${(ey - 0.8).toFixed(2)}" r="1.15" fill="${ringCol}" stroke="${ringStr}" stroke-width="0.45"/><circle cx="${ex.toFixed(2)}" cy="${(ey + 1.2).toFixed(2)}" r="1.45" fill="none" stroke="${ringCol}" stroke-width="0.85"/><path d="M${ex.toFixed(2)} ${(ey + 1.8).toFixed(2)} C${(ex - 1.8).toFixed(2)} ${(ey + 3.6).toFixed(2)} ${(ex - 1.6).toFixed(2)} ${(ey + 5.8).toFixed(2)} ${ex.toFixed(2)} ${(ey + 6.0).toFixed(2)} C${(ex + 1.6).toFixed(2)} ${(ey + 5.8).toFixed(2)} ${(ex + 1.8).toFixed(2)} ${(ey + 3.6).toFixed(2)} ${ex.toFixed(2)} ${(ey + 1.8).toFixed(2)} Z" fill="${dropFill}" stroke="${ringStr}" stroke-width="0.45"/><circle cx="${(ex - 0.45).toFixed(2)}" cy="${(ey + 3.8).toFixed(2)}" r="0.45" fill="#fff" opacity="0.85"/>`
    flair = wrapScale(drawEar(elx), lXf) + wrapScale(drawEar(erx), rXf)
    flairCustomScaled = true
  } else if (cfg.flair === 'mustache') {
    flair = `<path d="M22 ${(cheekY + 0.6).toFixed(2)} C20.2 ${(cheekY - 2).toFixed(2)} 16 ${(cheekY - 1.4).toFixed(2)} 14 ${(cheekY + 1).toFixed(2)} C12.8 ${(cheekY + 2.2).toFixed(2)} 11.4 ${(cheekY + 1.2).toFixed(2)} 11.8 ${(cheekY - 0.4).toFixed(2)} C10.8 ${(cheekY + 1.6).toFixed(2)} 12.2 ${(cheekY + 4).toFixed(2)} 14.8 ${(cheekY + 3.4).toFixed(2)} C17.8 ${(cheekY + 2.8).toFixed(2)} 20.6 ${(cheekY + 2.6).toFixed(2)} 22 ${(cheekY + 1.8).toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width="0.5"/><path d="M22 ${(cheekY + 0.6).toFixed(2)} C23.8 ${(cheekY - 2).toFixed(2)} 28 ${(cheekY - 1.4).toFixed(2)} 30 ${(cheekY + 1).toFixed(2)} C31.2 ${(cheekY + 2.2).toFixed(2)} 32.6 ${(cheekY + 1.2).toFixed(2)} 32.2 ${(cheekY - 0.4).toFixed(2)} C33.2 ${(cheekY + 1.6).toFixed(2)} 31.8 ${(cheekY + 4).toFixed(2)} 29.2 ${(cheekY + 3.4).toFixed(2)} C26.2 ${(cheekY + 2.8).toFixed(2)} 23.4 ${(cheekY + 2.6).toFixed(2)} 22 ${(cheekY + 1.8).toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width="0.5"/><path d="M15.8 ${(cheekY + 0.6).toFixed(2)} Q18.4 ${(cheekY - 0.6).toFixed(2)} 20.6 ${(cheekY + 0.6).toFixed(2)} M23.4 ${(cheekY + 0.6).toFixed(2)} Q25.6 ${(cheekY - 0.6).toFixed(2)} 28.2 ${(cheekY + 0.6).toFixed(2)}" fill="none" opacity="0.45" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.75"/>`
  } else if (cfg.flair === 'beard') {
    // 5 o'clock shadow / short stubble beard hugging the lower jaw & chin
    const bw = side * 0.78
    const topY = Math.min(chin - 5.1, Math.max(cheekY - 0.1, eyeY + 4.1))
    const botY = chin + 0.65
    const sCol = acc.flairShadow
    const mCol = acc.flairMid
    const dots: Array<[number, number, number]> = [
      // Upper lip shadow
      [-3.1, topY + 2.0, 0.42],
      [-1.5, topY + 1.65, 0.44],
      [0, topY + 1.55, 0.45],
      [1.5, topY + 1.65, 0.44],
      [3.1, topY + 2.0, 0.42],
      // Left & right cheek stubble
      [-bw * 0.82, topY + 2.1, 0.42],
      [-bw * 0.68, topY + 3.4, 0.44],
      [-bw * 0.48, topY + 3.7, 0.42],
      [-bw * 0.74, topY + 4.9, 0.44],
      [-bw * 0.52, topY + 5.3, 0.46],
      [bw * 0.82, topY + 2.1, 0.42],
      [bw * 0.68, topY + 3.4, 0.44],
      [bw * 0.48, topY + 3.7, 0.42],
      [bw * 0.74, topY + 4.9, 0.44],
      [bw * 0.52, topY + 5.3, 0.46],
      // Jawline & chin stipple
      [-bw * 0.56, botY - 1.5, 0.45],
      [-bw * 0.34, botY - 0.9, 0.48],
      [-bw * 0.16, botY - 1.4, 0.45],
      [0, botY - 0.8, 0.5],
      [bw * 0.16, botY - 1.4, 0.45],
      [bw * 0.34, botY - 0.9, 0.48],
      [bw * 0.56, botY - 1.5, 0.45],
      [-2.4, botY - 2.4, 0.42],
      [0, botY - 2.3, 0.44],
      [2.4, botY - 2.4, 0.42]
    ]
    const dotSvg = dots
      .map(([dx, dy, r]) => `<circle cx="${(22 + dx).toFixed(2)}" cy="${dy.toFixed(2)}" r="${r}"/>`)
      .join('')
    flair = `<path d="M${(22 - bw).toFixed(2)} ${(topY + 0.5).toFixed(2)} C${(22 - bw * 1.02).toFixed(2)} ${(topY + 4.8).toFixed(2)} ${(22 - bw * 0.62).toFixed(2)} ${(botY + 0.2).toFixed(2)} 22 ${(botY + 0.45).toFixed(2)} C${(22 + bw * 0.62).toFixed(2)} ${(botY + 0.2).toFixed(2)} ${(22 + bw * 1.02).toFixed(2)} ${(topY + 4.8).toFixed(2)} ${(22 + bw).toFixed(2)} ${(topY + 0.5).toFixed(2)} C${(22 + bw * 0.72).toFixed(2)} ${(topY + 3.0).toFixed(2)} ${(22 + bw * 0.38).toFixed(2)} ${(topY + 3.0).toFixed(2)} ${(22 + bw * 0.16).toFixed(2)} ${(topY + 1.4).toFixed(2)} Q22 ${(topY + 0.8).toFixed(2)} ${(22 - bw * 0.16).toFixed(2)} ${(topY + 1.4).toFixed(2)} C${(22 - bw * 0.38).toFixed(2)} ${(topY + 3.0).toFixed(2)} ${(22 - bw * 0.72).toFixed(2)} ${(topY + 3.0).toFixed(2)} ${(22 - bw).toFixed(2)} ${(topY + 0.5).toFixed(2)} Z" fill="${mCol}" opacity="0.28"/><g fill="${sCol}" opacity="0.68">${dotSvg}</g>`
  } else if (cfg.flair === 'goatee') {
    const gTop = Math.min(chin - 4.4, Math.max(cheekY + 0.6, eyeY + 4.2))
    flair = `<path d="M22 ${(gTop + 0.2).toFixed(2)} C20.1 ${(gTop - 1.1).toFixed(2)} 17.6 ${(gTop - 0.4).toFixed(2)} 16.9 ${(gTop + 1.1).toFixed(2)} C18.3 ${(gTop + 1.7).toFixed(2)} 20.5 ${(gTop + 1.3).toFixed(2)} 22 ${(gTop + 0.9).toFixed(2)} C23.5 ${(gTop + 1.3).toFixed(2)} 25.7 ${(gTop + 1.7).toFixed(2)} 27.1 ${(gTop + 1.1).toFixed(2)} C26.4 ${(gTop - 0.4).toFixed(2)} 23.9 ${(gTop - 1.1).toFixed(2)} 22 ${(gTop + 0.2).toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.48"/><path d="M17.5 ${(chin - 2.2).toFixed(2)} Q22 ${(chin - 0.3).toFixed(2)} 26.5 ${(chin - 2.2).toFixed(2)} C26.8 ${(chin + 1.1).toFixed(2)} 24.7 ${(chin + 3.2).toFixed(2)} 22 ${(chin + 3.6).toFixed(2)} C19.3 ${(chin + 3.2).toFixed(2)} 17.2 ${(chin + 1.1).toFixed(2)} 17.5 ${(chin - 2.2).toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.52"/><path d="M19.6 ${(chin - 0.3).toFixed(2)} Q21.6 ${(chin + 1.8).toFixed(2)} 22.8 ${(chin + 1.6).toFixed(2)}" fill="none" opacity="0.46" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.85"/>`
  } else if (cfg.flair === 'long-beard') {
    const bw = side * 0.74
    const topY = Math.min(chin - 5.0, Math.max(cheekY - 0.2, eyeY + 3.8))
    const tipY = chin + 8.2
    flair = `<path d="M${(22 - bw).toFixed(2)} ${topY.toFixed(2)} C${(22 - bw * 1.08).toFixed(2)} ${(chin - 0.6).toFixed(2)} ${(22 - bw * 0.74).toFixed(2)} ${(chin + 4.8).toFixed(2)} 19.6 ${(chin + 7.0).toFixed(2)} Q21.5 ${(tipY + 0.5).toFixed(2)} 22.9 ${tipY.toFixed(2)} C25.2 ${(chin + 6.8).toFixed(2)} ${(22 + bw * 0.76).toFixed(2)} ${(chin + 4.6).toFixed(2)} ${(22 + bw * 1.06).toFixed(2)} ${(chin - 0.6).toFixed(2)} C${(22 + bw * 1.04).toFixed(2)} ${(topY + 2.4).toFixed(2)} ${(22 + bw).toFixed(2)} ${(topY + 0.5).toFixed(2)} ${(22 + bw).toFixed(2)} ${topY.toFixed(2)} C${(22 + bw * 0.68).toFixed(2)} ${(topY + 2.9).toFixed(2)} ${(22 + bw * 0.32).toFixed(2)} ${(topY + 2.8).toFixed(2)} 22 ${(topY + 1.2).toFixed(2)} C${(22 - bw * 0.32).toFixed(2)} ${(topY + 2.8).toFixed(2)} ${(22 - bw * 0.68).toFixed(2)} ${(topY + 2.9).toFixed(2)} ${(22 - bw).toFixed(2)} ${topY.toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.55"/><path d="M${(22 - bw * 0.44).toFixed(2)} ${(topY + 3.8).toFixed(2)} Q${(22 - bw * 0.36).toFixed(2)} ${(chin + 2.4).toFixed(2)} 20.6 ${(chin + 5.6).toFixed(2)} M${(22 + bw * 0.36).toFixed(2)} ${(topY + 4.2).toFixed(2)} Q${(22 + bw * 0.26).toFixed(2)} ${(chin + 2.6).toFixed(2)} 23.4 ${(chin + 5.4).toFixed(2)}" fill="none" opacity="0.42" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.9"/><path d="M18.6 ${(topY + 3.4).toFixed(2)} Q22 ${(topY + 5.2).toFixed(2)} 25.4 ${(topY + 3.4).toFixed(2)}" fill="none" opacity="0.45" stroke="${acc.flairShadow}" stroke-linecap="round" stroke-width="1.0"/>`
  } else if (cfg.flair === 'sideburns') {
    const sLx = 22 - side * 0.96
    const sRx = 22 + side * 0.96
    const ty = Math.max(cy + 4.2, m.earY - 5.2)
    const by = Math.min(chin - 1.0, m.earY + 7.6)
    const lXf = scaleAround(sLx + 2.2, m.earY + 1, fs)
    const rXf = scaleAround(sRx - 2.2, m.earY + 1, fs)
    const leftBurn = `<path d="M${(sLx - 0.8).toFixed(2)} ${ty.toFixed(2)} C${(sLx - 1.9).toFixed(2)} ${(m.earY + 1.0).toFixed(2)} ${(sLx - 1.4).toFixed(2)} ${(by - 1.4).toFixed(2)} ${(sLx + 0.2).toFixed(2)} ${(by + 0.3).toFixed(2)} Q${(sLx + 3.2).toFixed(2)} ${(by + 2.1).toFixed(2)} ${(sLx + 7.0).toFixed(2)} ${(by - 1.0).toFixed(2)} C${(sLx + 5.4).toFixed(2)} ${(by - 3.8).toFixed(2)} ${(sLx + 3.8).toFixed(2)} ${(m.earY - 0.8).toFixed(2)} ${(sLx + 4.0).toFixed(2)} ${(ty - 0.8).toFixed(2)} Q${(sLx + 1.4).toFixed(2)} ${(ty - 1.9).toFixed(2)} ${(sLx - 0.8).toFixed(2)} ${ty.toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.55"/><path d="M${(sLx + 1.1).toFixed(2)} ${(ty + 1.2).toFixed(2)} Q${(sLx + 1.0).toFixed(2)} ${(m.earY + 2.4).toFixed(2)} ${(sLx + 4.0).toFixed(2)} ${(by - 1.2).toFixed(2)}" fill="none" opacity="0.55" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.95"/>`
    const rightBurn = `<path d="M${(sRx + 0.8).toFixed(2)} ${ty.toFixed(2)} C${(sRx + 1.9).toFixed(2)} ${(m.earY + 1.0).toFixed(2)} ${(sRx + 1.4).toFixed(2)} ${(by - 1.4).toFixed(2)} ${(sRx - 0.2).toFixed(2)} ${(by + 0.3).toFixed(2)} Q${(sRx - 3.2).toFixed(2)} ${(by + 2.1).toFixed(2)} ${(sRx - 7.0).toFixed(2)} ${(by - 1.0).toFixed(2)} C${(sRx - 5.4).toFixed(2)} ${(by - 3.8).toFixed(2)} ${(sRx - 3.8).toFixed(2)} ${(m.earY - 0.8).toFixed(2)} ${(sRx - 4.0).toFixed(2)} ${(ty - 0.8).toFixed(2)} Q${(sRx - 1.4).toFixed(2)} ${(ty - 1.9).toFixed(2)} ${(sRx + 0.8).toFixed(2)} ${ty.toFixed(2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.55"/><path d="M${(sRx - 1.1).toFixed(2)} ${(ty + 1.2).toFixed(2)} Q${(sRx - 1.0).toFixed(2)} ${(m.earY + 2.4).toFixed(2)} ${(sRx - 4.0).toFixed(2)} ${(by - 1.2).toFixed(2)}" fill="none" opacity="0.55" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.95"/>`
    flair = wrapScale(leftBurn, lXf) + wrapScale(rightBurn, rXf)
    flairCustomScaled = true
  } else if (cfg.flair === 'sparkle') {
    const spFill = acc.hasCustomFlairColor ? acc.flairLit : acc.goldLit
    const spStroke = acc.hasCustomFlairColor ? acc.flairShadow : acc.goldShadow
    flair = `<g fill="${spFill}" stroke="${spStroke}" stroke-width="0.35"><path d="M${(22 + side + 1.2).toFixed(1)} ${(cy + 2).toFixed(1)} L${(22 + side + 2.1).toFixed(1)} ${(cy + 4.4).toFixed(1)} L${(22 + side + 4.5).toFixed(1)} ${(cy + 5.3).toFixed(1)} L${(22 + side + 2.1).toFixed(1)} ${(cy + 6.2).toFixed(1)} L${(22 + side + 1.2).toFixed(1)} ${(cy + 8.6).toFixed(1)} L${(22 + side + 0.3).toFixed(1)} ${(cy + 6.2).toFixed(1)} L${(22 + side - 2.1).toFixed(1)} ${(cy + 5.3).toFixed(1)} L${(22 + side + 0.3).toFixed(1)} ${(cy + 4.4).toFixed(1)} Z"/><circle cx="${(22 + side - 1.8).toFixed(1)}" cy="${(cy + 1.6).toFixed(1)}" r="0.95" stroke="none"/></g>`
  } else if (cfg.flair) {
    const packItem = resolvePackItem('flair', cfg.flair)
    if (packItem) {
      const res = packItem.draw(anchors, p, acc)
      if (res.back) backFlair += res.back
      if (res.front) flair = res.front
    }
  }

  let gl = ''
  const isSun = cfg.glassesTint === 'sun' || (cfg.glassesTint !== 'clear' && cfg.glasses === 'shades')
  const lensFill = isSun ? lnF : 'rgba(255,255,255,0.16)'
  const glint = (cx: number, r: number) =>
    isSun
      ? `<line x1="${(cx - r * 0.48).toFixed(2)}" y1="${(eyeY - r * 0.42).toFixed(2)}" x2="${(cx - r * 0.08).toFixed(2)}" y2="${(eyeY - r * 0.02).toFixed(2)}" stroke="#fff" stroke-linecap="round" stroke-width="0.9" opacity="0.32"/>`
      : ''
  const rFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#1e2432'
  const sFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#0e1118'
  const sRivet = acc.hasCustomGlassesColor ? acc.glassesLit : '#cbd5e1'
  if (cfg.glasses === 'round') {
    gl = `<circle cx="${lx.toFixed(2)}" cy="${eyeY.toFixed(2)}" r="${lensR.toFixed(2)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/><circle cx="${rx.toFixed(2)}" cy="${eyeY.toFixed(2)}" r="${lensR.toFixed(2)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/>${glint(lx, lensR)}${glint(rx, lensR)}<path d="M${(lx + lensR - 0.2).toFixed(2)} ${eyeY.toFixed(2)} Q22 ${(eyeY - 1.3).toFixed(2)} ${(rx - lensR + 0.2).toFixed(2)} ${eyeY.toFixed(2)}" fill="none" stroke="${rFrame}" stroke-width="1.15"/>`
  } else if (cfg.glasses === 'shades') {
    gl = `<path d="M${(lx - lensR * 1.28).toFixed(2)} ${(eyeY - lensR * 0.86).toFixed(2)} Q${lx.toFixed(2)} ${(eyeY - lensR * 0.98).toFixed(2)} ${(lx + lensR * 1.12).toFixed(2)} ${(eyeY - lensR * 0.72).toFixed(2)} C${(lx + lensR * 1.06).toFixed(2)} ${(eyeY + lensR * 0.72).toFixed(2)} ${(lx + lensR * 0.52).toFixed(2)} ${(eyeY + lensR * 0.96).toFixed(2)} ${(lx - lensR * 0.1).toFixed(2)} ${(eyeY + lensR * 0.92).toFixed(2)} C${(lx - lensR * 0.78).toFixed(2)} ${(eyeY + lensR * 0.88).toFixed(2)} ${(lx - lensR * 1.16).toFixed(2)} ${(eyeY + lensR * 0.42).toFixed(2)} ${(lx - lensR * 1.28).toFixed(2)} ${(eyeY - lensR * 0.86).toFixed(2)} Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.35"/><path d="M${(rx + lensR * 1.28).toFixed(2)} ${(eyeY - lensR * 0.86).toFixed(2)} Q${rx.toFixed(2)} ${(eyeY - lensR * 0.98).toFixed(2)} ${(rx - lensR * 1.12).toFixed(2)} ${(eyeY - lensR * 0.72).toFixed(2)} C${(rx - lensR * 1.06).toFixed(2)} ${(eyeY + lensR * 0.72).toFixed(2)} ${(rx - lensR * 0.52).toFixed(2)} ${(eyeY + lensR * 0.96).toFixed(2)} ${(rx + lensR * 0.1).toFixed(2)} ${(eyeY + lensR * 0.92).toFixed(2)} C${(rx + lensR * 0.78).toFixed(2)} ${(eyeY + lensR * 0.88).toFixed(2)} ${(rx + lensR * 1.16).toFixed(2)} ${(eyeY + lensR * 0.42).toFixed(2)} ${(rx + lensR * 1.28).toFixed(2)} ${(eyeY - lensR * 0.86).toFixed(2)} Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.35"/>${glint(lx, lensR)}${glint(rx, lensR)}<path d="M${(lx + lensR * 0.96).toFixed(2)} ${(eyeY - lensR * 0.66).toFixed(2)} Q22 ${(eyeY - lensR * 0.92).toFixed(2)} ${(rx - lensR * 0.96).toFixed(2)} ${(eyeY - lensR * 0.66).toFixed(2)}" fill="none" stroke="${sFrame}" stroke-linecap="round" stroke-width="1.85"/><ellipse cx="${(lx - lensR * 1.08).toFixed(2)}" cy="${(eyeY - lensR * 0.68).toFixed(2)}" rx="0.62" ry="0.34" fill="${sRivet}"/><ellipse cx="${(rx + lensR * 1.08).toFixed(2)}" cy="${(eyeY - lensR * 0.68).toFixed(2)}" rx="0.62" ry="0.34" fill="${sRivet}"/>`
  } else if (cfg.glasses === 'cat') {
    gl = `<path d="M${(lx - lensR * 1.35).toFixed(2)} ${(eyeY - lensR * 0.85).toFixed(2)} Q${(lx - lensR * 0.1).toFixed(2)} ${(eyeY - lensR * 0.92).toFixed(2)} ${(lx + lensR * 0.95).toFixed(2)} ${(eyeY - lensR * 0.15).toFixed(2)} Q${(lx + lensR * 0.72).toFixed(2)} ${(eyeY + lensR * 0.98).toFixed(2)} ${(lx - lensR * 0.25).toFixed(2)} ${(eyeY + lensR * 0.9).toFixed(2)} Q${(lx - lensR * 1.15).toFixed(2)} ${(eyeY + lensR * 0.5).toFixed(2)} ${(lx - lensR * 1.35).toFixed(2)} ${(eyeY - lensR * 0.85).toFixed(2)} Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/><path d="M${(rx + lensR * 1.35).toFixed(2)} ${(eyeY - lensR * 0.85).toFixed(2)} Q${(rx + lensR * 0.1).toFixed(2)} ${(eyeY - lensR * 0.92).toFixed(2)} ${(rx - lensR * 0.95).toFixed(2)} ${(eyeY - lensR * 0.15).toFixed(2)} Q${(rx - lensR * 0.72).toFixed(2)} ${(eyeY + lensR * 0.98).toFixed(2)} ${(rx + lensR * 0.25).toFixed(2)} ${(eyeY + lensR * 0.9).toFixed(2)} Q${(rx + lensR * 1.15).toFixed(2)} ${(eyeY + lensR * 0.5).toFixed(2)} ${(rx + lensR * 1.35).toFixed(2)} ${(eyeY - lensR * 0.85).toFixed(2)} Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/>${glint(lx, lensR)}${glint(rx, lensR)}<path d="M${(lx + lensR * 0.9).toFixed(2)} ${(eyeY - lensR * 0.15).toFixed(2)} Q22 ${(eyeY - lensR * 0.45).toFixed(2)} ${(rx - lensR * 0.9).toFixed(2)} ${(eyeY - lensR * 0.15).toFixed(2)}" fill="none" stroke="${glF}" stroke-width="1.2"/>`
  } else if (cfg.glasses === 'visor') {
    const vStroke = acc.hasCustomGlassesColor ? acc.glassesMid : isSun ? '#1e293b' : '#38bdf8'
    const vHi = acc.hasCustomGlassesColor ? acc.glassesLit : '#e0f2fe'
    const vFill = isSun ? lnF : acc.hasCustomGlassesColor ? acc.glassesMid : 'rgba(14,165,233,0.28)'
    const vFillOp = isSun ? 0.96 : acc.hasCustomGlassesColor ? 0.3 : 1
    gl = `<rect x="${(22 - (sep + lensR * 1.15)).toFixed(2)}" y="${(eyeY - lensR * 0.82).toFixed(2)}" width="${((sep + lensR * 1.15) * 2).toFixed(2)}" height="${(lensR * 1.65).toFixed(2)}" rx="${(lensR * 0.82).toFixed(2)}" fill="${vFill}" fill-opacity="${vFillOp}" stroke="${vStroke}" stroke-width="1.15"/><line x1="${(22 - sep * 0.9).toFixed(2)}" x2="${(22 + sep * 0.65).toFixed(2)}" y1="${(eyeY - lensR * 0.34).toFixed(2)}" y2="${(eyeY - lensR * 0.34).toFixed(2)}" stroke="${vHi}" opacity="${isSun ? '0.45' : '0.72'}" stroke-linecap="round" stroke-width="1.1"/>`
  } else if (cfg.glasses === 'monocle') {
    const mRing = acc.hasCustomGlassesColor ? glF : gF
    const mChain = acc.hasCustomGlassesColor ? acc.glassesShadow : acc.goldShadow
    gl = `<circle cx="${rx.toFixed(2)}" cy="${eyeY.toFixed(2)}" r="${(lensR * 1.02).toFixed(2)}" fill="${lensFill}" stroke="${mRing}" stroke-width="1.35"/>${glint(rx, lensR)}<path d="M${(rx + lensR * 0.92).toFixed(2)} ${(eyeY + lensR * 0.38).toFixed(2)} Q${(rx + lensR * 1.45).toFixed(2)} ${(eyeY + 4.8).toFixed(2)} ${(rx + lensR * 0.65).toFixed(2)} ${(eyeY + 8.6).toFixed(2)}" fill="none" stroke="${mChain}" stroke-dasharray="1.1 1.1" stroke-linecap="round" stroke-width="0.95"/>`
  } else if (cfg.glasses) {
    const packItem = resolvePackItem('glasses', cfg.glasses)
    if (packItem) {
      const res = packItem.draw(anchors, p, acc)
      if (res.back) backGl += res.back
      if (res.front) gl = res.front
    }
  }

  let top = ''
  if (cfg.topper === 'tuft') {
    top = `<path d="M${px(-11.8)} ${py(6.8)} Q${px(0)} ${py(2.6)} ${px(11.8)} ${py(6.6)}" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M${px(-13.4)} ${py(7.6)} C${px(-14.2)} ${py(0.4)} ${px(-8.4)} ${py(-5.6)} ${px(-1.6)} ${py(-4.8)} C${px(-2.2)} ${py(-7.6)} ${px(2.4)} ${py(-8.6)} ${px(4.4)} ${py(-5.2)} C${px(7.6)} ${py(-7.4)} ${px(11.6)} ${py(-4.2)} ${px(10.6)} ${py(-0.8)} C${px(13.8)} ${py(1)} ${px(14.4)} ${py(4.8)} ${px(12.8)} ${py(7.6)} C${px(10.4)} ${py(4.2)} ${px(8.2)} ${py(3.6)} ${px(6.6)} ${py(6.2)} C${px(4.8)} ${py(3.2)} ${px(2.4)} ${py(2.8)} ${px(0.6)} ${py(6)} C${px(-1.4)} ${py(3)} ${px(-4.2)} ${py(3.2)} ${px(-5.8)} ${py(6)} C${px(-7.8)} ${py(3.4)} ${px(-10.8)} ${py(4.6)} ${px(-13.4)} ${py(7.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-7.8)} ${py(0.2)} Q${px(-1.2)} ${py(-4.2)} ${px(6.2)} ${py(-1.8)}" fill="none" opacity="0.5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`
  } else if (cfg.topper === 'quiff') {
    top = `<path d="M${px(-12.2)} ${py(7.4)} Q${px(-1)} ${py(2.4)} ${px(11.6)} ${py(6.2)}" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M${px(-13.2)} ${py(8)} C${px(-14.6)} ${py(1.6)} ${px(-11.4)} ${py(-5.6)} ${px(-3.6)} ${py(-7.4)} C${px(4.2)} ${py(-9.2)} ${px(12.8)} ${py(-6.8)} ${px(14.4)} ${py(-1.2)} C${px(15.2)} ${py(1.8)} ${px(13.6)} ${py(5)} ${px(10.8)} ${py(5.8)} C${px(8.4)} ${py(2)} ${px(1.6)} ${py(1.4)} ${px(-4.6)} ${py(3.8)} C${px(-8.4)} ${py(5.2)} ${px(-11.2)} ${py(7.8)} ${px(-13.2)} ${py(8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-8.8)} ${py(0.6)} C${px(-3.2)} ${py(-5.6)} ${px(5.2)} ${py(-6.4)} ${px(11.2)} ${py(-2.4)}" fill="none" opacity="0.55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.55"/><path d="M${px(-4.2)} ${py(2.2)} Q${px(4.4)} ${py(-1.4)} ${px(11.6)} ${py(2.4)}" fill="none" opacity="0.35" stroke="${acc.hairShadow}" stroke-linecap="round" stroke-width="1.1"/>`
  } else if (cfg.topper === 'curly') {
    const r = Math.min(1.06, s)
    top = `<g fill="${acc.hairShadow}"><circle cx="${px(-11.6)}" cy="${py(4.6)}" r="${(4.2 * r).toFixed(2)}"/><circle cx="${px(11.6)}" cy="${py(4.6)}" r="${(4.2 * r).toFixed(2)}"/><circle cx="${px(-8.2)}" cy="${py(-2.4)}" r="${(4.6 * r).toFixed(2)}"/><circle cx="${px(8.2)}" cy="${py(-2.4)}" r="${(4.6 * r).toFixed(2)}"/></g><g fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.45"><circle cx="${px(-10.2)}" cy="${py(2.2)}" r="${(4.4 * r).toFixed(2)}"/><circle cx="${px(10.2)}" cy="${py(2.2)}" r="${(4.4 * r).toFixed(2)}"/><circle cx="${px(-5.4)}" cy="${py(-0.2)}" r="${(4.9 * r).toFixed(2)}"/><circle cx="${px(5.4)}" cy="${py(-0.2)}" r="${(4.9 * r).toFixed(2)}"/><circle cx="${px(-4.8)}" cy="${py(-4)}" r="${(4.5 * r).toFixed(2)}"/><circle cx="${px(4.8)}" cy="${py(-4)}" r="${(4.5 * r).toFixed(2)}"/><circle cx="22" cy="${py(-4.8)}" r="${(5 * r).toFixed(2)}"/><circle cx="22" cy="${py(0.2)}" r="${(4.6 * r).toFixed(2)}"/></g><g fill="none" opacity="0.5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"><path d="M${px(-7.4)} ${py(-4.8)} A2.6 2.6 0 0 1 ${px(-3.6)} ${py(-5.4)}"/><path d="M${px(-1.4)} ${py(-6.4)} A2.8 2.8 0 0 1 ${px(2.4)} ${py(-6.2)}"/><path d="M${px(4.2)} ${py(-1.6)} A2.4 2.4 0 0 1 ${px(7.2)} ${py(-1)}"/></g>`
  } else if (cfg.topper === 'mohawk') {
    top = `<path d="M${px(-4.6)} ${py(3.8)} C${px(-5.2)} ${py(-1.4)} ${px(-7.2)} ${py(-5.2)} ${px(-4.8)} ${py(-7.4)} C${px(-2.8)} ${py(-6.2)} ${px(-2.2)} ${py(-5.6)} ${px(-1.2)} ${py(-4.8)} C${px(-1.8)} ${py(-8.6)} ${px(0.6)} ${py(-10.2)} ${px(2.4)} ${py(-9.4)} C${px(1.8)} ${py(-6.8)} ${px(2.6)} ${py(-5.8)} ${px(3.8)} ${py(-5)} C${px(5.2)} ${py(-7.6)} ${px(8)} ${py(-7.2)} ${px(7.4)} ${py(-3.6)} C${px(6.6)} ${py(-0.2)} ${px(5.6)} ${py(2)} ${px(4.6)} ${py(3.8)} Q${px(0)} ${py(1.6)} ${px(-4.6)} ${py(3.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(1.2)} ${py(-8)} Q${px(0.2)} ${py(-3)} ${px(0.4)} ${py(1.4)}" fill="none" opacity="0.55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`
  } else if (cfg.topper === 'bob') {
    top = `<path d="M${px(-12.6)} ${py(7.4)} Q${px(0)} ${py(2.4)} ${px(12.6)} ${py(7.4)}" fill="none" opacity="0.22" stroke="#000" stroke-linecap="round" stroke-width="1.7"/><path d="M${px(-14)} ${py(8.8)} C${px(-14.6)} ${py(-0.6)} ${px(-8.4)} ${py(-4.8)} ${px(0)} ${py(-4.6)} C${px(8.4)} ${py(-4.8)} ${px(14.6)} ${py(-0.6)} ${px(14)} ${py(8.8)} C${px(10.8)} ${py(4.6)} ${px(6.2)} ${py(2.2)} ${px(2)} ${py(4.2)} C${px(1)} ${py(2)} ${px(-0.8)} ${py(1.8)} ${px(-1.8)} ${py(4.4)} C${px(-6.2)} ${py(2.2)} ${px(-10.8)} ${py(4.6)} ${px(-14)} ${py(8.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-8.8)} ${py(-0.4)} Q${px(-2.4)} ${py(-3.2)} ${px(5.2)} ${py(-1.2)}" fill="none" opacity="0.55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.45"/>`
  } else if (cfg.topper === 'pigtails') {
    top = `<path d="M${px(-11.4)} ${py(6.6)} Q${px(0)} ${py(2.6)} ${px(11.4)} ${py(6.6)}" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M${px(-12.6)} ${py(7.4)} C${px(-13.2)} ${py(-0.8)} ${px(-7.2)} ${py(-4.6)} ${px(0)} ${py(-4.2)} C${px(7.2)} ${py(-4.6)} ${px(13.2)} ${py(-0.8)} ${px(12.6)} ${py(7.4)} C${px(9.2)} ${py(3.6)} ${px(4.2)} ${py(2)} ${px(0.6)} ${py(4.8)} C${px(0)} ${py(3)} ${px(-0.6)} ${py(3)} ${px(-1.2)} ${py(4.8)} C${px(-4.4)} ${py(2)} ${px(-9.2)} ${py(3.6)} ${px(-12.6)} ${py(7.4)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-6.8)} ${py(-0.8)} Q${px(0)} ${py(-3)} ${px(6.8)} ${py(-0.8)}" fill="none" opacity="0.5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`
  } else if (cfg.topper === 'ponytail') {
    top = `<path d="M${px(-11.4)} ${py(6.8)} Q${px(0)} ${py(2.2)} ${px(11.6)} ${py(6.2)}" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M${px(-12.4)} ${py(7.6)} C${px(-13.2)} ${py(-0.6)} ${px(-6.6)} ${py(-4.8)} ${px(2.4)} ${py(-4.2)} C${px(9.2)} ${py(-3.6)} ${px(13.4)} ${py(0.4)} ${px(12.6)} ${py(7)} C${px(8.8)} ${py(3)} ${px(2.2)} ${py(1.4)} ${px(-3.8)} ${py(4.8)} C${px(-7.4)} ${py(6.8)} ${px(-10.6)} ${py(7.6)} ${px(-12.4)} ${py(7.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-6)} ${py(-0.8)} Q${px(1.6)} ${py(-3.2)} ${px(8)} ${py(-0.4)}" fill="none" opacity="0.52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`
  } else if (cfg.topper === 'bow-hair') {
    const bowF = acc.hasCustomTopperColor ? '#f43f5e' : hatF
    const bowS = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow
    const bx = 22 + 4.8 * s
    const by = cy - 2.6
    top = `<path d="M${px(-13.4)} ${py(8.0)} C${px(-14.2)} ${py(0.8)} ${px(-8.8)} ${py(-4.4)} ${px(0)} ${py(-4.4)} C${px(8.8)} ${py(-4.4)} ${px(14.2)} ${py(0.8)} ${px(13.4)} ${py(8.0)} C${px(9.4)} ${py(4.0)} ${px(4.8)} ${py(2.2)} ${px(-1.2)} ${py(4.2)} C${px(-5.8)} ${py(5.8)} ${px(-10.2)} ${py(5.6)} ${px(-13.4)} ${py(8.0)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-8.4)} ${py(0.6)} Q${px(-1.4)} ${py(-2.8)} ${px(6.8)} ${py(-0.4)}" fill="none" opacity="0.48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><g transform="rotate(16 ${bx.toFixed(2)} ${by.toFixed(2)})"><path d="M${(bx - 1.0).toFixed(2)} ${(by + 0.8).toFixed(2)} L${(bx - 4.4).toFixed(2)} ${(by + 5.2).toFixed(2)} L${(bx - 1.8).toFixed(2)} ${(by + 4.6).toFixed(2)} Z M${(bx + 1.0).toFixed(2)} ${(by + 0.8).toFixed(2)} L${(bx + 4.4).toFixed(2)} ${(by + 5.2).toFixed(2)} L${(bx + 1.8).toFixed(2)} ${(by + 4.6).toFixed(2)} Z" fill="${bowF}" stroke="${bowS}" stroke-linejoin="round" stroke-width="0.45"/><path d="M${bx.toFixed(2)} ${by.toFixed(2)} C${(bx - 2.8).toFixed(2)} ${(by - 4.2).toFixed(2)} ${(bx - 8.6).toFixed(2)} ${(by - 3.0).toFixed(2)} ${(bx - 7.8).toFixed(2)} ${(by + 0.8).toFixed(2)} C${(bx - 7.2).toFixed(2)} ${(by + 3.6).toFixed(2)} ${(bx - 2.2).toFixed(2)} ${(by + 2.8).toFixed(2)} ${bx.toFixed(2)} ${(by + 0.8).toFixed(2)} Z" fill="${bowF}" stroke="${bowS}" stroke-width="0.55"/><path d="M${bx.toFixed(2)} ${by.toFixed(2)} C${(bx + 2.8).toFixed(2)} ${(by - 4.2).toFixed(2)} ${(bx + 8.6).toFixed(2)} ${(by - 3.0).toFixed(2)} ${(bx + 7.8).toFixed(2)} ${(by + 0.8).toFixed(2)} C${(bx + 7.2).toFixed(2)} ${(by + 3.6).toFixed(2)} ${(bx + 2.2).toFixed(2)} ${(by + 2.8).toFixed(2)} ${bx.toFixed(2)} ${(by + 0.8).toFixed(2)} Z" fill="${bowF}" stroke="${bowS}" stroke-width="0.55"/><circle cx="${bx.toFixed(2)}" cy="${(by + 0.3).toFixed(2)}" r="1.95" fill="${bowF}" stroke="${bowS}" stroke-width="0.55"/><path d="M${(bx - 5.4).toFixed(2)} ${(by - 0.9).toFixed(2)} Q${(bx - 3.2).toFixed(2)} ${(by - 1.6).toFixed(2)} ${(bx - 1.8).toFixed(2)} ${(by - 0.4).toFixed(2)} M${(bx + 1.8).toFixed(2)} ${(by - 0.4).toFixed(2)} Q${(bx + 3.2).toFixed(2)} ${(by - 1.6).toFixed(2)} ${(bx + 5.4).toFixed(2)} ${(by - 0.9).toFixed(2)}" fill="none" opacity="0.55" stroke="#fff" stroke-linecap="round" stroke-width="0.75"/></g>`
  } else if (cfg.topper === 'updo') {
    const tieF = acc.hasCustomTopperColor ? '#f43f5e' : hatF
    const tieS = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow
    top = `<ellipse cx="22" cy="${py(-6.8)}" rx="${(6.5 * s).toFixed(2)}" ry="5.4" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.58"/><path d="M${px(-3.4)} ${py(-8.6)} Q22 ${py(-10.8)} ${px(3.6)} ${py(-8.0)}" fill="none" opacity="0.52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><path d="M${px(-5.4)} ${py(-2.4)} Q22 ${py(-0.8)} ${px(5.4)} ${py(-2.4)}" fill="none" stroke="${tieF}" stroke-linecap="round" stroke-width="2.1"/><path d="M${px(-5.4)} ${py(-2.4)} Q22 ${py(-0.8)} ${px(5.4)} ${py(-2.4)}" fill="none" opacity="0.35" stroke="${tieS}" stroke-linecap="round" stroke-width="0.65"/><circle cx="${px(4.8)}" cy="${py(-2.8)}" r="1.15" fill="${gF}" stroke="#92400e" stroke-width="0.35"/><path d="M${px(-13.2)} ${py(7.8)} C${px(-13.8)} ${py(0.8)} ${px(-8.4)} ${py(-3.6)} 22 ${py(-3.0)} C${px(8.4)} ${py(-3.6)} ${px(13.8)} ${py(0.8)} ${px(13.2)} ${py(7.8)} C${px(9.4)} ${py(3.8)} ${px(4.4)} ${py(2.2)} 22 ${py(1.4)} C${px(-4.4)} ${py(2.2)} ${px(-9.4)} ${py(3.8)} ${px(-13.2)} ${py(7.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${px(-8.8)} ${py(1.2)} Q${px(-4.2)} ${py(-1.8)} ${px(-0.8)} ${py(-0.6)} M${px(0.8)} ${py(-0.6)} Q${px(4.2)} ${py(-1.8)} ${px(8.8)} ${py(1.2)}" fill="none" opacity="0.48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"/>`
  } else if (cfg.topper === 'beanie') {
    top = `<circle cx="22" cy="${py(-7.4)}" r="2.8" fill="${acc.hatStripe}" stroke="${acc.hatShadow}" stroke-width="0.5"/><path d="M${px(-12.2)} ${py(4.2)} C${px(-11.8)} ${py(-4.6)} ${px(-5.2)} ${py(-7.4)} ${px(0)} ${py(-7.4)} C${px(5.2)} ${py(-7.4)} ${px(11.8)} ${py(-4.6)} ${px(12.2)} ${py(4.2)} Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.55"/><rect x="${(22 - 12.9 * s).toFixed(2)}" y="${(cy + 1.8).toFixed(2)}" width="${(25.8 * s).toFixed(2)}" height="3.6" rx="1.7" fill="${acc.hatShadow}"/>`
  } else if (cfg.topper === 'beret') {
    top = `<g transform="rotate(-9 22 ${py(1)})"><path d="M${px(-1.2)} ${py(-6.8)} Q${px(-2)} ${py(-9.2)} ${px(-0.2)} ${py(-9.4)}" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="1.6"/><path d="M${px(-13.8)} ${py(2.2)} C${px(-16.2)} ${py(-4.2)} ${px(-7.4)} ${py(-8.2)} ${px(2.2)} ${py(-7.6)} C${px(11.4)} ${py(-7)} ${px(16.6)} ${py(-2.4)} ${px(13.8)} ${py(3.2)} Q${px(0)} ${py(4.4)} ${px(-13.8)} ${py(2.2)} Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.6"/><path d="M${px(-11.4)} ${py(2.4)} Q${px(0)} ${py(4.6)} ${px(11.4)} ${py(2.8)}" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="2"/><path d="M${px(-8.4)} ${py(-3.4)} Q${px(-0.6)} ${py(-6.2)} ${px(7.4)} ${py(-3.8)}" fill="none" opacity="0.42" stroke="${acc.hatLit}" stroke-linecap="round" stroke-width="1.45"/></g>`
  } else if (cfg.topper === 'cowboy') {
    const cbFill = acc.hasCustomTopperColor ? hatF : lF
    const cbStroke = acc.hasCustomTopperColor ? acc.hatShadow : '#3b200d'
    top = `<path d="M${px(-18.2)} ${py(-0.8)} C${px(-16.4)} ${py(4.6)} ${px(-7.6)} ${py(5.4)} ${px(0)} ${py(4.8)} C${px(7.6)} ${py(5.4)} ${px(16.4)} ${py(4.6)} ${px(18.2)} ${py(-0.8)} C${px(15.2)} ${py(2)} ${px(8.2)} ${py(2.6)} ${px(0)} ${py(2.2)} C${px(-8.2)} ${py(2.6)} ${px(-15.2)} ${py(2)} ${px(-18.2)} ${py(-0.8)} Z" fill="${cbFill}" stroke="${cbStroke}" stroke-width="0.6"/><path d="M${px(-10.2)} ${py(2.4)} C${px(-10.4)} ${py(-3.2)} ${px(-8.4)} ${py(-8.6)} ${px(-4.4)} ${py(-8.8)} C${px(-1.8)} ${py(-8.8)} ${px(-1.2)} ${py(-6.8)} ${px(0)} ${py(-6.8)} C${px(1.2)} ${py(-6.8)} ${px(1.8)} ${py(-8.8)} ${px(4.4)} ${py(-8.8)} C${px(8.4)} ${py(-8.6)} ${px(10.4)} ${py(-3.2)} ${px(10.2)} ${py(2.4)} Q${px(0)} ${py(3.8)} ${px(-10.2)} ${py(2.4)} Z" fill="${cbFill}" stroke="${cbStroke}" stroke-width="0.6"/><path d="M${px(-10.1)} ${py(0.4)} Q${px(0)} ${py(2.2)} ${px(10.1)} ${py(0.4)} L${px(10.2)} ${py(2.4)} Q${px(0)} ${py(4)} ${px(-10.2)} ${py(2.4)} Z" fill="#2b190d"/><rect x="20.6" y="${(cy + 0.9).toFixed(2)}" width="2.8" height="2.1" rx="0.45" fill="${gF}"/>`
  } else if (cfg.topper === 'cap') {
    top = `<circle cx="22" cy="${py(-7.4)}" r="1.3" fill="${acc.hatShadow}"/><path d="M${px(-12.6)} ${py(3.4)} C${px(-12.4)} ${py(-4.8)} ${px(-5.8)} ${py(-7.4)} ${px(0)} ${py(-7.4)} C${px(5.8)} ${py(-7.4)} ${px(12.4)} ${py(-4.8)} ${px(12.6)} ${py(3.4)} Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.55"/><path d="M${px(-12.4)} ${py(2.6)} Q${px(0)} ${py(0.6)} ${px(14.8)} ${py(3.6)} C${px(16.6)} ${py(4.4)} ${px(15.6)} ${py(6.4)} ${px(11.6)} ${py(6.2)} Q${px(-1)} ${py(4.2)} ${px(-12.4)} ${py(4.2)} Z" fill="${acc.hatShadow}" stroke="${acc.hatLit}" stroke-width="0.35"/>`
  } else if (cfg.topper === 'crown') {
    const crFill = acc.hasCustomTopperColor ? hatF : gF
    const crStroke = acc.hasCustomTopperColor ? acc.hatShadow : '#92400e'
    const crBand = acc.hasCustomTopperColor ? acc.hatShadow : '#d97706'
    top = `<path d="M${px(-10.2)} ${py(2.8)} L${px(-11.4)} ${py(-6.8)} L${px(-5)} ${py(-1.8)} L${px(0)} ${py(-9.2)} L${px(5)} ${py(-1.8)} L${px(11.4)} ${py(-6.8)} L${px(10.2)} ${py(2.8)} Q${px(0)} ${py(4.6)} ${px(-10.2)} ${py(2.8)} Z" fill="${crFill}" stroke="${crStroke}" stroke-width="0.65"/><path d="M${px(-10.2)} ${py(1)} Q${px(0)} ${py(2.8)} ${px(10.2)} ${py(1)} L${px(10.2)} ${py(2.8)} Q${px(0)} ${py(4.6)} ${px(-10.2)} ${py(2.8)} Z" fill="${crBand}" opacity="0.55"/><circle cx="22" cy="${py(-9.4)}" r="1.25" fill="#fef08a" stroke="${crStroke}" stroke-width="0.4"/><circle cx="${px(-11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${crStroke}" stroke-width="0.4"/><circle cx="${px(11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${crStroke}" stroke-width="0.4"/><circle cx="22" cy="${py(-0.2)}" r="1.45" fill="#ef4444"/><circle cx="${px(-5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/><circle cx="${px(5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/>`
  } else if (cfg.topper === 'tophat') {
    const thBrim = acc.hasCustomTopperColor ? acc.hatShadow : '#171b24'
    const thBody = acc.hasCustomTopperColor ? hatF : '#232938'
    const thRibbon = acc.hasCustomTopperColor ? acc.hatStripe : hatF
    top = `<g transform="rotate(-6 22 ${py(1.2)})"><ellipse cx="22" cy="${py(2.2)}" rx="${(13.8 * s).toFixed(2)}" ry="2.8" fill="${thBrim}" stroke="rgba(255,255,255,0.22)" stroke-width="0.55"/><path d="M${px(-8.4)} ${py(1.8)} L${px(-9.8)} ${py(-10.6)} Q${px(0)} ${py(-12.2)} ${px(9.8)} ${py(-10.6)} L${px(8.4)} ${py(1.8)} Q${px(0)} ${py(3.4)} ${px(-8.4)} ${py(1.8)} Z" fill="${thBody}" stroke="rgba(255,255,255,0.18)" stroke-width="0.55"/><path d="M${px(-8.7)} ${py(-1.2)} Q${px(0)} ${py(0.6)} ${px(8.7)} ${py(-1.2)} L${px(8.4)} ${py(1.6)} Q${px(0)} ${py(3.2)} ${px(-8.4)} ${py(1.6)} Z" fill="${thRibbon}"/><rect x="20.6" y="${(cy - 0.1).toFixed(2)}" width="2.8" height="2.2" rx="0.45" fill="${gF}"/><path d="M${px(-5.2)} ${py(-9.8)} L${px(-4.6)} ${py(-1.8)}" opacity="0.34" stroke="#fff" stroke-linecap="round" stroke-width="1.45"/></g>`
  } else if (cfg.topper === 'wizard') {
    const wzBrim = acc.hasCustomTopperColor ? acc.hatShadow : '#2e235c'
    const wzBody = acc.hasCustomTopperColor ? hatF : '#3b2d75'
    const wzStroke = acc.hasCustomTopperColor ? acc.hatLit : '#5b4ba3'
    top = `<ellipse cx="22" cy="${py(2.2)}" rx="${(16.2 * s).toFixed(2)}" ry="3.1" fill="${wzBrim}" stroke="${wzStroke}" stroke-width="0.6"/><path d="M${px(-10.2)} ${py(1.8)} C${px(-9)} ${py(-5)} ${px(-3.6)} ${py(-10.8)} ${px(4.8)} ${py(-12.2)} C${px(9.4)} ${py(-12.8)} ${px(11.6)} ${py(-9.4)} ${px(8.6)} ${py(-8.6)} C${px(5.4)} ${py(-8.4)} ${px(7.4)} ${py(-3.2)} ${px(10.2)} ${py(1.8)} Q${px(0)} ${py(3.8)} ${px(-10.2)} ${py(1.8)} Z" fill="${wzBody}" stroke="${wzStroke}" stroke-width="0.6"/><path d="M${px(-9.8)} ${py(-0.2)} Q${px(0)} ${py(1.8)} ${px(9.8)} ${py(-0.2)} L${px(10.2)} ${py(1.8)} Q${px(0)} ${py(3.6)} ${px(-10.2)} ${py(1.8)} Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/><path d="M22 ${py(-6.2)} L22.8 ${py(-4.2)} L24.8 ${py(-3.4)} L22.8 ${py(-2.6)} L22 ${py(-0.6)} L21.2 ${py(-2.6)} L19.2 ${py(-3.4)} L21.2 ${py(-4.2)} Z" fill="${gF}"/>`
  } else if (cfg.topper === 'sprout') {
    const stStroke = acc.hasCustomTopperColor ? acc.hatShadow : '#15803d'
    const lf1 = acc.hasCustomTopperColor ? acc.hatLit : '#4ade80'
    const lf2 = acc.hasCustomTopperColor ? acc.hatMid : '#22c55e'
    top = `<path d="M22 ${py(1.8)} Q21.8 ${py(-3.4)} 23 ${py(-6)}" fill="none" stroke="${stStroke}" stroke-linecap="round" stroke-width="1.6"/><path d="M22.2 ${py(-4)} C17.8 ${py(-8.8)} 13 ${py(-6.2)} 16 ${py(-2.8)} C18 ${py(-1.6)} 20.6 ${py(-2.4)} 22.2 ${py(-4)} Z" fill="${lf1}" stroke="${stStroke}" stroke-width="0.55"/><path d="M22.8 ${py(-4.8)} C27.2 ${py(-9.4)} 31.8 ${py(-6.2)} 28.4 ${py(-3)} C26.4 ${py(-2)} 24 ${py(-3)} 22.8 ${py(-4.8)} Z" fill="${lf2}" stroke="${stStroke}" stroke-width="0.55"/>`
  } else if (cfg.topper === 'halo') {
    const hlGlow = acc.hasCustomTopperColor ? acc.hatLit : '#fde047'
    const hlRing = acc.hasCustomTopperColor ? hatF : gF
    top = `<ellipse cx="22" cy="${py(-5.2)}" rx="${(10.2 * s).toFixed(2)}" ry="2.8" fill="none" opacity="0.35" stroke="${hlGlow}" stroke-width="3.6"/><ellipse cx="22" cy="${py(-5.2)}" rx="${(10.2 * s).toFixed(2)}" ry="2.8" fill="none" stroke="${hlRing}" stroke-width="1.7"/>`
  } else if (cfg.topper && cfg.topper !== 'cat-ears') {
    const packItem = resolvePackItem('topper', cfg.topper)
    if (packItem) {
      const res = packItem.draw(anchors, p, acc)
      if (res.back) backTop += res.back
      if (res.front) top = res.front
    }
  }

  let nk = ''
  if (cfg.neck === 'bowtie') {
    nk = `<path d="M22 ${chin.toFixed(1)} L14 ${(chin - 3.5).toFixed(1)} Q13 ${chin.toFixed(1)} 14 ${(chin + 3.5).toFixed(1)} Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><path d="M22 ${chin.toFixed(1)} L30 ${(chin - 3.5).toFixed(1)} Q31 ${chin.toFixed(1)} 30 ${(chin + 3.5).toFixed(1)} Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><rect x="20.3" y="${(chin - 1.8).toFixed(1)}" width="3.4" height="3.6" rx="1.3" fill="${acc.neckShadow}"/>`
  } else if (cfg.neck === 'scarf') {
    nk = `<path d="M${(22 - side * 0.68).toFixed(1)} ${(chin - 3.4).toFixed(1)} Q22 ${(chin + 0.8).toFixed(1)} ${(22 + side * 0.68).toFixed(1)} ${(chin - 3.4).toFixed(1)} Q${(22 + side * 0.72).toFixed(1)} ${(chin + 0.6).toFixed(1)} ${(22 + side * 0.56).toFixed(1)} ${(chin + 2).toFixed(1)} Q22 ${(chin + 4.4).toFixed(1)} ${(22 - side * 0.56).toFixed(1)} ${(chin + 2).toFixed(1)} Q${(22 - side * 0.72).toFixed(1)} ${(chin + 0.6).toFixed(1)} ${(22 - side * 0.68).toFixed(1)} ${(chin - 3.4).toFixed(1)} Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><path d="M25 ${(chin + 0.8).toFixed(1)} L29.8 ${(chin + 0.2).toFixed(1)} L31.2 ${(chin + 7.2).toFixed(1)} Q28.2 ${(chin + 7.8).toFixed(1)} 25.8 ${(chin + 6.8).toFixed(1)} Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><line x1="26.2" x2="30.3" y1="${(chin + 4.6).toFixed(1)}" y2="${(chin + 4.4).toFixed(1)}" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="1.15"/>`
  } else if (cfg.neck === 'tie') {
    nk = `<path d="M16 ${(chin - 2.6).toFixed(1)} L21.6 ${(chin - 0.6).toFixed(1)} L18.2 ${(chin + 1.6).toFixed(1)} Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.45"/><path d="M28 ${(chin - 2.6).toFixed(1)} L22.4 ${(chin - 0.6).toFixed(1)} L25.8 ${(chin + 1.6).toFixed(1)} Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.45"/><path d="M20.4 ${(chin + 0.4).toFixed(1)} L23.6 ${(chin + 0.4).toFixed(1)} L25.4 ${(chin + 9.2).toFixed(1)} L22 ${(chin + 12.2).toFixed(1)} L18.6 ${(chin + 9.2).toFixed(1)} Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><line x1="20.2" x2="24.1" y1="${(chin + 4.2).toFixed(1)}" y2="${(chin + 3).toFixed(1)}" opacity="0.62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="0.95"/><line x1="19.5" x2="24.6" y1="${(chin + 7.4).toFixed(1)}" y2="${(chin + 6).toFixed(1)}" opacity="0.62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="0.95"/><path d="M19.8 ${(chin - 1.4).toFixed(1)} L24.2 ${(chin - 1.4).toFixed(1)} L23.3 ${(chin + 1.4).toFixed(1)} L20.7 ${(chin + 1.4).toFixed(1)} Z" fill="${acc.neckShadow}"/>`
  } else if (cfg.neck === 'headphones') {
    const cupFill = acc.hasCustomNeckColor ? nkF : '#1f2430'
    const cupRing = acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8'
    const cupIn = acc.hasCustomNeckColor ? acc.neckShadow : '#475569'
    nk = `<rect x="${(22 - side - 3.8).toFixed(1)}" y="${(m.earY - 5.7).toFixed(1)}" width="5.2" height="11.4" rx="3.1" fill="${cupFill}" stroke="${cupRing}" stroke-width="1.1"/><rect x="${(22 - side - 2.6).toFixed(1)}" y="${(m.earY - 2.8).toFixed(1)}" width="2" height="5.6" rx="1.4" fill="${cupIn}"/><rect x="${(22 - side - 0.4).toFixed(1)}" y="${(m.earY - 4.3).toFixed(1)}" width="2" height="8.6" rx="1.6" fill="#334155"/><rect x="${(22 + side - 1.4).toFixed(1)}" y="${(m.earY - 5.7).toFixed(1)}" width="5.2" height="11.4" rx="3.1" fill="${cupFill}" stroke="${cupRing}" stroke-width="1.1"/><rect x="${(22 + side + 0.6).toFixed(1)}" y="${(m.earY - 2.8).toFixed(1)}" width="2" height="5.6" rx="1.4" fill="${cupIn}"/><rect x="${(22 + side - 1.6).toFixed(1)}" y="${(m.earY - 4.3).toFixed(1)}" width="2" height="8.6" rx="1.6" fill="#334155"/>`
  } else if (cfg.neck === 'bandana') {
    nk = `<path d="M${(22 - side * 0.62).toFixed(1)} ${(chin - 2.8).toFixed(1)} Q22 ${(chin + 0.4).toFixed(1)} ${(22 + side * 0.62).toFixed(1)} ${(chin - 2.8).toFixed(1)} L22 ${(chin + 6.4).toFixed(1)} Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><circle cx="22" cy="${(chin + 1.6).toFixed(1)}" r="0.85" fill="${acc.neckStripe}" opacity="0.82"/><circle cx="19.3" cy="${(chin + 0.6).toFixed(1)}" r="0.65" fill="${acc.neckStripe}" opacity="0.82"/><circle cx="24.7" cy="${(chin + 0.6).toFixed(1)}" r="0.65" fill="${acc.neckStripe}" opacity="0.82"/>`
  } else if (cfg.neck === 'pearls') {
    const pFill = acc.hasCustomNeckColor ? nkF : prF
    const pStroke = acc.hasCustomNeckColor ? acc.neckShadow : '#94a3b8'
    const span = side * 0.62
    const pts: Array<[number, number]> = [[-1.0, 1.42], [-0.68, 1.62], [-0.35, 1.82], [0, 2.02], [0.35, 1.82], [0.68, 1.62], [1.0, 1.42]]
    const beads = pts
      .map(([u, r]) => {
        const cx = 22 + u * span
        const cyP = chin - 2.2 + (1 - u * u) * 3.5
        return `<circle cx="${cx.toFixed(2)}" cy="${cyP.toFixed(2)}" r="${r.toFixed(2)}" fill="${pFill}" stroke="${pStroke}" stroke-width="0.45"/><circle cx="${(cx - r * 0.32).toFixed(2)}" cy="${(cyP - r * 0.34).toFixed(2)}" r="${(r * 0.28).toFixed(2)}" fill="#fff" opacity="0.9"/>`
      })
      .join('')
    nk = `<path d="M${(22 - span).toFixed(2)} ${(chin - 2.2).toFixed(2)} Q22 ${(chin + 4.6).toFixed(2)} ${(22 + span).toFixed(2)} ${(chin - 2.2).toFixed(2)}" fill="none" stroke="${pStroke}" stroke-width="0.6" opacity="0.55"/>${beads}`
  } else if (cfg.neck === 'star-necklace') {
    const chCol = acc.hasCustomNeckColor ? acc.neckMid : '#f59e0b'
    const stFill = acc.hasCustomNeckColor ? nkF : gF
    const stStroke = acc.hasCustomNeckColor ? acc.neckShadow : '#92400e'
    const span = side * 0.58
    const scy = chin + 4.3
    const sPts: string[] = []
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2
      const r = i % 2 === 0 ? 3.65 : 1.65
      sPts.push(`${(22 + Math.cos(a) * r).toFixed(2)} ${(scy + Math.sin(a) * r).toFixed(2)}`)
    }
    nk = `<path d="M${(22 - span).toFixed(2)} ${(chin - 2.4).toFixed(2)} Q22 ${(chin + 4.8).toFixed(2)} ${(22 + span).toFixed(2)} ${(chin - 2.4).toFixed(2)}" fill="none" stroke="${chCol}" stroke-linecap="round" stroke-width="1.15"/><circle cx="22" cy="${(chin + 1.3).toFixed(2)}" r="0.85" fill="none" stroke="${chCol}" stroke-width="0.7"/><path d="M${sPts[0]}L${sPts.slice(1).join('L')}Z" fill="${stFill}" stroke="${stStroke}" stroke-linejoin="round" stroke-width="0.5"/><circle cx="21.1" cy="${(scy - 0.9).toFixed(2)}" r="0.62" fill="#fff" opacity="0.88"/>`
  } else if (cfg.neck) {
    const packItem = resolvePackItem('neck', cfg.neck)
    if (packItem) {
      const res = packItem.draw(anchors, p, acc)
      if (res.back) backHp += res.back
      if (res.front) nk = res.front
    }
  }

  return {
    back:
      wrapScale(backHp, nkXf) +
      wrapScale(backTop, topXf) +
      wrapScale(backGl, glXf) +
      wrapScale(backFlair, cfg.flair === 'sparkle' ? spXf : flXf),
    flair: flairCustomScaled ? flair : wrapScale(flair, cfg.flair === 'sparkle' ? spXf : flXf),
    glasses: wrapScale(gl, glXf),
    topper: wrapScale(top, topXf),
    neck: wrapScale(nk, nkXf)
  }
}
