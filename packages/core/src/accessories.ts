import { isFacialHair, isHairTopper } from './palette.js'
import { botlingEyeScale, scaleAround, variantMetrics } from './geometry.js'
import { resolvePackItem } from './packs.js'
import type { BotlingAccessoryAnchors, BotlingAccessoryPalette, BotlingConfig, BotlingPalette, BotlingSlot } from './types.js'

export interface RenderedAccessoryParts { back: string; flair: string; glasses: string; topper: string; neck: string }

const f2 = (n: number) => n.toFixed(2), f1 = (n: number) => n.toFixed(1)
const wrap = (inner: string, xf: string) => (inner && xf ? `<g transform="${xf}">${inner}</g>` : inner)

export function renderAccessoryParts(cfg: BotlingConfig, uid: string, p: BotlingPalette, acc: BotlingAccessoryPalette): RenderedAccessoryParts {
  const m = variantMetrics(cfg.variant), { crownScale: s, crownY: cy, sideRx: side, chinY: chin, eyeY } = m
  const es = botlingEyeScale(cfg.eyeSize), sep = m.eyeSep * es.sep
  const lensR = Math.min(sep * 0.92, Math.max(3.6, Math.min(6.4, m.eyeH * es.h * 0.58)))
  const lx = 22 - sep, rx = 22 + sep, cheekY = Math.min(chin - 2.4, eyeY + m.eyeH * es.h * 0.56 + 1.8)
  const anchors: BotlingAccessoryAnchors = { metrics: m, eyeSep: sep, eyeY, lensR, cheekY, uid }

  const topXf = scaleAround(22, cy + 2, cfg.topperScale || 1), glXf = scaleAround(22, eyeY, cfg.glassesScale || 1)
  const nkXf = scaleAround(22, cfg.neck === 'headphones' ? m.earY : chin, cfg.neckScale || 1)
  const flY = ['beard', 'goatee', 'long-beard'].includes(cfg.flair) ? chin - 1.5 : cheekY + 1
  const flairXf = cfg.flair === 'sparkle' ? scaleAround(22 + side + 1.2, cy + 5.3, cfg.flairScale || 1) : scaleAround(22, flY, cfg.flairScale || 1)

  const u = (k: string) => `url(#${k}-${uid})`
  const hF = u(cfg.topperWisdom && isHairTopper(cfg.topper) ? 'hw' : 'hr'), flF = u(cfg.flairWisdom && isFacialHair(cfg.flair) ? 'fw' : 'fl')
  const hatF = u('ht'), glF = u('gl'), nkF = u('nk'), gF = u('gd'), lF = u('lt'), lnF = u('ln'), prF = u('pr')
  const px = (dx: number) => f2(22 + dx * s), py = (dy: number) => f2(cy + dy)
  const crownXf = `translate(22 ${cy}) scale(${s} 1)`, cg = (inner: string) => `<g transform="${crownXf}">${inner}</g>`
  const pack = (slot: BotlingSlot, tok: string) => resolvePackItem(slot, tok)?.draw(anchors, p, acc)

  let backHp = '', backTop = '', backFlair = '', backGl = ''
  if (cfg.neck === 'headphones') {
    backHp = `<path d="M${f1(22 - side - 1.2)} ${f1(m.earY - 1)} C${f1(22 - side - 2)} ${f1(cy - 7.4)} ${f1(22 + side + 2)} ${f1(cy - 7.4)} ${f1(22 + side + 1.2)} ${f1(m.earY - 1)}" fill="none" stroke="${acc.hasCustomNeckColor ? acc.neckShadow : '#242936'}" stroke-linecap="round" stroke-width="3.5"/><path d="M${f1(22 - side * 0.55)} ${f1(cy - 4.1)} Q22 ${f1(cy - 6.8)} ${f1(22 + side * 0.55)} ${f1(cy - 4.1)}" fill="none" opacity=".7" stroke="${acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8'}" stroke-linecap="round" stroke-width="1.15"/>`
  }

  const backToppers: Record<string, () => string> = {
    bob: () => `<path d="M22 ${f1(cy - 4.2)} C${f1(22 - side * 0.86)} ${f1(cy - 4.2)} ${f1(22 - side - 2.6)} ${f1(cy + 4.4)} ${f1(22 - side - 2.5)} ${f1(m.earY + 3)} C${f1(22 - side - 2.3)} ${f1(chin - 3.2)} ${f1(22 - side + 0.8)} ${f1(chin + 0.4)} ${f1(22 - side + 4.4)} ${f1(chin - 0.8)} L${f1(22 + side - 4.4)} ${f1(chin - 0.8)} C${f1(22 + side - 0.8)} ${f1(chin + 0.4)} ${f1(22 + side + 2.3)} ${f1(chin - 3.2)} ${f1(22 + side + 2.5)} ${f1(m.earY + 3)} C${f1(22 + side + 2.6)} ${f1(cy + 4.4)} ${f1(22 + side * 0.86)} ${f1(cy - 4.2)} 22 ${f1(cy - 4.2)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width=".6"/>`,
    pigtails: () => [-1, 1].map(d => {
      const ex = f1(22 + d * side * 0.84), ey = f1(cy + 3.6)
      return `<path d="M${f1(22 + d * side * 0.72)} ${f1(cy + 2.6)} C${f1(22 + d * (side + 5.4))} ${f1(cy + 0.8)} ${f1(22 + d * (side + 7.6))} ${f1(m.earY + 3.6)} ${f1(22 + d * (side + 4.4))} ${f1(m.earY + 8.6)} C${f1(22 + d * (side + 2.4))} ${f1(m.earY + 10.2)} ${f1(22 + d * (side - 0.6))} ${f1(m.earY + 7.2)} ${f1(22 + d * (side + 0.2))} ${f1(m.earY + 3.6)} C${f1(22 + d * side * 0.7)} ${f1(cy + 6.4)} ${f1(22 + d * side * 0.62)} ${f1(cy + 5)} ${f1(22 + d * side * 0.72)} ${f1(cy + 2.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><ellipse cx="${ex}" cy="${ey}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".4" transform="rotate(${d * 25} ${ex} ${ey})"/>`
    }).join(''),
    ponytail: () => {
      const ex = f1(22 + 7.8 * s), ey = f1(cy + 1)
      return `<path d="M${f1(22 + 6.4 * s)} ${f1(cy + 0.4)} C${f1(22 + 15.6 * s)} ${f1(cy - 5.2)} ${f1(22 + side + 7.6)} ${f1(cy + 5.6)} ${f1(22 + side + 3.8)} ${f1(m.earY + 8.6)} C${f1(22 + side + 1.2)} ${f1(m.earY + 9.4)} ${f1(22 + side + 0.2)} ${f1(m.earY + 4.8)} ${f1(22 + side + 1.4)} ${f1(m.earY + 0.2)} C${f1(22 + 10.6 * s)} ${f1(cy + 1.6)} ${f1(22 + 8.4 * s)} ${f1(cy + 2.6)} ${f1(22 + 6.4 * s)} ${f1(cy + 2.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><ellipse cx="${ex}" cy="${ey}" rx="2.5" ry="1.6" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".4" transform="rotate(30 ${ex} ${ey})"/>`
    },
    'bow-hair': () => `<path d="M22 ${f1(cy - 3.6)} C${f1(22 - side * 0.92)} ${f1(cy - 3.6)} ${f1(22 - side - 2.2)} ${f1(cy + 4.2)} ${f1(22 - side - 1.8)} ${f1(m.earY + 4.4)} C${f1(22 - side - 1.0)} ${f1(m.earY + 8.2)} ${f1(22 - side + 3.2)} ${f1(m.earY + 7.6)} ${f1(22 - side + 5.0)} ${f1(m.earY + 4.8)} L${f1(22 + side - 5.0)} ${f1(m.earY + 4.8)} C${f1(22 + side - 3.2)} ${f1(m.earY + 7.6)} ${f1(22 + side + 1.0)} ${f1(m.earY + 8.2)} ${f1(22 + side + 1.8)} ${f1(m.earY + 4.4)} C${f1(22 + side + 2.2)} ${f1(cy + 4.2)} ${f1(22 + side * 0.92)} ${f1(cy - 3.6)} 22 ${f1(cy - 3.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width=".58"/>`,
    updo: () => `<path d="M22 ${f1(cy - 3.2)} C${f1(22 - side * 0.84)} ${f1(cy - 3.0)} ${f1(22 - side - 0.9)} ${f1(cy + 3.8)} ${f1(22 - side + 0.6)} ${f1(cy + 8.4)} L${f1(22 + side - 0.6)} ${f1(cy + 8.4)} C${f1(22 + side + 0.9)} ${f1(cy + 3.8)} ${f1(22 + side * 0.84)} ${f1(cy - 3.0)} 22 ${f1(cy - 3.2)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/>`,
    'cat-ears': () => ([-1, 1] as const).map(d => {
      const fill = d < 0 ? (acc.hasCustomTopperColor ? acc.hatMid : p.mid) : (acc.hasCustomTopperColor ? acc.hatShadow : p.shadow)
      return `<path d="M${f1(22 + d * 10.8 * s)} ${f1(cy + 5.8)} L${f1(22 + d * 12 * s)} ${f1(cy - 5.2)} Q${f1(22 + d * 11.8 * s)} ${f1(cy - 6.8)} ${f1(22 + d * 10.2 * s)} ${f1(cy - 5.8)} L${f1(22 + d * 2.8 * s)} ${f1(cy + 0.8)} Z" fill="${fill}" stroke="${p.edgeStroke}" stroke-width=".75"/><path d="M${f1(22 + d * 9.8 * s)} ${f1(cy + 3.4)} L${f1(22 + d * 10.5 * s)} ${f1(cy - 3.2)} L${f1(22 + d * 5 * s)} ${f1(cy + 1)} Z" fill="${acc.innerEar}"/>`
    }).join(''),
    'side-part': () => wrap(`<path d="M-14.6 10 Q-15 -2 0 -3 Q15 -4 14.5 10 Q0 17 -14.6 10Z" fill="${hF}"/>`, crownXf)
  }
  if (backToppers[cfg.topper]) backTop = backToppers[cfg.topper]()

  const beardSmile = (y: number) => `<path d="M18.6 ${f2(y)} Q22 ${f2(y + 1.8)} 25.4 ${f2(y)}" fill="none" opacity=".45" stroke="${acc.flairShadow}" stroke-linecap="round" stroke-width="1"/>`
  const fs = cfg.flairScale || 1
  let flairCustomScaled = false
  const flairs: Record<string, () => string> = {
    freckles: () => `<g transform="translate(0 ${f2(cheekY)})" fill="${acc.freckle}" opacity="${acc.hasCustomFlairColor ? 0.78 : 1}">${[-1, 1].map(d => `<circle cx="${f2(22 + d * (sep + 3.2))}" cy="-.3" r=".95"/><circle cx="${f2(22 + d * (sep + 1.1))}" cy=".7" r=".85"/><circle cx="${f2(22 + d * (sep + 4.1))}" cy="1.4" r=".78"/>`).join('')}</g>`,
    blush: () => [-1, 1].map(d => `<g transform="translate(${f2(22 + d * (sep + 2.6))} ${f2(cheekY + 0.2)})"><ellipse rx="3" ry="1.65" fill="${acc.hasCustomFlairColor ? acc.flairMid : '#fb7185'}" opacity=".62"/><path d="M-1 .4 L-.2 -.5 M.4 .5 L1.2 -.4" stroke="${acc.hasCustomFlairColor ? acc.flairLit : '#ffe4e6'}" stroke-linecap="round" stroke-width=".65" opacity=".55"/></g>`).join(''),
    earrings: () => {
      flairCustomScaled = true
      const ey = m.earY + 1.6, rc = acc.hasCustomFlairColor ? acc.flairMid : '#f59e0b', rs = acc.hasCustomFlairColor ? acc.flairShadow : '#b45309', df = acc.hasCustomFlairColor ? flF : prF
      return [22 - side - 0.4, 22 + side + 0.4].map(ex => wrap(`<g transform="translate(${f2(ex)} ${f2(ey)})"><circle cy="-.8" r="1.15" fill="${rc}" stroke="${rs}" stroke-width=".45"/><circle cy="1.2" r="1.45" fill="none" stroke="${rc}" stroke-width=".85"/><path d="M0 1.8 C-1.8 3.6 -1.6 5.8 0 6 C1.6 5.8 1.8 3.6 0 1.8 Z" fill="${df}" stroke="${rs}" stroke-width=".45"/><circle cx="-.45" cy="3.8" r=".45" fill="#fff" opacity=".85"/></g>`, scaleAround(ex, ey, fs))).join('')
    },
    mustache: () => {
      const curl = `<path d="M0 .6 C-1.8 -2 -6 -1.4 -8 1 C-9.2 2.2 -10.6 1.2 -10.2 -.4 C-11.2 1.6 -9.8 4 -7.2 3.4 C-4.2 2.8 -1.4 2.6 0 1.8 Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width=".5"/><path d="M-6.2 .6 Q-3.6 -.6 -1.4 .6" fill="none" opacity=".45" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".75"/>`
      return `<g transform="translate(22 ${f2(cheekY)})">${curl}<g transform="scale(-1 1)">${curl}</g></g>`
    },
    beard: () => {
      const bw = side * 0.78, topY = Math.min(chin - 5.1, Math.max(cheekY - 0.1, eyeY + 4.1)), botY = chin + 0.65
      return `<path d="M${f2(22 - bw)} ${f2(topY + 0.5)} C${f2(22 - bw * 1.02)} ${f2(topY + 4.8)} ${f2(22 - bw * 0.62)} ${f2(botY + 0.2)} 22 ${f2(botY + 0.45)} C${f2(22 + bw * 0.62)} ${f2(botY + 0.2)} ${f2(22 + bw * 1.02)} ${f2(topY + 4.8)} ${f2(22 + bw)} ${f2(topY + 0.5)} C${f2(22 + bw * 0.72)} ${f2(topY + 3.0)} ${f2(22 + bw * 0.38)} ${f2(topY + 3.0)} ${f2(22 + bw * 0.16)} ${f2(topY + 1.4)} Q22 ${f2(topY + 0.8)} ${f2(22 - bw * 0.16)} ${f2(topY + 1.4)} C${f2(22 - bw * 0.38)} ${f2(topY + 3.0)} ${f2(22 - bw * 0.72)} ${f2(topY + 3.0)} ${f2(22 - bw)} ${f2(topY + 0.5)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".45"/>${beardSmile(topY + 3.1)}`
    },
    goatee: () => `<g fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round"><path transform="translate(0 ${f2(Math.min(chin - 4.4, Math.max(cheekY + 0.6, eyeY + 4.2)))})" d="M22 .2 C20.1 -1.1 17.6 -.4 16.9 1.1 C18.3 1.7 20.5 1.3 22 .9 C23.5 1.3 25.7 1.7 27.1 1.1 C26.4 -.4 23.9 -1.1 22 .2 Z" stroke-width=".48"/><g transform="translate(0 ${f2(chin)})"><path d="M17.5 -2.2 Q22 -.3 26.5 -2.2 C26.8 1.1 24.7 3.2 22 3.6 C19.3 3.2 17.2 1.1 17.5 -2.2 Z" stroke-width=".52"/><path d="M19.6 -.3 Q21.6 1.8 22.8 1.6" fill="none" opacity=".46" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".85"/></g></g>`,
    'long-beard': () => {
      const bw = side * 0.74, topY = Math.min(chin - 5.0, Math.max(cheekY - 0.2, eyeY + 3.8)), tipY = chin + 8.2
      return `<path d="M${f2(22 - bw)} ${f2(topY)} C${f2(22 - bw * 1.08)} ${f2(chin - 0.6)} ${f2(22 - bw * 0.74)} ${f2(chin + 4.8)} 19.6 ${f2(chin + 7.0)} Q21.5 ${f2(tipY + 0.5)} 22.9 ${f2(tipY)} C25.2 ${f2(chin + 6.8)} ${f2(22 + bw * 0.76)} ${f2(chin + 4.6)} ${f2(22 + bw * 1.06)} ${f2(chin - 0.6)} C${f2(22 + bw * 1.04)} ${f2(topY + 2.4)} ${f2(22 + bw)} ${f2(topY + 0.5)} ${f2(22 + bw)} ${f2(topY)} C${f2(22 + bw * 0.68)} ${f2(topY + 2.9)} ${f2(22 + bw * 0.32)} ${f2(topY + 2.8)} 22 ${f2(topY + 1.2)} C${f2(22 - bw * 0.32)} ${f2(topY + 2.8)} ${f2(22 - bw * 0.68)} ${f2(topY + 2.9)} ${f2(22 - bw)} ${f2(topY)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${f2(22 - bw * 0.44)} ${f2(topY + 3.8)} Q${f2(22 - bw * 0.36)} ${f2(chin + 2.4)} 20.6 ${f2(chin + 5.6)} M${f2(22 + bw * 0.36)} ${f2(topY + 4.2)} Q${f2(22 + bw * 0.26)} ${f2(chin + 2.6)} 23.4 ${f2(chin + 5.4)}" fill="none" opacity=".42" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".9"/>${beardSmile(topY + 3.4)}`
    },
    sideburns: () => {
      flairCustomScaled = true
      const ty = Math.max(cy + 4.2, m.earY - 5.2), by = Math.min(chin - 1.0, m.earY + 7.6)
      return ([[22 - side * 0.96, 1], [22 + side * 0.96, -1]] as const).map(([x, inward]) => {
        const e = (o: number) => f2(x + inward * o)
        return wrap(`<path d="M${e(-.8)} ${f2(ty)} C${e(-1.9)} ${f2(m.earY + 1)} ${e(-1.4)} ${f2(by - 1.4)} ${e(.2)} ${f2(by + .3)} Q${e(3.2)} ${f2(by + 2.1)} ${e(7)} ${f2(by - 1)} C${e(5.4)} ${f2(by - 3.8)} ${e(3.8)} ${f2(m.earY - .8)} ${e(4)} ${f2(ty - .8)} Q${e(1.4)} ${f2(ty - 1.9)} ${e(-.8)} ${f2(ty)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${e(1.1)} ${f2(ty + 1.2)} Q${e(1)} ${f2(m.earY + 2.4)} ${e(4)} ${f2(by - 1.2)}" fill="none" opacity=".55" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".95"/>`, scaleAround(x + inward * 2.2, m.earY + 1, fs))
      }).join('')
    },
    sparkle: () => `<g transform="translate(${f1(22 + side + 1.2)} ${f1(cy + 5.3)})" fill="${acc.hasCustomFlairColor ? acc.flairLit : acc.goldLit}" stroke="${acc.hasCustomFlairColor ? acc.flairShadow : acc.goldShadow}" stroke-width=".35"><path d="M0 -3.3 L.9 -.9 L3.3 0 L.9 .9 L0 3.3 L-.9 .9 L-3.3 0 L-.9 -.9 Z"/><circle cx="-3" cy="-3.7" r=".95" stroke="none"/></g>`
  }

  const isSun = cfg.glassesTint === 'sun' || (cfg.glassesTint !== 'clear' && cfg.glasses === 'shades'), lensFill = isSun ? lnF : 'rgba(255,255,255,0.16)'
  const glint = (cx: number) => isSun ? `<line x1="${f2(cx - lensR * 0.48)}" y1="${f2(-lensR * 0.42)}" x2="${f2(cx - lensR * 0.08)}" y2="${f2(-lensR * 0.02)}" stroke="#fff" stroke-linecap="round" stroke-width=".9" opacity=".32"/>` : ''
  const glWrap = (inner: string) => `<g transform="translate(0 ${f2(eyeY)})">${inner}</g>`
  const rFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#1e2432', sFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#0e1118', sRivet = acc.hasCustomGlassesColor ? acc.glassesLit : '#cbd5e1'
  const glassesMap: Record<string, () => string> = {
    round: () => glWrap(`${[lx, rx].map(cx => `<circle cx="${f2(cx)}" r="${f2(lensR)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/>`).join('')}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR - 0.2)} 0 Q22 -1.3 ${f2(rx - lensR + 0.2)} 0" fill="none" stroke="${rFrame}" stroke-width="1.15"/>`),
    shades: () => {
      const outW = lensR * 1.24, inW = Math.min(lensR * 0.94, Math.max(2.1, sep - 1.55)), topY = -lensR * 0.82, inTopY = -lensR * 0.72, botY = lensR * 0.9
      const rivX = outW * 0.97, rivY = topY + lensR * 0.04, rivRx = Math.max(0.45, lensR * 0.115), rivRy = Math.max(0.24, lensR * 0.058)
      const sw = (cx: number, d: number) => `<path d="M${f2(cx + d * outW)} ${f2(topY)} Q${f2(cx)} ${f2(-lensR * 0.94)} ${f2(cx - d * inW)} ${f2(inTopY)} C${f2(cx - d * inW * 0.96)} ${f2(lensR * 0.7)} ${f2(cx - d * inW * 0.48)} ${f2(botY + lensR * 0.04)} ${f2(cx + d * lensR * 0.08)} ${f2(botY)} C${f2(cx + d * outW * 0.62)} ${f2(lensR * 0.84)} ${f2(cx + d * outW * 0.92)} ${f2(lensR * 0.4)} ${f2(cx + d * outW)} ${f2(topY)} Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.45"/><rect x="${f2(cx + d * rivX - rivRx * 1.45)}" y="${f2(rivY - rivRy * 1.9)}" width="${f2(rivRx * 2.9)}" height="${f2(rivRy * 3.8)}" rx="${f2(rivRy * 1.2)}" fill="${sFrame}"/><ellipse cx="${f2(cx + d * rivX)}" cy="${f2(rivY)}" rx="${f2(rivRx)}" ry="${f2(rivRy)}" fill="${sRivet}"/>`
      return glWrap(`${sw(lx, -1)}${sw(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + inW - 0.15)} ${f2(inTopY + 0.1)} Q22 ${f2(inTopY - lensR * 0.22)} ${f2(rx - inW + 0.15)} ${f2(inTopY + 0.1)}" fill="none" stroke="${sFrame}" stroke-linecap="round" stroke-width="1.75"/>`)
    },
    cat: () => {
      const catL = (cx: number, d: number) => `<path d="M${f2(cx + d * lensR * 1.35)} ${f2(-lensR * 0.85)} Q${f2(cx + d * lensR * 0.1)} ${f2(-lensR * 0.92)} ${f2(cx - d * lensR * 0.95)} ${f2(-lensR * 0.15)} Q${f2(cx - d * lensR * 0.72)} ${f2(lensR * 0.98)} ${f2(cx + d * lensR * 0.25)} ${f2(lensR * 0.9)} Q${f2(cx + d * lensR * 1.15)} ${f2(lensR * 0.5)} ${f2(cx + d * lensR * 1.35)} ${f2(-lensR * 0.85)} Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/>`
      return glWrap(`${catL(lx, -1)}${catL(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR * 0.9)} ${f2(-lensR * 0.15)} Q22 ${f2(-lensR * 0.45)} ${f2(rx - lensR * 0.9)} ${f2(-lensR * 0.15)}" fill="none" stroke="${glF}" stroke-width="1.2"/>`)
    },
    visor: () => {
      const vw = sep + lensR * 1.15
      return glWrap(`<rect x="${f2(22 - vw)}" y="${f2(-lensR * 0.82)}" width="${f2(vw * 2)}" height="${f2(lensR * 1.65)}" rx="${f2(lensR * 0.82)}" fill="${isSun ? lnF : acc.hasCustomGlassesColor ? acc.glassesMid : 'rgba(14,165,233,0.28)'}" fill-opacity="${isSun ? 0.96 : acc.hasCustomGlassesColor ? 0.3 : 1}" stroke="${acc.hasCustomGlassesColor ? acc.glassesMid : isSun ? '#1e293b' : '#38bdf8'}" stroke-width="1.15"/><line x1="${f2(22 - sep * 0.9)}" x2="${f2(22 + sep * 0.65)}" y1="${f2(-lensR * 0.34)}" y2="${f2(-lensR * 0.34)}" stroke="${acc.hasCustomGlassesColor ? acc.glassesLit : '#e0f2fe'}" opacity="${isSun ? '.45' : '.72'}" stroke-linecap="round" stroke-width="1.1"/>`)
    },
    monocle: () => glWrap(`<circle cx="${f2(rx)}" r="${f2(lensR * 1.02)}" fill="${lensFill}" stroke="${acc.hasCustomGlassesColor ? glF : gF}" stroke-width="1.35"/>${glint(rx)}<path d="M${f2(rx + lensR * 0.92)} ${f2(lensR * 0.38)} Q${f2(rx + lensR * 1.45)} 4.8 ${f2(rx + lensR * 0.65)} 8.6" fill="none" stroke="${acc.hasCustomGlassesColor ? acc.glassesShadow : acc.goldShadow}" stroke-dasharray="1.1 1.1" stroke-linecap="round" stroke-width=".95"/>`)
  }

  const toppers: Record<string, () => string> = {
    'side-part': () => cg(`<path d="M-14.6 10 C-15 4 -13 -1 -8 -2.6 Q-7 -3.2 -6 -2.6 C-2 -7 6 -6.3 11 -2.3 Q15 1.2 14.5 10 L12.4 7 Q12.1 2.3 9 .9 C4 -1.3 -.3 -.7 -4.2 1.2 Q-6.3 2.1 -7 1.1 Q-10 2.8 -12.2 6.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8 2.3 Q-6.7 .2 -6 -2.4" fill="none" stroke="${acc.hairLit}" stroke-width=".7"/><path d="M-4.8 -.5 Q1.6 -5 8.8 -2.2" fill="none" opacity=".45" stroke="${acc.hairLit}" stroke-width=".65" stroke-linecap="round"/>`),
    tuft: () => cg(`<path d="M-11.8 6.8 Q0 2.6 11.8 6.6" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M-13.4 7.6 C-14.2 .4 -8.4 -5.6 -1.6 -4.8 C-2.2 -7.6 2.4 -8.6 4.4 -5.2 C7.6 -7.4 11.6 -4.2 10.6 -.8 C13.8 1 14.4 4.8 12.8 7.6 C10.4 4.2 8.2 3.6 6.6 6.2 C4.8 3.2 2.4 2.8 .6 6 C-1.4 3 -4.2 3.2 -5.8 6 C-7.8 3.4 -10.8 4.6 -13.4 7.6 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-7.8 .2 Q-1.2 -4.2 6.2 -1.8" fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`),
    quiff: () => cg(`<path d="M-12.2 7.4 Q-1 2.4 11.6 6.2" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M-13.2 8 C-14.6 1.6 -11.4 -5.6 -3.6 -7.4 C4.2 -9.2 12.8 -6.8 14.4 -1.2 C15.2 1.8 13.6 5 10.8 5.8 C8.4 2 1.6 1.4 -4.6 3.8 C-8.4 5.2 -11.2 7.8 -13.2 8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 .6 C-3.2 -5.6 5.2 -6.4 11.2 -2.4" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.55"/><path d="M-4.2 2.2 Q4.4 -1.4 11.6 2.4" fill="none" opacity=".35" stroke="${acc.hairShadow}" stroke-linecap="round" stroke-width="1.1"/>`),
    curly: () => {
      const r = Math.min(1.06, s), c = (x: number, y: number, rad: number) => `<circle cx="${px(x)}" cy="${py(y)}" r="${f2(rad * r)}"/>`, pair = (x: number, y: number, rad: number) => c(-x, y, rad) + c(x, y, rad)
      return `<g fill="${acc.hairShadow}">${pair(11.6, 4.6, 4.2)}${pair(8.2, -2.4, 4.6)}</g><g fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".45">${pair(10.2, 2.2, 4.4)}${pair(5.4, -.2, 4.9)}${pair(4.8, -4, 4.5)}${c(0, -4.8, 5)}${c(0, .2, 4.6)}</g><g fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"><path d="M${px(-7.4)} ${py(-4.8)} A2.6 2.6 0 0 1 ${px(-3.6)} ${py(-5.4)}"/><path d="M${px(-1.4)} ${py(-6.4)} A2.8 2.8 0 0 1 ${px(2.4)} ${py(-6.2)}"/><path d="M${px(4.2)} ${py(-1.6)} A2.4 2.4 0 0 1 ${px(7.2)} ${py(-1)}"/></g>`
    },
    mohawk: () => cg(`<path d="M-4.6 3.8 C-5.2 -1.4 -7.2 -5.2 -4.8 -7.4 C-2.8 -6.2 -2.2 -5.6 -1.2 -4.8 C-1.8 -8.6 .6 -10.2 2.4 -9.4 C1.8 -6.8 2.6 -5.8 3.8 -5 C5.2 -7.6 8 -7.2 7.4 -3.6 C6.6 -.2 5.6 2 4.6 3.8 Q0 1.6 -4.6 3.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M1.2 -8 Q.2 -3 .4 1.4" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`),
    bob: () => cg(`<path d="M-12.6 7.4 Q0 2.4 12.6 7.4" fill="none" opacity=".22" stroke="#000" stroke-linecap="round" stroke-width="1.7"/><path d="M-14 8.8 C-14.6 -.6 -8.4 -4.8 0 -4.6 C8.4 -4.8 14.6 -.6 14 8.8 C10.8 4.6 6.2 2.2 2 4.2 C1 2 -.8 1.8 -1.8 4.4 C-6.2 2.2 -10.8 4.6 -14 8.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 -.4 Q-2.4 -3.2 5.2 -1.2" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.45"/>`),
    pigtails: () => cg(`<path d="M-11.4 6.6 Q0 2.6 11.4 6.6" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M-12.6 7.4 C-13.2 -.8 -7.2 -4.6 0 -4.2 C7.2 -4.6 13.2 -.8 12.6 7.4 C9.2 3.6 4.2 2 .6 4.8 C0 3 -.6 3 -1.2 4.8 C-4.4 2 -9.2 3.6 -12.6 7.4 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-6.8 -.8 Q0 -3 6.8 -.8" fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`),
    ponytail: () => cg(`<path d="M-11.4 6.8 Q0 2.2 11.6 6.2" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M-12.4 7.6 C-13.2 -.6 -6.6 -4.8 2.4 -4.2 C9.2 -3.6 13.4 .4 12.6 7 C8.8 3 2.2 1.4 -3.8 4.8 C-7.4 6.8 -10.6 7.6 -12.4 7.6 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-6 -.8 Q1.6 -3.2 8 -.4" fill="none" opacity=".52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`),
    'bow-hair': () => {
      const bf = acc.hasCustomTopperColor ? '#f43f5e' : hatF, bs = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow
      return `${cg(`<path d="M-13.4 8 C-14.2 .8 -8.8 -4.4 0 -4.4 C8.8 -4.4 14.2 .8 13.4 8 C9.4 4 4.8 2.2 -1.2 4.2 C-5.8 5.8 -10.2 5.6 -13.4 8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.4 .6 Q-1.4 -2.8 6.8 -.4" fill="none" opacity=".48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/>`)}<g transform="translate(${px(4.8)} ${py(-2.6)}) rotate(16)"><path d="M-1 .8 L-4.4 5.2 L-1.8 4.6 Z M1 .8 L4.4 5.2 L1.8 4.6 Z" fill="${bf}" stroke="${bs}" stroke-linejoin="round" stroke-width=".45"/><path d="M0 0 C-2.8 -4.2 -8.6 -3 -7.8 .8 C-7.2 3.6 -2.2 2.8 0 .8 Z M0 0 C2.8 -4.2 8.6 -3 7.8 .8 C7.2 3.6 2.2 2.8 0 .8 Z" fill="${bf}" stroke="${bs}" stroke-width=".55"/><circle cx="0" cy=".3" r="1.95" fill="${bf}" stroke="${bs}" stroke-width=".55"/><path d="M-5.4 -.9 Q-3.2 -1.6 -1.8 -.4 M1.8 -.4 Q3.2 -1.6 5.4 -.9" fill="none" opacity=".55" stroke="#fff" stroke-linecap="round" stroke-width=".75"/></g>`
    },
    updo: () => {
      const tf = acc.hasCustomTopperColor ? '#f43f5e' : hatF, ts = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow, td = 'M-5.4 -2.4 Q0 -.8 5.4 -2.4'
      return `${cg(`<ellipse cx="0" cy="-6.8" rx="6.5" ry="5.4" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".58"/><path d="M-3.4 -8.6 Q0 -10.8 3.6 -8" fill="none" opacity=".52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><path d="${td}" fill="none" stroke="${tf}" stroke-linecap="round" stroke-width="2.1"/><path d="${td}" fill="none" opacity=".35" stroke="${ts}" stroke-linecap="round" stroke-width=".65"/><path d="M-13.2 7.8 C-13.8 .8 -8.4 -3.6 0 -3 C8.4 -3.6 13.8 .8 13.2 7.8 C9.4 3.8 4.4 2.2 0 1.4 C-4.4 2.2 -9.4 3.8 -13.2 7.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 1.2 Q-4.2 -1.8 -.8 -.6 M.8 -.6 Q4.2 -1.8 8.8 1.2" fill="none" opacity=".48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"/>`)}<circle cx="${px(4.8)}" cy="${py(-2.8)}" r="1.15" fill="${gF}" stroke="#92400e" stroke-width=".35"/>`
    },
    beanie: () => `<circle cx="22" cy="${py(-7.4)}" r="2.8" fill="${acc.hatStripe}" stroke="${acc.hatShadow}" stroke-width=".5"/>${cg(`<path d="M-12.2 4.2 C-11.8 -4.6 -5.2 -7.4 0 -7.4 C5.2 -7.4 11.8 -4.6 12.2 4.2 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><rect x="-12.9" y="1.8" width="25.8" height="3.6" rx="1.7" fill="${acc.hatShadow}"/>`)}`,
    beret: () => `<g transform="rotate(-9 22 ${py(1)}) ${crownXf}"><path d="M-1.2 -6.8 Q-2 -9.2 -.2 -9.4" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="1.6"/><path d="M-13.8 2.2 C-16.2 -4.2 -7.4 -8.2 2.2 -7.6 C11.4 -7 16.6 -2.4 13.8 3.2 Q0 4.4 -13.8 2.2 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".6"/><path d="M-11.4 2.4 Q0 4.6 11.4 2.8" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="2"/><path d="M-8.4 -3.4 Q-.6 -6.2 7.4 -3.8" fill="none" opacity=".42" stroke="${acc.hatLit}" stroke-linecap="round" stroke-width="1.45"/></g>`,
    cowboy: () => {
      const cf = acc.hasCustomTopperColor ? hatF : lF, cs = acc.hasCustomTopperColor ? acc.hatShadow : '#3b200d'
      return `${cg(`<path d="M-18.2 -.8 C-16.4 4.6 -7.6 5.4 0 4.8 C7.6 5.4 16.4 4.6 18.2 -.8 C15.2 2 8.2 2.6 0 2.2 C-8.2 2.6 -15.2 2 -18.2 -.8 Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.2 2.4 C-10.4 -3.2 -8.4 -8.6 -4.4 -8.8 C-1.8 -8.8 -1.2 -6.8 0 -6.8 C1.2 -6.8 1.8 -8.8 4.4 -8.8 C8.4 -8.6 10.4 -3.2 10.2 2.4 Q0 3.8 -10.2 2.4 Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.1 .4 Q0 2.2 10.1 .4 L10.2 2.4 Q0 4 -10.2 2.4 Z" fill="#2b190d"/>`)}<rect x="20.6" y="${f2(cy + 0.9)}" width="2.8" height="2.1" rx=".45" fill="${gF}"/>`
    },
    cap: () => `<circle cx="22" cy="${py(-7.4)}" r="1.3" fill="${acc.hatShadow}"/>${cg(`<path d="M-12.6 3.4 C-12.4 -4.8 -5.8 -7.4 0 -7.4 C5.8 -7.4 12.4 -4.8 12.6 3.4 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><path d="M-12.4 2.6 Q0 .6 14.8 3.6 C16.6 4.4 15.6 6.4 11.6 6.2 Q-1 4.2 -12.4 4.2 Z" fill="${acc.hatShadow}" stroke="${acc.hatLit}" stroke-width=".35"/>`)}`,
    crown: () => {
      const cf = acc.hasCustomTopperColor ? hatF : gF, cs = acc.hasCustomTopperColor ? acc.hatShadow : '#92400e', cb = acc.hasCustomTopperColor ? acc.hatShadow : '#d97706'
      return `${cg(`<path d="M-10.2 2.8 L-11.4 -6.8 L-5 -1.8 L0 -9.2 L5 -1.8 L11.4 -6.8 L10.2 2.8 Q0 4.6 -10.2 2.8 Z" fill="${cf}" stroke="${cs}" stroke-width=".65"/><path d="M-10.2 1 Q0 2.8 10.2 1 L10.2 2.8 Q0 4.6 -10.2 2.8 Z" fill="${cb}" opacity=".55"/>`)}<circle cx="22" cy="${py(-9.4)}" r="1.25" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(-11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="22" cy="${py(-0.2)}" r="1.45" fill="#ef4444"/><circle cx="${px(-5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/><circle cx="${px(5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/>`
    },
    tophat: () => `<g transform="rotate(-6 22 ${py(1.2)})">${cg(`<ellipse cx="0" cy="2.2" rx="13.8" ry="2.8" fill="${acc.hasCustomTopperColor ? acc.hatShadow : '#171b24'}" stroke="rgba(255,255,255,0.22)" stroke-width=".55"/><path d="M-8.4 1.8 L-9.8 -10.6 Q0 -12.2 9.8 -10.6 L8.4 1.8 Q0 3.4 -8.4 1.8 Z" fill="${acc.hasCustomTopperColor ? hatF : '#232938'}" stroke="rgba(255,255,255,0.18)" stroke-width=".55"/><path d="M-8.7 -1.2 Q0 .6 8.7 -1.2 L8.4 1.6 Q0 3.2 -8.4 1.6 Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/><path d="M-5.2 -9.8 L-4.6 -1.8" opacity=".34" stroke="#fff" stroke-linecap="round" stroke-width="1.45"/>`)}<rect x="20.6" y="${f2(cy - 0.1)}" width="2.8" height="2.2" rx=".45" fill="${gF}"/></g>`,
    wizard: () => {
      const ws = acc.hasCustomTopperColor ? acc.hatLit : '#5b4ba3'
      return `${cg(`<ellipse cx="0" cy="2.2" rx="16.2" ry="3.1" fill="${acc.hasCustomTopperColor ? acc.hatShadow : '#2e235c'}" stroke="${ws}" stroke-width=".6"/><path d="M-10.2 1.8 C-9 -5 -3.6 -10.8 4.8 -12.2 C9.4 -12.8 11.6 -9.4 8.6 -8.6 C5.4 -8.4 7.4 -3.2 10.2 1.8 Q0 3.8 -10.2 1.8 Z" fill="${acc.hasCustomTopperColor ? hatF : '#3b2d75'}" stroke="${ws}" stroke-width=".6"/><path d="M-9.8 -.2 Q0 1.8 9.8 -.2 L10.2 1.8 Q0 3.6 -10.2 1.8 Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/>`)}<path transform="translate(22 ${cy})" d="M0 -6.2 L.8 -4.2 L2.8 -3.4 L.8 -2.6 L0 -.6 L-.8 -2.6 L-2.8 -3.4 L-.8 -4.2 Z" fill="${gF}"/>`
    },
    sprout: () => `<g transform="translate(0 ${cy})" stroke="${acc.hasCustomTopperColor ? acc.hatShadow : '#15803d'}"><path d="M22 1.8 Q21.8 -3.4 23 -6" fill="none" stroke-linecap="round" stroke-width="1.6"/><path d="M22.2 -4 C17.8 -8.8 13 -6.2 16 -2.8 C18 -1.6 20.6 -2.4 22.2 -4 Z" fill="${acc.hasCustomTopperColor ? acc.hatLit : '#4ade80'}" stroke-width=".55"/><path d="M22.8 -4.8 C27.2 -9.4 31.8 -6.2 28.4 -3 C26.4 -2 24 -3 22.8 -4.8 Z" fill="${acc.hasCustomTopperColor ? acc.hatMid : '#22c55e'}" stroke-width=".55"/></g>`,
    halo: () => { const hl = `cx="22" cy="${py(-5.2)}" rx="${f2(10.2 * s)}" ry="2.8" fill="none"`; return `<ellipse ${hl} opacity=".35" stroke="${acc.hasCustomTopperColor ? acc.hatLit : '#fde047'}" stroke-width="3.6"/><ellipse ${hl} stroke="${acc.hasCustomTopperColor ? hatF : gF}" stroke-width="1.7"/>` }
  }

  const necks: Record<string, () => string> = {
    bowtie: () => `<g transform="translate(0 ${chin})"><path d="M22 0 L14 -3.5 Q13 0 14 3.5 Z M22 0 L30 -3.5 Q31 0 30 3.5 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><rect x="20.3" y="-1.8" width="3.4" height="3.6" rx="1.3" fill="${acc.neckShadow}"/></g>`,
    scarf: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.68)} -3.4 Q22 0.8 ${f1(22 + side * 0.68)} -3.4 Q${f1(22 + side * 0.72)} 0.6 ${f1(22 + side * 0.56)} 2 Q22 4.4 ${f1(22 - side * 0.56)} 2 Q${f1(22 - side * 0.72)} 0.6 ${f1(22 - side * 0.68)} -3.4 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M25 0.8 L29.8 0.2 L31.2 7.2 Q28.2 7.8 25.8 6.8 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><line x1="26.2" x2="30.3" y1="4.6" y2="4.4" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="1.15"/></g>`,
    tie: () => `<g transform="translate(0 ${chin})"><path d="M16 -2.6 L21.6 -.6 L18.2 1.6 Z M28 -2.6 L22.4 -.6 L25.8 1.6 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".45"/><path d="M20.4 .4 L23.6 .4 L25.4 9.2 L22 12.2 L18.6 9.2 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M20.2 4.2 L24.1 3 M19.5 7.4 L24.6 6" opacity=".62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width=".95"/><path d="M19.8 -1.4 L24.2 -1.4 L23.3 1.4 L20.7 1.4 Z" fill="${acc.neckShadow}"/></g>`,
    headphones: () => {
      const cf = acc.hasCustomNeckColor ? nkF : '#1f2430', cr = acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8', ci = acc.hasCustomNeckColor ? acc.neckShadow : '#475569'
      const cup = (o1: number, o2: number, o3: number) => `<rect x="${f1(22 + o1)}" y="-5.7" width="5.2" height="11.4" rx="3.1" fill="${cf}" stroke="${cr}" stroke-width="1.1"/><rect x="${f1(22 + o2)}" y="-2.8" width="2" height="5.6" rx="1.4" fill="${ci}"/><rect x="${f1(22 + o3)}" y="-4.3" width="2" height="8.6" rx="1.6" fill="#334155"/>`
      return `<g transform="translate(0 ${m.earY})">${cup(-side - 3.8, -side - 2.6, -side - 0.4)}${cup(side - 1.4, side + 0.6, side - 1.6)}</g>`
    },
    bandana: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.62)} -2.8 Q22 .4 ${f1(22 + side * 0.62)} -2.8 L22 6.4 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><g fill="${acc.neckStripe}" opacity=".82"><circle cx="22" cy="1.6" r=".85"/><circle cx="19.3" cy=".6" r=".65"/><circle cx="24.7" cy=".6" r=".65"/></g></g>`,
    pearls: () => {
      const pf = acc.hasCustomNeckColor ? nkF : prF, ps = acc.hasCustomNeckColor ? acc.neckShadow : '#94a3b8', span = side * 0.62
      const beads = [[-1.0, 1.42], [-0.68, 1.62], [-0.35, 1.82], [0, 2.02], [0.35, 1.82], [0.68, 1.62], [1.0, 1.42]].map(([u, r]) => {
        const cx = 22 + u * span, cyP = -2.2 + (1 - u * u) * 3.5
        return `<circle cx="${f2(cx)}" cy="${f2(cyP)}" r="${f2(r)}" fill="${pf}" stroke="${ps}" stroke-width=".45"/><circle cx="${f2(cx - r * 0.32)}" cy="${f2(cyP - r * 0.34)}" r="${f2(r * 0.28)}" fill="#fff" opacity=".9"/>`
      }).join('')
      return `<g transform="translate(0 ${chin})"><path d="M${f2(22 - span)} -2.2 Q22 4.6 ${f2(22 + span)} -2.2" fill="none" stroke="${ps}" stroke-width=".6" opacity=".55"/>${beads}</g>`
    },
    'star-necklace': () => {
      const ch = acc.hasCustomNeckColor ? acc.neckMid : '#f59e0b', sf = acc.hasCustomNeckColor ? nkF : gF, ss = acc.hasCustomNeckColor ? acc.neckShadow : '#92400e', span = side * 0.58
      return `<path d="M${f2(22 - span)} ${f2(chin - 2.4)} Q22 ${f2(chin + 4.8)} ${f2(22 + span)} ${f2(chin - 2.4)}" fill="none" stroke="${ch}" stroke-linecap="round" stroke-width="1.15"/><circle cx="22" cy="${f2(chin + 1.3)}" r=".85" fill="none" stroke="${ch}" stroke-width=".7"/><g transform="translate(22 ${f2(chin + 4.3)})"><path d="M0 -3.65L.97 -1.33L3.47 -1.13L1.57 .51L2.15 2.95L0 1.65L-2.15 2.95L-1.57 .51L-3.47 -1.13L-.97 -1.33Z" fill="${sf}" stroke="${ss}" stroke-linejoin="round" stroke-width=".5"/><circle cx="-.9" cy="-.9" r=".62" fill="#fff" opacity=".88"/></g>`
    }
  }

  const drawSlot = (slot: BotlingSlot, map: Record<string, () => string>, onBack: (b: string) => void) => {
    const tok = cfg[slot]
    if (!tok || (slot === 'topper' && tok === 'cat-ears')) return ''
    if (map[tok]) return map[tok]()
    const res = pack(slot, tok)
    if (res?.back) onBack(res.back)
    return res?.front ?? ''
  }

  const flair = drawSlot('flair', flairs, b => { backFlair += b })
  const gl = drawSlot('glasses', glassesMap, b => { backGl += b })
  const top = drawSlot('topper', toppers, b => { backTop += b })
  const nk = drawSlot('neck', necks, b => { backHp += b })

  return {
    back: wrap(backHp, nkXf) + wrap(backTop, topXf) + wrap(backGl, glXf) + wrap(backFlair, flairXf),
    flair: flairCustomScaled ? flair : wrap(flair, flairXf),
    glasses: wrap(gl, glXf), topper: wrap(top, topXf), neck: wrap(nk, nkXf)
  }
}
