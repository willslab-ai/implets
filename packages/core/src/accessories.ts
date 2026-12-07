import { isFacialHair, isHairTopper } from './palette.js'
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

const coord = (value: number) => value.toFixed(2)
const coarseCoord = (value: number) => value.toFixed(1)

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

  const wiseHair = cfg.topperWisdom && isHairTopper(cfg.topper)
  const wiseFlair = cfg.flairWisdom && isFacialHair(cfg.flair)
  const hF = `url(#${wiseHair ? 'hw' : 'hr'}-${uid})`
  const hatF = `url(#ht-${uid})`
  const glF = `url(#gl-${uid})`
  const nkF = `url(#nk-${uid})`
  const flF = `url(#${wiseFlair ? 'fw' : 'fl'}-${uid})`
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
    backHp = `<path d="M${coarseCoord(22 - side - 1.2)} ${coarseCoord(m.earY - 1)} C${coarseCoord(22 - side - 2)} ${coarseCoord(cy - 7.4)} ${coarseCoord(22 + side + 2)} ${coarseCoord(cy - 7.4)} ${coarseCoord(22 + side + 1.2)} ${coarseCoord(m.earY - 1)}" fill="none" stroke="${band}" stroke-linecap="round" stroke-width="3.5"/><path d="M${coarseCoord(22 - side * 0.55)} ${coarseCoord(cy - 4.1)} Q22 ${coarseCoord(cy - 6.8)} ${coarseCoord(22 + side * 0.55)} ${coarseCoord(cy - 4.1)}" fill="none" opacity="0.7" stroke="${bandHi}" stroke-linecap="round" stroke-width="1.15"/>`
  }

  if (cfg.topper === 'bob') {
    backTop += `<path d="M22 ${coarseCoord(cy - 4.2)} C${coarseCoord(22 - side * 0.86)} ${coarseCoord(cy - 4.2)} ${coarseCoord(22 - side - 2.6)} ${coarseCoord(cy + 4.4)} ${coarseCoord(22 - side - 2.5)} ${coarseCoord(m.earY + 3)} C${coarseCoord(22 - side - 2.3)} ${coarseCoord(chin - 3.2)} ${coarseCoord(22 - side + 0.8)} ${coarseCoord(chin + 0.4)} ${coarseCoord(22 - side + 4.4)} ${coarseCoord(chin - 0.8)} L${coarseCoord(22 + side - 4.4)} ${coarseCoord(chin - 0.8)} C${coarseCoord(22 + side - 0.8)} ${coarseCoord(chin + 0.4)} ${coarseCoord(22 + side + 2.3)} ${coarseCoord(chin - 3.2)} ${coarseCoord(22 + side + 2.5)} ${coarseCoord(m.earY + 3)} C${coarseCoord(22 + side + 2.6)} ${coarseCoord(cy + 4.4)} ${coarseCoord(22 + side * 0.86)} ${coarseCoord(cy - 4.2)} 22 ${coarseCoord(cy - 4.2)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width="0.6"/>`
  }
  if (cfg.topper === 'pigtails') {
    backTop += `<path d="M${coarseCoord(22 - side * 0.72)} ${coarseCoord(cy + 2.6)} C${coarseCoord(22 - side - 5.4)} ${coarseCoord(cy + 0.8)} ${coarseCoord(22 - side - 7.6)} ${coarseCoord(m.earY + 3.6)} ${coarseCoord(22 - side - 4.4)} ${coarseCoord(m.earY + 8.6)} C${coarseCoord(22 - side - 2.4)} ${coarseCoord(m.earY + 10.2)} ${coarseCoord(22 - side + 0.6)} ${coarseCoord(m.earY + 7.2)} ${coarseCoord(22 - side - 0.2)} ${coarseCoord(m.earY + 3.6)} C${coarseCoord(22 - side * 0.7)} ${coarseCoord(cy + 6.4)} ${coarseCoord(22 - side * 0.62)} ${coarseCoord(cy + 5)} ${coarseCoord(22 - side * 0.72)} ${coarseCoord(cy + 2.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path d="M${coarseCoord(22 + side * 0.72)} ${coarseCoord(cy + 2.6)} C${coarseCoord(22 + side + 5.4)} ${coarseCoord(cy + 0.8)} ${coarseCoord(22 + side + 7.6)} ${coarseCoord(m.earY + 3.6)} ${coarseCoord(22 + side + 4.4)} ${coarseCoord(m.earY + 8.6)} C${coarseCoord(22 + side + 2.4)} ${coarseCoord(m.earY + 10.2)} ${coarseCoord(22 + side - 0.6)} ${coarseCoord(m.earY + 7.2)} ${coarseCoord(22 + side + 0.2)} ${coarseCoord(m.earY + 3.6)} C${coarseCoord(22 + side * 0.7)} ${coarseCoord(cy + 6.4)} ${coarseCoord(22 + side * 0.62)} ${coarseCoord(cy + 5)} ${coarseCoord(22 + side * 0.72)} ${coarseCoord(cy + 2.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><ellipse cx="${coarseCoord(22 - side * 0.84)}" cy="${coarseCoord(cy + 3.6)}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.4" transform="rotate(-25 ${coarseCoord(22 - side * 0.84)} ${coarseCoord(cy + 3.6)})"/><ellipse cx="${coarseCoord(22 + side * 0.84)}" cy="${coarseCoord(cy + 3.6)}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.4" transform="rotate(25 ${coarseCoord(22 + side * 0.84)} ${coarseCoord(cy + 3.6)})"/>`
  }
  if (cfg.topper === 'ponytail') {
    backTop += `<path d="M${coarseCoord(22 + 6.4 * s)} ${coarseCoord(cy + 0.4)} C${coarseCoord(22 + 15.6 * s)} ${coarseCoord(cy - 5.2)} ${coarseCoord(22 + side + 7.6)} ${coarseCoord(cy + 5.6)} ${coarseCoord(22 + side + 3.8)} ${coarseCoord(m.earY + 8.6)} C${coarseCoord(22 + side + 1.2)} ${coarseCoord(m.earY + 9.4)} ${coarseCoord(22 + side + 0.2)} ${coarseCoord(m.earY + 4.8)} ${coarseCoord(22 + side + 1.4)} ${coarseCoord(m.earY + 0.2)} C${coarseCoord(22 + 10.6 * s)} ${coarseCoord(cy + 1.6)} ${coarseCoord(22 + 8.4 * s)} ${coarseCoord(cy + 2.6)} ${coarseCoord(22 + 6.4 * s)} ${coarseCoord(cy + 2.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><ellipse cx="${coarseCoord(22 + 7.8 * s)}" cy="${coarseCoord(cy + 1)}" rx="2.5" ry="1.6" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.4" transform="rotate(30 ${coarseCoord(22 + 7.8 * s)} ${coarseCoord(cy + 1)})"/>`
  }
  if (cfg.topper === 'bow-hair') {
    backTop += `<path d="M22 ${coarseCoord(cy - 3.6)} C${coarseCoord(22 - side * 0.92)} ${coarseCoord(cy - 3.6)} ${coarseCoord(22 - side - 2.2)} ${coarseCoord(cy + 4.2)} ${coarseCoord(22 - side - 1.8)} ${coarseCoord(m.earY + 4.4)} C${coarseCoord(22 - side - 1.0)} ${coarseCoord(m.earY + 8.2)} ${coarseCoord(22 - side + 3.2)} ${coarseCoord(m.earY + 7.6)} ${coarseCoord(22 - side + 5.0)} ${coarseCoord(m.earY + 4.8)} L${coarseCoord(22 + side - 5.0)} ${coarseCoord(m.earY + 4.8)} C${coarseCoord(22 + side - 3.2)} ${coarseCoord(m.earY + 7.6)} ${coarseCoord(22 + side + 1.0)} ${coarseCoord(m.earY + 8.2)} ${coarseCoord(22 + side + 1.8)} ${coarseCoord(m.earY + 4.4)} C${coarseCoord(22 + side + 2.2)} ${coarseCoord(cy + 4.2)} ${coarseCoord(22 + side * 0.92)} ${coarseCoord(cy - 3.6)} 22 ${coarseCoord(cy - 3.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width="0.58"/>`
  }
  if (cfg.topper === 'updo') {
    backTop += `<path d="M22 ${coarseCoord(cy - 3.2)} C${coarseCoord(22 - side * 0.84)} ${coarseCoord(cy - 3.0)} ${coarseCoord(22 - side - 0.9)} ${coarseCoord(cy + 3.8)} ${coarseCoord(22 - side + 0.6)} ${coarseCoord(cy + 8.4)} L${coarseCoord(22 + side - 0.6)} ${coarseCoord(cy + 8.4)} C${coarseCoord(22 + side + 0.9)} ${coarseCoord(cy + 3.8)} ${coarseCoord(22 + side * 0.84)} ${coarseCoord(cy - 3.0)} 22 ${coarseCoord(cy - 3.2)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/>`
  }
  if (cfg.topper === 'cat-ears') {
    const earL = acc.hasCustomTopperColor ? acc.hatMid : p.mid
    const earR = acc.hasCustomTopperColor ? acc.hatShadow : p.shadow
    backTop += `<path d="M${coarseCoord(22 - 10.8 * s)} ${coarseCoord(cy + 5.8)} L${coarseCoord(22 - 12 * s)} ${coarseCoord(cy - 5.2)} Q${coarseCoord(22 - 11.8 * s)} ${coarseCoord(cy - 6.8)} ${coarseCoord(22 - 10.2 * s)} ${coarseCoord(cy - 5.8)} L${coarseCoord(22 - 2.8 * s)} ${coarseCoord(cy + 0.8)} Z" fill="${earL}" stroke="${p.edgeStroke}" stroke-width="0.75"/><path d="M${coarseCoord(22 - 9.8 * s)} ${coarseCoord(cy + 3.4)} L${coarseCoord(22 - 10.5 * s)} ${coarseCoord(cy - 3.2)} L${coarseCoord(22 - 5 * s)} ${coarseCoord(cy + 1)} Z" fill="${acc.innerEar}"/><path d="M${coarseCoord(22 + 10.8 * s)} ${coarseCoord(cy + 5.8)} L${coarseCoord(22 + 12 * s)} ${coarseCoord(cy - 5.2)} Q${coarseCoord(22 + 11.8 * s)} ${coarseCoord(cy - 6.8)} ${coarseCoord(22 + 10.2 * s)} ${coarseCoord(cy - 5.8)} L${coarseCoord(22 + 2.8 * s)} ${coarseCoord(cy + 0.8)} Z" fill="${earR}" stroke="${p.edgeStroke}" stroke-width="0.75"/><path d="M${coarseCoord(22 + 9.8 * s)} ${coarseCoord(cy + 3.4)} L${coarseCoord(22 + 10.5 * s)} ${coarseCoord(cy - 3.2)} L${coarseCoord(22 + 5 * s)} ${coarseCoord(cy + 1)} Z" fill="${acc.innerEar}"/>`
  }

  let flair = ''
  let flairCustomScaled = false

  if (cfg.flair === 'freckles') {
    flair = `<g fill="${acc.freckle}" opacity="${acc.hasCustomFlairColor ? 0.78 : 1}"><circle cx="${coord(22 - sep - 3.2)}" cy="${coord(cheekY - 0.3)}" r="0.95"/><circle cx="${coord(22 - sep - 1.1)}" cy="${coord(cheekY + 0.7)}" r="0.85"/><circle cx="${coord(22 - sep - 4.1)}" cy="${coord(cheekY + 1.4)}" r="0.78"/><circle cx="${coord(22 + sep + 3.2)}" cy="${coord(cheekY - 0.3)}" r="0.95"/><circle cx="${coord(22 + sep + 1.1)}" cy="${coord(cheekY + 0.7)}" r="0.85"/><circle cx="${coord(22 + sep + 4.1)}" cy="${coord(cheekY + 1.4)}" r="0.78"/></g>`
  } else if (cfg.flair === 'blush') {
    const bFill = acc.hasCustomFlairColor ? acc.flairMid : '#fb7185'
    const bHi = acc.hasCustomFlairColor ? acc.flairLit : '#ffe4e6'
    const blx = 22 - sep - 2.6
    const brx = 22 + sep + 2.6
    const bly = cheekY + 0.2
    flair = `<g opacity="0.62"><ellipse cx="${coord(blx)}" cy="${coord(bly)}" rx="3.0" ry="1.65" fill="${bFill}"/><ellipse cx="${coord(brx)}" cy="${coord(bly)}" rx="3.0" ry="1.65" fill="${bFill}"/></g><g stroke="${bHi}" stroke-linecap="round" stroke-width="0.65" opacity="0.55"><line x1="${coord(blx - 1.0)}" y1="${coord(bly + 0.4)}" x2="${coord(blx - 0.2)}" y2="${coord(bly - 0.5)}"/><line x1="${coord(blx + 0.4)}" y1="${coord(bly + 0.5)}" x2="${coord(blx + 1.2)}" y2="${coord(bly - 0.4)}"/><line x1="${coord(brx - 1.2)}" y1="${coord(bly + 0.4)}" x2="${coord(brx - 0.4)}" y2="${coord(bly - 0.5)}"/><line x1="${coord(brx + 0.2)}" y1="${coord(bly + 0.5)}" x2="${coord(brx + 1.0)}" y2="${coord(bly - 0.4)}"/></g>`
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
      `<circle cx="${coord(ex)}" cy="${coord(ey - 0.8)}" r="1.15" fill="${ringCol}" stroke="${ringStr}" stroke-width="0.45"/><circle cx="${coord(ex)}" cy="${coord(ey + 1.2)}" r="1.45" fill="none" stroke="${ringCol}" stroke-width="0.85"/><path d="M${coord(ex)} ${coord(ey + 1.8)} C${coord(ex - 1.8)} ${coord(ey + 3.6)} ${coord(ex - 1.6)} ${coord(ey + 5.8)} ${coord(ex)} ${coord(ey + 6.0)} C${coord(ex + 1.6)} ${coord(ey + 5.8)} ${coord(ex + 1.8)} ${coord(ey + 3.6)} ${coord(ex)} ${coord(ey + 1.8)} Z" fill="${dropFill}" stroke="${ringStr}" stroke-width="0.45"/><circle cx="${coord(ex - 0.45)}" cy="${coord(ey + 3.8)}" r="0.45" fill="#fff" opacity="0.85"/>`
    flair = wrapScale(drawEar(elx), lXf) + wrapScale(drawEar(erx), rXf)
    flairCustomScaled = true
  } else if (cfg.flair === 'mustache') {
    const half = 'M0 .6 C-1.8 -2 -6 -1.4 -8 1 C-9.2 2.2 -10.6 1.2 -10.2 -.4 C-11.2 1.6 -9.8 4 -7.2 3.4 C-4.2 2.8 -1.4 2.6 0 1.8 Z'
    const curl = `<path d="${half}" fill="${flF}" stroke="${acc.flairShadow}" stroke-width=".5"/><path d="M-6.2 .6 Q-3.6 -.6 -1.4 .6" fill="none" opacity=".45" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".75"/>`
    flair = `<g transform="translate(22 ${coord(cheekY)})">${curl}<g transform="scale(-1 1)">${curl}</g></g>`
  } else if (cfg.flair === 'beard') {
    const bw = side * 0.78
    const topY = Math.min(chin - 5.1, Math.max(cheekY - 0.1, eyeY + 4.1))
    const botY = chin + 0.65
    flair = `<path d="M${coord(22 - bw)} ${coord(topY + 0.5)} C${coord(22 - bw * 1.02)} ${coord(topY + 4.8)} ${coord(22 - bw * 0.62)} ${coord(botY + 0.2)} 22 ${coord(botY + 0.45)} C${coord(22 + bw * 0.62)} ${coord(botY + 0.2)} ${coord(22 + bw * 1.02)} ${coord(topY + 4.8)} ${coord(22 + bw)} ${coord(topY + 0.5)} C${coord(22 + bw * 0.72)} ${coord(topY + 3.0)} ${coord(22 + bw * 0.38)} ${coord(topY + 3.0)} ${coord(22 + bw * 0.16)} ${coord(topY + 1.4)} Q22 ${coord(topY + 0.8)} ${coord(22 - bw * 0.16)} ${coord(topY + 1.4)} C${coord(22 - bw * 0.38)} ${coord(topY + 3.0)} ${coord(22 - bw * 0.72)} ${coord(topY + 3.0)} ${coord(22 - bw)} ${coord(topY + 0.5)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width=".45"/><path d="M17 ${botY - 1.3} Q20 ${botY} 23 ${botY - .55}" fill="none" stroke="${acc.flairLit}" stroke-width=".55" stroke-linecap="round"/>`
  } else if (cfg.flair === 'goatee') {
    const gTop = Math.min(chin - 4.4, Math.max(cheekY + 0.6, eyeY + 4.2))
    flair = `<path d="M22 ${coord(gTop + 0.2)} C20.1 ${coord(gTop - 1.1)} 17.6 ${coord(gTop - 0.4)} 16.9 ${coord(gTop + 1.1)} C18.3 ${coord(gTop + 1.7)} 20.5 ${coord(gTop + 1.3)} 22 ${coord(gTop + 0.9)} C23.5 ${coord(gTop + 1.3)} 25.7 ${coord(gTop + 1.7)} 27.1 ${coord(gTop + 1.1)} C26.4 ${coord(gTop - 0.4)} 23.9 ${coord(gTop - 1.1)} 22 ${coord(gTop + 0.2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.48"/><path d="M17.5 ${coord(chin - 2.2)} Q22 ${coord(chin - 0.3)} 26.5 ${coord(chin - 2.2)} C26.8 ${coord(chin + 1.1)} 24.7 ${coord(chin + 3.2)} 22 ${coord(chin + 3.6)} C19.3 ${coord(chin + 3.2)} 17.2 ${coord(chin + 1.1)} 17.5 ${coord(chin - 2.2)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.52"/><path d="M19.6 ${coord(chin - 0.3)} Q21.6 ${coord(chin + 1.8)} 22.8 ${coord(chin + 1.6)}" fill="none" opacity="0.46" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.85"/>`
  } else if (cfg.flair === 'long-beard') {
    const bw = side * 0.74
    const topY = Math.min(chin - 5.0, Math.max(cheekY - 0.2, eyeY + 3.8))
    const tipY = chin + 8.2
    flair = `<path d="M${coord(22 - bw)} ${coord(topY)} C${coord(22 - bw * 1.08)} ${coord(chin - 0.6)} ${coord(22 - bw * 0.74)} ${coord(chin + 4.8)} 19.6 ${coord(chin + 7.0)} Q21.5 ${coord(tipY + 0.5)} 22.9 ${coord(tipY)} C25.2 ${coord(chin + 6.8)} ${coord(22 + bw * 0.76)} ${coord(chin + 4.6)} ${coord(22 + bw * 1.06)} ${coord(chin - 0.6)} C${coord(22 + bw * 1.04)} ${coord(topY + 2.4)} ${coord(22 + bw)} ${coord(topY + 0.5)} ${coord(22 + bw)} ${coord(topY)} C${coord(22 + bw * 0.68)} ${coord(topY + 2.9)} ${coord(22 + bw * 0.32)} ${coord(topY + 2.8)} 22 ${coord(topY + 1.2)} C${coord(22 - bw * 0.32)} ${coord(topY + 2.8)} ${coord(22 - bw * 0.68)} ${coord(topY + 2.9)} ${coord(22 - bw)} ${coord(topY)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.55"/><path d="M${coord(22 - bw * 0.44)} ${coord(topY + 3.8)} Q${coord(22 - bw * 0.36)} ${coord(chin + 2.4)} 20.6 ${coord(chin + 5.6)} M${coord(22 + bw * 0.36)} ${coord(topY + 4.2)} Q${coord(22 + bw * 0.26)} ${coord(chin + 2.6)} 23.4 ${coord(chin + 5.4)}" fill="none" opacity="0.42" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.9"/><path d="M18.6 ${coord(topY + 3.4)} Q22 ${coord(topY + 5.2)} 25.4 ${coord(topY + 3.4)}" fill="none" opacity="0.45" stroke="${acc.flairShadow}" stroke-linecap="round" stroke-width="1.0"/>`
  } else if (cfg.flair === 'sideburns') {
    const sLx = 22 - side * 0.96
    const sRx = 22 + side * 0.96
    const ty = Math.max(cy + 4.2, m.earY - 5.2)
    const by = Math.min(chin - 1.0, m.earY + 7.6)
    const lXf = scaleAround(sLx + 2.2, m.earY + 1, fs)
    const rXf = scaleAround(sRx - 2.2, m.earY + 1, fs)
    function sideburn(x: number, inward: number): string {
      const edge = (offset: number) => coord(x + inward * offset)
      const outline = `M${edge(-.8)} ${coord(ty)} C${edge(-1.9)} ${coord(m.earY + 1)} ${edge(-1.4)} ${coord(by - 1.4)} ${edge(.2)} ${coord(by + .3)} Q${edge(3.2)} ${coord(by + 2.1)} ${edge(7)} ${coord(by - 1)} C${edge(5.4)} ${coord(by - 3.8)} ${edge(3.8)} ${coord(m.earY - .8)} ${edge(4)} ${coord(ty - .8)} Q${edge(1.4)} ${coord(ty - 1.9)} ${edge(-.8)} ${coord(ty)} Z`
      const shine = `M${edge(1.1)} ${coord(ty + 1.2)} Q${edge(1)} ${coord(m.earY + 2.4)} ${edge(4)} ${coord(by - 1.2)}`
      return `<path d="${outline}" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width="0.55"/><path d="${shine}" fill="none" opacity="0.55" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width="0.95"/>`
    }
    flair = wrapScale(sideburn(sLx, 1), lXf) + wrapScale(sideburn(sRx, -1), rXf)
    flairCustomScaled = true
  } else if (cfg.flair === 'sparkle') {
    const spFill = acc.hasCustomFlairColor ? acc.flairLit : acc.goldLit
    const spStroke = acc.hasCustomFlairColor ? acc.flairShadow : acc.goldShadow
    flair = `<g fill="${spFill}" stroke="${spStroke}" stroke-width="0.35"><path d="M${coarseCoord(22 + side + 1.2)} ${coarseCoord(cy + 2)} L${coarseCoord(22 + side + 2.1)} ${coarseCoord(cy + 4.4)} L${coarseCoord(22 + side + 4.5)} ${coarseCoord(cy + 5.3)} L${coarseCoord(22 + side + 2.1)} ${coarseCoord(cy + 6.2)} L${coarseCoord(22 + side + 1.2)} ${coarseCoord(cy + 8.6)} L${coarseCoord(22 + side + 0.3)} ${coarseCoord(cy + 6.2)} L${coarseCoord(22 + side - 2.1)} ${coarseCoord(cy + 5.3)} L${coarseCoord(22 + side + 0.3)} ${coarseCoord(cy + 4.4)} Z"/><circle cx="${coarseCoord(22 + side - 1.8)}" cy="${coarseCoord(cy + 1.6)}" r="0.95" stroke="none"/></g>`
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
      ? `<line x1="${coord(cx - r * 0.48)}" y1="${coord(eyeY - r * 0.42)}" x2="${coord(cx - r * 0.08)}" y2="${coord(eyeY - r * 0.02)}" stroke="#fff" stroke-linecap="round" stroke-width="0.9" opacity="0.32"/>`
      : ''
  const rFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#1e2432'
  const sFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#0e1118'
  const sRivet = acc.hasCustomGlassesColor ? acc.glassesLit : '#cbd5e1'
  if (cfg.glasses === 'round') {
    gl = `<circle cx="${coord(lx)}" cy="${coord(eyeY)}" r="${coord(lensR)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/><circle cx="${coord(rx)}" cy="${coord(eyeY)}" r="${coord(lensR)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/>${glint(lx, lensR)}${glint(rx, lensR)}<path d="M${coord(lx + lensR - 0.2)} ${coord(eyeY)} Q22 ${coord(eyeY - 1.3)} ${coord(rx - lensR + 0.2)} ${coord(eyeY)}" fill="none" stroke="${rFrame}" stroke-width="1.15"/>`
  } else if (cfg.glasses === 'shades') {
    gl = `<path d="M${coord(lx - lensR * 1.28)} ${coord(eyeY - lensR * 0.86)} Q${coord(lx)} ${coord(eyeY - lensR * 0.98)} ${coord(lx + lensR * 1.12)} ${coord(eyeY - lensR * 0.72)} C${coord(lx + lensR * 1.06)} ${coord(eyeY + lensR * 0.72)} ${coord(lx + lensR * 0.52)} ${coord(eyeY + lensR * 0.96)} ${coord(lx - lensR * 0.1)} ${coord(eyeY + lensR * 0.92)} C${coord(lx - lensR * 0.78)} ${coord(eyeY + lensR * 0.88)} ${coord(lx - lensR * 1.16)} ${coord(eyeY + lensR * 0.42)} ${coord(lx - lensR * 1.28)} ${coord(eyeY - lensR * 0.86)} Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.35"/><path d="M${coord(rx + lensR * 1.28)} ${coord(eyeY - lensR * 0.86)} Q${coord(rx)} ${coord(eyeY - lensR * 0.98)} ${coord(rx - lensR * 1.12)} ${coord(eyeY - lensR * 0.72)} C${coord(rx - lensR * 1.06)} ${coord(eyeY + lensR * 0.72)} ${coord(rx - lensR * 0.52)} ${coord(eyeY + lensR * 0.96)} ${coord(rx + lensR * 0.1)} ${coord(eyeY + lensR * 0.92)} C${coord(rx + lensR * 0.78)} ${coord(eyeY + lensR * 0.88)} ${coord(rx + lensR * 1.16)} ${coord(eyeY + lensR * 0.42)} ${coord(rx + lensR * 1.28)} ${coord(eyeY - lensR * 0.86)} Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.35"/>${glint(lx, lensR)}${glint(rx, lensR)}<path d="M${coord(lx + lensR * 0.96)} ${coord(eyeY - lensR * 0.66)} Q22 ${coord(eyeY - lensR * 0.92)} ${coord(rx - lensR * 0.96)} ${coord(eyeY - lensR * 0.66)}" fill="none" stroke="${sFrame}" stroke-linecap="round" stroke-width="1.85"/><ellipse cx="${coord(lx - lensR * 1.08)}" cy="${coord(eyeY - lensR * 0.68)}" rx="0.62" ry="0.34" fill="${sRivet}"/><ellipse cx="${coord(rx + lensR * 1.08)}" cy="${coord(eyeY - lensR * 0.68)}" rx="0.62" ry="0.34" fill="${sRivet}"/>`
  } else if (cfg.glasses === 'cat') {
    gl = `<path d="M${coord(lx - lensR * 1.35)} ${coord(eyeY - lensR * 0.85)} Q${coord(lx - lensR * 0.1)} ${coord(eyeY - lensR * 0.92)} ${coord(lx + lensR * 0.95)} ${coord(eyeY - lensR * 0.15)} Q${coord(lx + lensR * 0.72)} ${coord(eyeY + lensR * 0.98)} ${coord(lx - lensR * 0.25)} ${coord(eyeY + lensR * 0.9)} Q${coord(lx - lensR * 1.15)} ${coord(eyeY + lensR * 0.5)} ${coord(lx - lensR * 1.35)} ${coord(eyeY - lensR * 0.85)} Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/><path d="M${coord(rx + lensR * 1.35)} ${coord(eyeY - lensR * 0.85)} Q${coord(rx + lensR * 0.1)} ${coord(eyeY - lensR * 0.92)} ${coord(rx - lensR * 0.95)} ${coord(eyeY - lensR * 0.15)} Q${coord(rx - lensR * 0.72)} ${coord(eyeY + lensR * 0.98)} ${coord(rx + lensR * 0.25)} ${coord(eyeY + lensR * 0.9)} Q${coord(rx + lensR * 1.15)} ${coord(eyeY + lensR * 0.5)} ${coord(rx + lensR * 1.35)} ${coord(eyeY - lensR * 0.85)} Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/>${glint(lx, lensR)}${glint(rx, lensR)}<path d="M${coord(lx + lensR * 0.9)} ${coord(eyeY - lensR * 0.15)} Q22 ${coord(eyeY - lensR * 0.45)} ${coord(rx - lensR * 0.9)} ${coord(eyeY - lensR * 0.15)}" fill="none" stroke="${glF}" stroke-width="1.2"/>`
  } else if (cfg.glasses === 'visor') {
    const vStroke = acc.hasCustomGlassesColor ? acc.glassesMid : isSun ? '#1e293b' : '#38bdf8'
    const vHi = acc.hasCustomGlassesColor ? acc.glassesLit : '#e0f2fe'
    const vFill = isSun ? lnF : acc.hasCustomGlassesColor ? acc.glassesMid : 'rgba(14,165,233,0.28)'
    const vFillOp = isSun ? 0.96 : acc.hasCustomGlassesColor ? 0.3 : 1
    gl = `<rect x="${coord(22 - (sep + lensR * 1.15))}" y="${coord(eyeY - lensR * 0.82)}" width="${coord((sep + lensR * 1.15) * 2)}" height="${coord(lensR * 1.65)}" rx="${coord(lensR * 0.82)}" fill="${vFill}" fill-opacity="${vFillOp}" stroke="${vStroke}" stroke-width="1.15"/><line x1="${coord(22 - sep * 0.9)}" x2="${coord(22 + sep * 0.65)}" y1="${coord(eyeY - lensR * 0.34)}" y2="${coord(eyeY - lensR * 0.34)}" stroke="${vHi}" opacity="${isSun ? '0.45' : '0.72'}" stroke-linecap="round" stroke-width="1.1"/>`
  } else if (cfg.glasses === 'monocle') {
    const mRing = acc.hasCustomGlassesColor ? glF : gF
    const mChain = acc.hasCustomGlassesColor ? acc.glassesShadow : acc.goldShadow
    gl = `<circle cx="${coord(rx)}" cy="${coord(eyeY)}" r="${coord(lensR * 1.02)}" fill="${lensFill}" stroke="${mRing}" stroke-width="1.35"/>${glint(rx, lensR)}<path d="M${coord(rx + lensR * 0.92)} ${coord(eyeY + lensR * 0.38)} Q${coord(rx + lensR * 1.45)} ${coord(eyeY + 4.8)} ${coord(rx + lensR * 0.65)} ${coord(eyeY + 8.6)}" fill="none" stroke="${mChain}" stroke-dasharray="1.1 1.1" stroke-linecap="round" stroke-width="0.95"/>`
  } else if (cfg.glasses) {
    const packItem = resolvePackItem('glasses', cfg.glasses)
    if (packItem) {
      const res = packItem.draw(anchors, p, acc)
      if (res.back) backGl += res.back
      if (res.front) gl = res.front
    }
  }

  const crownTransform = `translate(22 ${cy}) scale(${s} 1)`
  let top = ''
  if (cfg.topper === 'side-part') {
    // Narrower crowns need a shorter sweep. The undercut meets the body behind the fringe.
    const width = m.crownScale
    const fit = `translate(22 ${cy}) scale(${width} 1)`
    backTop = wrapScale(`<path d="M-14.6 10 Q-15 -2 0 -3 Q15 -4 14.5 10 Q0 17 -14.6 10Z" fill="${hF}"/>`, fit)
    top = `<g transform="${fit}">
      <path d="M-14.6 10 C-15 4 -13 -1 -8 -2.6 Q-7 -3.2 -6 -2.6 C-2 -7 6 -6.3 11 -2.3 Q15 1.2 14.5 10 L12.4 7 Q12.1 2.3 9 .9 C4 -1.3 -.3 -.7 -4.2 1.2 Q-6.3 2.1 -7 1.1 Q-10 2.8 -12.2 6.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/>
      <path d="M-8 2.3 Q-6.7 .2 -6 -2.4" fill="none" stroke="${acc.hairLit}" stroke-width=".7"/>
      <path d="M-4.8 -.5 Q1.6 -5 8.8 -2.2" fill="none" opacity=".45" stroke="${acc.hairLit}" stroke-width=".65" stroke-linecap="round"/>
    </g>`
  } else if (cfg.topper === 'tuft') {
    top = `<path transform="${crownTransform}" d="M-11.8 6.8 Q0 2.6 11.8 6.6" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path transform="${crownTransform}" d="M-13.4 7.6 C-14.2 0.4 -8.4 -5.6 -1.6 -4.8 C-2.2 -7.6 2.4 -8.6 4.4 -5.2 C7.6 -7.4 11.6 -4.2 10.6 -0.8 C13.8 1 14.4 4.8 12.8 7.6 C10.4 4.2 8.2 3.6 6.6 6.2 C4.8 3.2 2.4 2.8 0.6 6 C-1.4 3 -4.2 3.2 -5.8 6 C-7.8 3.4 -10.8 4.6 -13.4 7.6 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-7.8 0.2 Q-1.2 -4.2 6.2 -1.8" fill="none" opacity="0.5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`
  } else if (cfg.topper === 'quiff') {
    top = `<path transform="${crownTransform}" d="M-12.2 7.4 Q-1 2.4 11.6 6.2" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path transform="${crownTransform}" d="M-13.2 8 C-14.6 1.6 -11.4 -5.6 -3.6 -7.4 C4.2 -9.2 12.8 -6.8 14.4 -1.2 C15.2 1.8 13.6 5 10.8 5.8 C8.4 2 1.6 1.4 -4.6 3.8 C-8.4 5.2 -11.2 7.8 -13.2 8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-8.8 0.6 C-3.2 -5.6 5.2 -6.4 11.2 -2.4" fill="none" opacity="0.55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.55"/><path transform="${crownTransform}" d="M-4.2 2.2 Q4.4 -1.4 11.6 2.4" fill="none" opacity="0.35" stroke="${acc.hairShadow}" stroke-linecap="round" stroke-width="1.1"/>`
  } else if (cfg.topper === 'curly') {
    const r = Math.min(1.06, s)
    const curl = (x: number, y: number, radius: number) =>
      `<circle cx="${px(x)}" cy="${py(y)}" r="${coord(radius * r)}"/>`
    const pair = (x: number, y: number, radius: number) => curl(-x, y, radius) + curl(x, y, radius)
    const under = pair(11.6, 4.6, 4.2) + pair(8.2, -2.4, 4.6)
    const fringe = pair(10.2, 2.2, 4.4) + pair(5.4, -.2, 4.9) + pair(4.8, -4, 4.5) +
      curl(0, -4.8, 5) + curl(0, .2, 4.6)
    top = `<g fill="${acc.hairShadow}">${under}</g><g fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.45">${fringe}</g><g fill="none" opacity="0.5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"><path d="M${px(-7.4)} ${py(-4.8)} A2.6 2.6 0 0 1 ${px(-3.6)} ${py(-5.4)}"/><path d="M${px(-1.4)} ${py(-6.4)} A2.8 2.8 0 0 1 ${px(2.4)} ${py(-6.2)}"/><path d="M${px(4.2)} ${py(-1.6)} A2.4 2.4 0 0 1 ${px(7.2)} ${py(-1)}"/></g>`
  } else if (cfg.topper === 'mohawk') {
    top = `<path transform="${crownTransform}" d="M-4.6 3.8 C-5.2 -1.4 -7.2 -5.2 -4.8 -7.4 C-2.8 -6.2 -2.2 -5.6 -1.2 -4.8 C-1.8 -8.6 0.6 -10.2 2.4 -9.4 C1.8 -6.8 2.6 -5.8 3.8 -5 C5.2 -7.6 8 -7.2 7.4 -3.6 C6.6 -0.2 5.6 2 4.6 3.8 Q0 1.6 -4.6 3.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M1.2 -8 Q0.2 -3 0.4 1.4" fill="none" opacity="0.55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`
  } else if (cfg.topper === 'bob') {
    top = `<path transform="${crownTransform}" d="M-12.6 7.4 Q0 2.4 12.6 7.4" fill="none" opacity="0.22" stroke="#000" stroke-linecap="round" stroke-width="1.7"/><path transform="${crownTransform}" d="M-14 8.8 C-14.6 -0.6 -8.4 -4.8 0 -4.6 C8.4 -4.8 14.6 -0.6 14 8.8 C10.8 4.6 6.2 2.2 2 4.2 C1 2 -0.8 1.8 -1.8 4.4 C-6.2 2.2 -10.8 4.6 -14 8.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-8.8 -0.4 Q-2.4 -3.2 5.2 -1.2" fill="none" opacity="0.55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.45"/>`
  } else if (cfg.topper === 'pigtails') {
    top = `<path transform="${crownTransform}" d="M-11.4 6.6 Q0 2.6 11.4 6.6" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path transform="${crownTransform}" d="M-12.6 7.4 C-13.2 -0.8 -7.2 -4.6 0 -4.2 C7.2 -4.6 13.2 -0.8 12.6 7.4 C9.2 3.6 4.2 2 0.6 4.8 C0 3 -0.6 3 -1.2 4.8 C-4.4 2 -9.2 3.6 -12.6 7.4 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-6.8 -0.8 Q0 -3 6.8 -0.8" fill="none" opacity="0.5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`
  } else if (cfg.topper === 'ponytail') {
    top = `<path transform="${crownTransform}" d="M-11.4 6.8 Q0 2.2 11.6 6.2" fill="none" opacity="0.2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path transform="${crownTransform}" d="M-12.4 7.6 C-13.2 -0.6 -6.6 -4.8 2.4 -4.2 C9.2 -3.6 13.4 0.4 12.6 7 C8.8 3 2.2 1.4 -3.8 4.8 C-7.4 6.8 -10.6 7.6 -12.4 7.6 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-6 -0.8 Q1.6 -3.2 8 -0.4" fill="none" opacity="0.52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`
  } else if (cfg.topper === 'bow-hair') {
    const bowF = acc.hasCustomTopperColor ? '#f43f5e' : hatF
    const bowS = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow
    const bx = 22 + 4.8 * s
    const by = cy - 2.6
    top = `<path transform="${crownTransform}" d="M-13.4 8.0 C-14.2 0.8 -8.8 -4.4 0 -4.4 C8.8 -4.4 14.2 0.8 13.4 8.0 C9.4 4.0 4.8 2.2 -1.2 4.2 C-5.8 5.8 -10.2 5.6 -13.4 8.0 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-8.4 0.6 Q-1.4 -2.8 6.8 -0.4" fill="none" opacity="0.48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><g transform="rotate(16 ${coord(bx)} ${coord(by)})"><path d="M${coord(bx - 1.0)} ${coord(by + 0.8)} L${coord(bx - 4.4)} ${coord(by + 5.2)} L${coord(bx - 1.8)} ${coord(by + 4.6)} Z M${coord(bx + 1.0)} ${coord(by + 0.8)} L${coord(bx + 4.4)} ${coord(by + 5.2)} L${coord(bx + 1.8)} ${coord(by + 4.6)} Z" fill="${bowF}" stroke="${bowS}" stroke-linejoin="round" stroke-width="0.45"/><path d="M${coord(bx)} ${coord(by)} C${coord(bx - 2.8)} ${coord(by - 4.2)} ${coord(bx - 8.6)} ${coord(by - 3.0)} ${coord(bx - 7.8)} ${coord(by + 0.8)} C${coord(bx - 7.2)} ${coord(by + 3.6)} ${coord(bx - 2.2)} ${coord(by + 2.8)} ${coord(bx)} ${coord(by + 0.8)} Z" fill="${bowF}" stroke="${bowS}" stroke-width="0.55"/><path d="M${coord(bx)} ${coord(by)} C${coord(bx + 2.8)} ${coord(by - 4.2)} ${coord(bx + 8.6)} ${coord(by - 3.0)} ${coord(bx + 7.8)} ${coord(by + 0.8)} C${coord(bx + 7.2)} ${coord(by + 3.6)} ${coord(bx + 2.2)} ${coord(by + 2.8)} ${coord(bx)} ${coord(by + 0.8)} Z" fill="${bowF}" stroke="${bowS}" stroke-width="0.55"/><circle cx="${coord(bx)}" cy="${coord(by + 0.3)}" r="1.95" fill="${bowF}" stroke="${bowS}" stroke-width="0.55"/><path d="M${coord(bx - 5.4)} ${coord(by - 0.9)} Q${coord(bx - 3.2)} ${coord(by - 1.6)} ${coord(bx - 1.8)} ${coord(by - 0.4)} M${coord(bx + 1.8)} ${coord(by - 0.4)} Q${coord(bx + 3.2)} ${coord(by - 1.6)} ${coord(bx + 5.4)} ${coord(by - 0.9)}" fill="none" opacity="0.55" stroke="#fff" stroke-linecap="round" stroke-width="0.75"/></g>`
  } else if (cfg.topper === 'updo') {
    const tieF = acc.hasCustomTopperColor ? '#f43f5e' : hatF
    const tieS = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow
    top = `<ellipse cx="22" cy="${py(-6.8)}" rx="${coord(6.5 * s)}" ry="5.4" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.58"/><path d="M${px(-3.4)} ${py(-8.6)} Q22 ${py(-10.8)} ${px(3.6)} ${py(-8.0)}" fill="none" opacity="0.52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><path d="M${px(-5.4)} ${py(-2.4)} Q22 ${py(-0.8)} ${px(5.4)} ${py(-2.4)}" fill="none" stroke="${tieF}" stroke-linecap="round" stroke-width="2.1"/><path d="M${px(-5.4)} ${py(-2.4)} Q22 ${py(-0.8)} ${px(5.4)} ${py(-2.4)}" fill="none" opacity="0.35" stroke="${tieS}" stroke-linecap="round" stroke-width="0.65"/><circle cx="${px(4.8)}" cy="${py(-2.8)}" r="1.15" fill="${gF}" stroke="#92400e" stroke-width="0.35"/><path d="M${px(-13.2)} ${py(7.8)} C${px(-13.8)} ${py(0.8)} ${px(-8.4)} ${py(-3.6)} 22 ${py(-3.0)} C${px(8.4)} ${py(-3.6)} ${px(13.8)} ${py(0.8)} ${px(13.2)} ${py(7.8)} C${px(9.4)} ${py(3.8)} ${px(4.4)} ${py(2.2)} 22 ${py(1.4)} C${px(-4.4)} ${py(2.2)} ${px(-9.4)} ${py(3.8)} ${px(-13.2)} ${py(7.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-8.8 1.2 Q-4.2 -1.8 -0.8 -0.6 M0.8 -0.6 Q4.2 -1.8 8.8 1.2" fill="none" opacity="0.48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"/>`
  } else if (cfg.topper === 'beanie') {
    top = `<circle cx="22" cy="${py(-7.4)}" r="2.8" fill="${acc.hatStripe}" stroke="${acc.hatShadow}" stroke-width="0.5"/><path transform="${crownTransform}" d="M-12.2 4.2 C-11.8 -4.6 -5.2 -7.4 0 -7.4 C5.2 -7.4 11.8 -4.6 12.2 4.2 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.55"/><rect x="${coord(22 - 12.9 * s)}" y="${coord(cy + 1.8)}" width="${coord(25.8 * s)}" height="3.6" rx="1.7" fill="${acc.hatShadow}"/>`
  } else if (cfg.topper === 'beret') {
    top = `<g transform="rotate(-9 22 ${py(1)})"><path transform="${crownTransform}" d="M-1.2 -6.8 Q-2 -9.2 -0.2 -9.4" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="1.6"/><path transform="${crownTransform}" d="M-13.8 2.2 C-16.2 -4.2 -7.4 -8.2 2.2 -7.6 C11.4 -7 16.6 -2.4 13.8 3.2 Q0 4.4 -13.8 2.2 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.6"/><path transform="${crownTransform}" d="M-11.4 2.4 Q0 4.6 11.4 2.8" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="2"/><path transform="${crownTransform}" d="M-8.4 -3.4 Q-0.6 -6.2 7.4 -3.8" fill="none" opacity="0.42" stroke="${acc.hatLit}" stroke-linecap="round" stroke-width="1.45"/></g>`
  } else if (cfg.topper === 'cowboy') {
    const cbFill = acc.hasCustomTopperColor ? hatF : lF
    const cbStroke = acc.hasCustomTopperColor ? acc.hatShadow : '#3b200d'
    top = `<path transform="${crownTransform}" d="M-18.2 -0.8 C-16.4 4.6 -7.6 5.4 0 4.8 C7.6 5.4 16.4 4.6 18.2 -0.8 C15.2 2 8.2 2.6 0 2.2 C-8.2 2.6 -15.2 2 -18.2 -0.8 Z" fill="${cbFill}" stroke="${cbStroke}" stroke-width="0.6"/><path transform="${crownTransform}" d="M-10.2 2.4 C-10.4 -3.2 -8.4 -8.6 -4.4 -8.8 C-1.8 -8.8 -1.2 -6.8 0 -6.8 C1.2 -6.8 1.8 -8.8 4.4 -8.8 C8.4 -8.6 10.4 -3.2 10.2 2.4 Q0 3.8 -10.2 2.4 Z" fill="${cbFill}" stroke="${cbStroke}" stroke-width="0.6"/><path transform="${crownTransform}" d="M-10.1 0.4 Q0 2.2 10.1 0.4 L10.2 2.4 Q0 4 -10.2 2.4 Z" fill="#2b190d"/><rect x="20.6" y="${coord(cy + 0.9)}" width="2.8" height="2.1" rx="0.45" fill="${gF}"/>`
  } else if (cfg.topper === 'cap') {
    top = `<circle cx="22" cy="${py(-7.4)}" r="1.3" fill="${acc.hatShadow}"/><path transform="${crownTransform}" d="M-12.6 3.4 C-12.4 -4.8 -5.8 -7.4 0 -7.4 C5.8 -7.4 12.4 -4.8 12.6 3.4 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width="0.55"/><path transform="${crownTransform}" d="M-12.4 2.6 Q0 0.6 14.8 3.6 C16.6 4.4 15.6 6.4 11.6 6.2 Q-1 4.2 -12.4 4.2 Z" fill="${acc.hatShadow}" stroke="${acc.hatLit}" stroke-width="0.35"/>`
  } else if (cfg.topper === 'crown') {
    const crFill = acc.hasCustomTopperColor ? hatF : gF
    const crStroke = acc.hasCustomTopperColor ? acc.hatShadow : '#92400e'
    const crBand = acc.hasCustomTopperColor ? acc.hatShadow : '#d97706'
    top = `<path transform="${crownTransform}" d="M-10.2 2.8 L-11.4 -6.8 L-5 -1.8 L0 -9.2 L5 -1.8 L11.4 -6.8 L10.2 2.8 Q0 4.6 -10.2 2.8 Z" fill="${crFill}" stroke="${crStroke}" stroke-width="0.65"/><path transform="${crownTransform}" d="M-10.2 1 Q0 2.8 10.2 1 L10.2 2.8 Q0 4.6 -10.2 2.8 Z" fill="${crBand}" opacity="0.55"/><circle cx="22" cy="${py(-9.4)}" r="1.25" fill="#fef08a" stroke="${crStroke}" stroke-width="0.4"/><circle cx="${px(-11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${crStroke}" stroke-width="0.4"/><circle cx="${px(11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${crStroke}" stroke-width="0.4"/><circle cx="22" cy="${py(-0.2)}" r="1.45" fill="#ef4444"/><circle cx="${px(-5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/><circle cx="${px(5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/>`
  } else if (cfg.topper === 'tophat') {
    const thBrim = acc.hasCustomTopperColor ? acc.hatShadow : '#171b24'
    const thBody = acc.hasCustomTopperColor ? hatF : '#232938'
    const thRibbon = acc.hasCustomTopperColor ? acc.hatStripe : hatF
    top = `<g transform="rotate(-6 22 ${py(1.2)})"><ellipse cx="22" cy="${py(2.2)}" rx="${coord(13.8 * s)}" ry="2.8" fill="${thBrim}" stroke="rgba(255,255,255,0.22)" stroke-width="0.55"/><path transform="${crownTransform}" d="M-8.4 1.8 L-9.8 -10.6 Q0 -12.2 9.8 -10.6 L8.4 1.8 Q0 3.4 -8.4 1.8 Z" fill="${thBody}" stroke="rgba(255,255,255,0.18)" stroke-width="0.55"/><path transform="${crownTransform}" d="M-8.7 -1.2 Q0 0.6 8.7 -1.2 L8.4 1.6 Q0 3.2 -8.4 1.6 Z" fill="${thRibbon}"/><rect x="20.6" y="${coord(cy - 0.1)}" width="2.8" height="2.2" rx="0.45" fill="${gF}"/><path transform="${crownTransform}" d="M-5.2 -9.8 L-4.6 -1.8" opacity="0.34" stroke="#fff" stroke-linecap="round" stroke-width="1.45"/></g>`
  } else if (cfg.topper === 'wizard') {
    const wzBrim = acc.hasCustomTopperColor ? acc.hatShadow : '#2e235c'
    const wzBody = acc.hasCustomTopperColor ? hatF : '#3b2d75'
    const wzStroke = acc.hasCustomTopperColor ? acc.hatLit : '#5b4ba3'
    top = `<ellipse cx="22" cy="${py(2.2)}" rx="${coord(16.2 * s)}" ry="3.1" fill="${wzBrim}" stroke="${wzStroke}" stroke-width="0.6"/><path transform="${crownTransform}" d="M-10.2 1.8 C-9 -5 -3.6 -10.8 4.8 -12.2 C9.4 -12.8 11.6 -9.4 8.6 -8.6 C5.4 -8.4 7.4 -3.2 10.2 1.8 Q0 3.8 -10.2 1.8 Z" fill="${wzBody}" stroke="${wzStroke}" stroke-width="0.6"/><path transform="${crownTransform}" d="M-9.8 -0.2 Q0 1.8 9.8 -0.2 L10.2 1.8 Q0 3.6 -10.2 1.8 Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/><path d="M22 ${py(-6.2)} L22.8 ${py(-4.2)} L24.8 ${py(-3.4)} L22.8 ${py(-2.6)} L22 ${py(-0.6)} L21.2 ${py(-2.6)} L19.2 ${py(-3.4)} L21.2 ${py(-4.2)} Z" fill="${gF}"/>`
  } else if (cfg.topper === 'sprout') {
    const stStroke = acc.hasCustomTopperColor ? acc.hatShadow : '#15803d'
    const lf1 = acc.hasCustomTopperColor ? acc.hatLit : '#4ade80'
    const lf2 = acc.hasCustomTopperColor ? acc.hatMid : '#22c55e'
    top = `<path d="M22 ${py(1.8)} Q21.8 ${py(-3.4)} 23 ${py(-6)}" fill="none" stroke="${stStroke}" stroke-linecap="round" stroke-width="1.6"/><path d="M22.2 ${py(-4)} C17.8 ${py(-8.8)} 13 ${py(-6.2)} 16 ${py(-2.8)} C18 ${py(-1.6)} 20.6 ${py(-2.4)} 22.2 ${py(-4)} Z" fill="${lf1}" stroke="${stStroke}" stroke-width="0.55"/><path d="M22.8 ${py(-4.8)} C27.2 ${py(-9.4)} 31.8 ${py(-6.2)} 28.4 ${py(-3)} C26.4 ${py(-2)} 24 ${py(-3)} 22.8 ${py(-4.8)} Z" fill="${lf2}" stroke="${stStroke}" stroke-width="0.55"/>`
  } else if (cfg.topper === 'halo') {
    const hlGlow = acc.hasCustomTopperColor ? acc.hatLit : '#fde047'
    const hlRing = acc.hasCustomTopperColor ? hatF : gF
    top = `<ellipse cx="22" cy="${py(-5.2)}" rx="${coord(10.2 * s)}" ry="2.8" fill="none" opacity="0.35" stroke="${hlGlow}" stroke-width="3.6"/><ellipse cx="22" cy="${py(-5.2)}" rx="${coord(10.2 * s)}" ry="2.8" fill="none" stroke="${hlRing}" stroke-width="1.7"/>`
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
    nk = `<g transform="translate(0 ${chin})"><path d="M22 0 L14 -3.5 Q13 0 14 3.5 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><path d="M22 0 L30 -3.5 Q31 0 30 3.5 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><rect x="20.3" y="-1.8" width="3.4" height="3.6" rx="1.3" fill="${acc.neckShadow}"/></g>`
  } else if (cfg.neck === 'scarf') {
    nk = `<g transform="translate(0 ${chin})"><path d="M${coarseCoord(22 - side * 0.68)} -3.4 Q22 0.8 ${coarseCoord(22 + side * 0.68)} -3.4 Q${coarseCoord(22 + side * 0.72)} 0.6 ${coarseCoord(22 + side * 0.56)} 2 Q22 4.4 ${coarseCoord(22 - side * 0.56)} 2 Q${coarseCoord(22 - side * 0.72)} 0.6 ${coarseCoord(22 - side * 0.68)} -3.4 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><path d="M25 0.8 L29.8 0.2 L31.2 7.2 Q28.2 7.8 25.8 6.8 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><line x1="26.2" x2="30.3" y1="4.6" y2="4.4" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="1.15"/></g>`
  } else if (cfg.neck === 'tie') {
    nk = `<g transform="translate(0 ${chin})"><path d="M16 -2.6 L21.6 -0.6 L18.2 1.6 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.45"/><path d="M28 -2.6 L22.4 -0.6 L25.8 1.6 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.45"/><path d="M20.4 0.4 L23.6 0.4 L25.4 9.2 L22 12.2 L18.6 9.2 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><line x1="20.2" x2="24.1" y1="4.2" y2="3" opacity="0.62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="0.95"/><line x1="19.5" x2="24.6" y1="7.4" y2="6" opacity="0.62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="0.95"/><path d="M19.8 -1.4 L24.2 -1.4 L23.3 1.4 L20.7 1.4 Z" fill="${acc.neckShadow}"/></g>`
  } else if (cfg.neck === 'headphones') {
    const cupFill = acc.hasCustomNeckColor ? nkF : '#1f2430'
    const cupRing = acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8'
    const cupIn = acc.hasCustomNeckColor ? acc.neckShadow : '#475569'
    nk = `<g transform="translate(0 ${m.earY})"><rect x="${coarseCoord(22 - side - 3.8)}" y="-5.7" width="5.2" height="11.4" rx="3.1" fill="${cupFill}" stroke="${cupRing}" stroke-width="1.1"/><rect x="${coarseCoord(22 - side - 2.6)}" y="-2.8" width="2" height="5.6" rx="1.4" fill="${cupIn}"/><rect x="${coarseCoord(22 - side - 0.4)}" y="-4.3" width="2" height="8.6" rx="1.6" fill="#334155"/><rect x="${coarseCoord(22 + side - 1.4)}" y="-5.7" width="5.2" height="11.4" rx="3.1" fill="${cupFill}" stroke="${cupRing}" stroke-width="1.1"/><rect x="${coarseCoord(22 + side + 0.6)}" y="-2.8" width="2" height="5.6" rx="1.4" fill="${cupIn}"/><rect x="${coarseCoord(22 + side - 1.6)}" y="-4.3" width="2" height="8.6" rx="1.6" fill="#334155"/></g>`
  } else if (cfg.neck === 'bandana') {
    nk = `<g transform="translate(0 ${chin})"><path d="M${coarseCoord(22 - side * 0.62)} -2.8 Q22 0.4 ${coarseCoord(22 + side * 0.62)} -2.8 L22 6.4 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width="0.55"/><circle cx="22" cy="1.6" r="0.85" fill="${acc.neckStripe}" opacity="0.82"/><circle cx="19.3" cy="0.6" r="0.65" fill="${acc.neckStripe}" opacity="0.82"/><circle cx="24.7" cy="0.6" r="0.65" fill="${acc.neckStripe}" opacity="0.82"/></g>`
  } else if (cfg.neck === 'pearls') {
    const pFill = acc.hasCustomNeckColor ? nkF : prF
    const pStroke = acc.hasCustomNeckColor ? acc.neckShadow : '#94a3b8'
    const span = side * 0.62
    const pts: Array<[number, number]> = [[-1.0, 1.42], [-0.68, 1.62], [-0.35, 1.82], [0, 2.02], [0.35, 1.82], [0.68, 1.62], [1.0, 1.42]]
    const beads = pts
      .map(([u, r]) => {
        const cx = 22 + u * span
        const cyP = -2.2 + (1 - u * u) * 3.5
        return `<circle cx="${coord(cx)}" cy="${coord(cyP)}" r="${coord(r)}" fill="${pFill}" stroke="${pStroke}" stroke-width="0.45"/><circle cx="${coord(cx - r * 0.32)}" cy="${coord(cyP - r * 0.34)}" r="${coord(r * 0.28)}" fill="#fff" opacity="0.9"/>`
      })
      .join('')
    nk = `<g transform="translate(0 ${chin})"><path d="M${coord(22 - span)} -2.2 Q22 4.6 ${coord(22 + span)} -2.2" fill="none" stroke="${pStroke}" stroke-width="0.6" opacity="0.55"/>${beads}</g>`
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
      sPts.push(`${coord(22 + Math.cos(a) * r)} ${coord(scy + Math.sin(a) * r)}`)
    }
    nk = `<path d="M${coord(22 - span)} ${coord(chin - 2.4)} Q22 ${coord(chin + 4.8)} ${coord(22 + span)} ${coord(chin - 2.4)}" fill="none" stroke="${chCol}" stroke-linecap="round" stroke-width="1.15"/><circle cx="22" cy="${coord(chin + 1.3)}" r="0.85" fill="none" stroke="${chCol}" stroke-width="0.7"/><path d="M${sPts[0]}L${sPts.slice(1).join('L')}Z" fill="${stFill}" stroke="${stStroke}" stroke-linejoin="round" stroke-width="0.5"/><circle cx="21.1" cy="${coord(scy - 0.9)}" r="0.62" fill="#fff" opacity="0.88"/>`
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
