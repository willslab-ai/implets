import { isFacialHair, isHairTopper } from './palette.js'
import { clamp, impletEyeScale, scaleAround, variantMetrics } from './geometry.js'
import { resolvePackItem } from './packs.js'
import type { ImpletAccessoryAnchors, ImpletAccessoryPalette, ImpletConfig, ImpletPalette, ImpletSlot } from './types.js'

export interface RenderedAccessoryParts { back: string; flair: string; glasses: string; topper: string; neck: string }

const f2 = (n: number) => n.toFixed(2), f1 = (n: number) => n.toFixed(1)
const wrap = (inner: string, xf: string) => (inner && xf ? `<g transform="${xf}">${inner}</g>` : inner)

export function renderAccessoryParts(cfg: ImpletConfig, uid: string, p: ImpletPalette, acc: ImpletAccessoryPalette): RenderedAccessoryParts {
  const m = variantMetrics(cfg.variant), { crownScale: s, crownY: cy, sideRx: side, chinY: chin, eyeY } = m
  const es = impletEyeScale(cfg.eyeSize), sep = m.eyeSep * es.sep
  const lensR = Math.min(sep * 0.92, Math.max(3.6, Math.min(6.4, m.eyeH * es.h * 0.58)))
  const lx = 22 - sep, rx = 22 + sep, cheekY = Math.min(chin - 2.4, eyeY + m.eyeH * es.h * 0.56 + 1.8)
  const anchors: ImpletAccessoryAnchors = { metrics: m, eyeSep: sep, eyeY, lensR, cheekY, uid }

  const topXf = scaleAround(22, cy + 2, cfg.topperScale || 1), glXf = scaleAround(22, eyeY, cfg.glassesScale || 1)
  const nkXf = scaleAround(22, cfg.neck === 'headphones' ? m.earY : chin, cfg.neckScale || 1)
  const flY = ['beard', 'goatee', 'long-beard'].includes(cfg.flair) ? chin - 1.5 : cheekY + 1
  const flairXf = cfg.flair === 'sparkle' ? scaleAround(22 + side + 1.2, cy + 5.3, cfg.flairScale || 1) : scaleAround(22, flY, cfg.flairScale || 1)

  const u = (k: string) => `url(#${k}-${uid})`
  const hF = u(cfg.topperWisdom && isHairTopper(cfg.topper) ? 'hw' : 'hr'), flF = u(cfg.flairWisdom && isFacialHair(cfg.flair) ? 'fw' : 'fl')
  const hatF = u('ht'), glF = u('gl'), nkF = u('nk'), gF = u('gd'), lF = u('lt'), lnF = u('ln'), prF = u('pr')
  const px = (dx: number) => f2(22 + dx * s), py = (dy: number) => f2(cy + dy)
  const crownXf = `translate(22 ${cy}) scale(${s} 1)`, cg = (inner: string) => `<g transform="${crownXf}">${inner}</g>`
  const pack = (slot: ImpletSlot, tok: string) => resolvePackItem(slot, tok)?.draw(anchors, p, acc)

  let backHp = '', backTop = '', backFlair = '', backGl = ''
  if (cfg.neck === 'headphones') {
    backHp = `<path d="M${f1(22 - side - 1.2)} ${f1(m.earY - 1)}C${f1(22 - side - 2)} ${f1(cy - 7.4)} ${f1(22 + side + 2)} ${f1(cy - 7.4)} ${f1(22 + side + 1.2)} ${f1(m.earY - 1)}" fill="none" stroke="${acc.hasCustomNeckColor ? acc.neckShadow : '#242936'}" stroke-linecap="round" stroke-width="3.5"/><path d="M${f1(22 - side * 0.55)} ${f1(cy - 4.1)}Q22 ${f1(cy - 6.8)} ${f1(22 + side * 0.55)} ${f1(cy - 4.1)}" fill="none" opacity=".7" stroke="${acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8'}" stroke-linecap="round" stroke-width="1.15"/>`
  }

  const sym = (y0: number, segs: [number, number, number, number, number, number][], fn = f1) => {
    let d = `M22 ${fn(y0)}`
    for (const [a, b, c, e, x, y] of segs) d += `C${fn(22 - a)} ${fn(b)} ${fn(22 - c)} ${fn(e)} ${fn(22 - x)} ${fn(y)}`
    const last = segs[segs.length - 1]
    if (last[4]) d += `L${fn(22 + last[4])} ${fn(last[5])}`
    for (let i = segs.length - 1; i >= 0; i--) {
      const [a, b, c, e] = segs[i]
      const [px0, py0] = i ? [segs[i - 1][4], segs[i - 1][5]] : [0, y0]
      d += `C${fn(22 + c)} ${fn(e)} ${fn(22 + a)} ${fn(b)} ${fn(22 + px0)} ${fn(py0)}`
    }
    return `${d}Z`
  }

  const backToppers: Record<string, () => string> = {
    bob: () => `<path d="${sym(cy - 4.2, [[side * 0.86, cy - 4.2, side + 2.6, cy + 4.4, side + 2.5, m.earY + 3], [side + 2.3, chin - 3.2, side - 0.8, chin + 0.4, side - 4.4, chin - 0.8]])}" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width=".6"/>`,
    pigtails: () => [-1, 1].map(d => {
      const ex = f1(22 + d * side * 0.84), ey = f1(cy + 3.6)
      return `<path d="M${f1(22 + d * side * 0.72)} ${f1(cy + 2.6)}C${f1(22 + d * (side + 5.4))} ${f1(cy + 0.8)} ${f1(22 + d * (side + 7.6))} ${f1(m.earY + 3.6)} ${f1(22 + d * (side + 4.4))} ${f1(m.earY + 8.6)}C${f1(22 + d * (side + 2.4))} ${f1(m.earY + 10.2)} ${f1(22 + d * (side - 0.6))} ${f1(m.earY + 7.2)} ${f1(22 + d * (side + 0.2))} ${f1(m.earY + 3.6)}C${f1(22 + d * side * 0.7)} ${f1(cy + 6.4)} ${f1(22 + d * side * 0.62)} ${f1(cy + 5)} ${f1(22 + d * side * 0.72)} ${f1(cy + 2.6)}Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><ellipse cx="${ex}" cy="${ey}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".4" transform="rotate(${d * 25} ${ex} ${ey})"/>`
    }).join(''),
    ponytail: () => {
      const ex = f1(22 + 7.8 * s), ey = f1(cy + 1)
      return `<path d="M${f1(22 + 6.4 * s)} ${f1(cy + 0.4)}C${f1(22 + 15.6 * s)} ${f1(cy - 5.2)} ${f1(22 + side + 7.6)} ${f1(cy + 5.6)} ${f1(22 + side + 3.8)} ${f1(m.earY + 8.6)}C${f1(22 + side + 1.2)} ${f1(m.earY + 9.4)} ${f1(22 + side + 0.2)} ${f1(m.earY + 4.8)} ${f1(22 + side + 1.4)} ${f1(m.earY + 0.2)}C${f1(22 + 10.6 * s)} ${f1(cy + 1.6)} ${f1(22 + 8.4 * s)} ${f1(cy + 2.6)} ${f1(22 + 6.4 * s)} ${f1(cy + 2.8)}Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><ellipse cx="${ex}" cy="${ey}" rx="2.5" ry="1.6" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".4" transform="rotate(30 ${ex} ${ey})"/>`
    },
    'bow-hair': () => `<path d="${sym(cy - 3.6, [[side * 0.92, cy - 3.6, side + 2.2, cy + 4.2, side + 1.8, m.earY + 4.4], [side + 1, m.earY + 8.2, side - 3.2, m.earY + 7.6, side - 5, m.earY + 4.8]])}" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width=".58"/>`,
    updo: () => `<path d="${sym(cy - 3.2, [[side * 0.84, cy - 3, side + 0.9, cy + 3.8, side - 0.6, cy + 8.4]])}" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/>`,
    'cat-ears': () => ([-1, 1] as const).map(d => {
      const fill = d < 0 ? (acc.hasCustomTopperColor ? acc.hatMid : p.mid) : (acc.hasCustomTopperColor ? acc.hatShadow : p.shadow)
      return `<path d="M${f1(22 + d * 10.8 * s)} ${f1(cy + 5.8)}L${f1(22 + d * 12 * s)} ${f1(cy - 5.2)}Q${f1(22 + d * 11.8 * s)} ${f1(cy - 6.8)} ${f1(22 + d * 10.2 * s)} ${f1(cy - 5.8)}L${f1(22 + d * 2.8 * s)} ${f1(cy + 0.8)}Z" fill="${fill}" stroke="${p.edgeStroke}" stroke-width=".75"/><path d="M${f1(22 + d * 9.8 * s)} ${f1(cy + 3.4)}L${f1(22 + d * 10.5 * s)} ${f1(cy - 3.2)}L${f1(22 + d * 5 * s)} ${f1(cy + 1)}Z" fill="${acc.innerEar}"/>`
    }).join(''),
    'side-part': () => wrap(`<path d="M-14.6 10Q-15-2 0-3Q15-4 14.5 10Q0 17-14.6 10Z" fill="${hF}"/>`, crownXf)
  }
  if (backToppers[cfg.topper]) backTop = backToppers[cfg.topper]()

  const fs = cfg.flairScale || 1
  let flairCustomScaled = false
  const flairs: Record<string, () => string> = {
    freckles: () => `<g transform="translate(0 ${f2(cheekY)})" fill="${acc.freckle}" opacity="${acc.hasCustomFlairColor ? 0.78 : 1}">${[-1, 1].map(d => `<circle cx="${f2(22 + d * (sep + 3.2))}" cy="-.3" r=".95"/><circle cx="${f2(22 + d * (sep + 1.1))}" cy=".7" r=".85"/><circle cx="${f2(22 + d * (sep + 4.1))}" cy="1.4" r=".78"/>`).join('')}</g>`,
    blush: () => [-1, 1].map(d => `<g transform="translate(${f2(22 + d * (sep + 2.6))} ${f2(cheekY + 0.2)})"><ellipse rx="3" ry="1.65" fill="${acc.hasCustomFlairColor ? acc.flairMid : '#fb7185'}" opacity=".62"/><path d="M-1 .4L-.2-.5M.4 .5L1.2-.4" stroke="${acc.hasCustomFlairColor ? acc.flairLit : '#ffe4e6'}" stroke-linecap="round" stroke-width=".65" opacity=".55"/></g>`).join(''),
    earrings: () => {
      flairCustomScaled = true
      const ey = m.earY + 1.6, rc = acc.hasCustomFlairColor ? acc.flairMid : '#f59e0b', rs = acc.hasCustomFlairColor ? acc.flairShadow : '#b45309', df = acc.hasCustomFlairColor ? flF : prF
      return [22 - side - 0.4, 22 + side + 0.4].map(ex => wrap(`<g transform="translate(${f2(ex)} ${f2(ey)})"><circle cy="-.8" r="1.15" fill="${rc}" stroke="${rs}" stroke-width=".45"/><circle cy="1.2" r="1.45" fill="none" stroke="${rc}" stroke-width=".85"/><path d="M0 1.8C-1.8 3.6-1.6 5.8 0 6C1.6 5.8 1.8 3.6 0 1.8Z" fill="${df}" stroke="${rs}" stroke-width=".45"/><circle cx="-.45" cy="3.8" r=".45" fill="#fff" opacity=".85"/></g>`, scaleAround(ex, ey, fs))).join('')
    },
    mustache: () => {
      const curl = `<path d="M0 .6C-1.8-2-6-1.4-8 1C-9.2 2.2-10.6 1.2-10.2-.4C-11.2 1.6-9.8 4-7.2 3.4C-4.2 2.8-1.4 2.6 0 1.8Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width=".5"/><path d="M-6.2 .6Q-3.6-.6-1.4 .6" fill="none" opacity=".45" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".75"/>`
      return `<g transform="translate(22 ${f2(cheekY)})">${curl}<g transform="scale(-1 1)">${curl}</g></g>`
    },
    beard: () => {
      const bw = side * 0.78, topY = Math.min(chin - 5.1, Math.max(cheekY - 0.1, eyeY + 4.1)), botY = chin + 0.65
      return `<path d="${sym(topY + 1.1, [[bw * 0.38, topY + 3, bw * 0.72, topY + 3, bw, topY + 0.5], [bw * 1.02, topY + 4.8, bw * 0.62, botY + 0.2, 0, botY + 0.45]], f2)}" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".45"/>`
    },
    goatee: () => `<g fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round"><path transform="translate(0 ${f2(Math.min(chin - 4.4, Math.max(cheekY + 0.6, eyeY + 4.2)))})" d="M22 .2C20.1-1.1 17.6-.4 16.9 1.1C18.3 1.7 20.5 1.3 22 .9C23.5 1.3 25.7 1.7 27.1 1.1C26.4-.4 23.9-1.1 22 .2Z" stroke-width=".48"/><g transform="translate(0 ${f2(chin)})"><path d="M17.5-2.2Q22-.3 26.5-2.2C26.8 1.1 24.7 3.2 22 3.6C19.3 3.2 17.2 1.1 17.5-2.2Z" stroke-width=".52"/><path d="M19.6-.3Q21.6 1.8 22.8 1.6" fill="none" opacity=".46" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".85"/></g></g>`,
    'long-beard': () => {
      const bw = side * 0.74, topY = Math.min(chin - 5, Math.max(cheekY - 0.2, eyeY + 3.8)), tipY = chin + 8.2
      return `<path d="${sym(topY + 1.2, [[bw * 0.32, topY + 2.8, bw * 0.68, topY + 2.9, bw, topY], [bw * 1.08, chin - 0.6, bw * 0.75, chin + 4.7, 0, tipY]], f2)}" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${f2(22 - bw * 0.44)} ${f2(topY + 3.8)}Q${f2(22 - bw * 0.36)} ${f2(chin + 2.4)} 20.6 ${f2(chin + 5.6)}M${f2(22 + bw * 0.36)} ${f2(topY + 4.2)}Q${f2(22 + bw * 0.26)} ${f2(chin + 2.6)} 23.4 ${f2(chin + 5.4)}" fill="none" opacity=".42" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".9"/>`
    },
    sideburns: () => {
      flairCustomScaled = true
      const ty = Math.max(cy + 4.2, m.earY - 5.2), by = Math.min(chin - 1.0, m.earY + 7.6)
      return ([[22 - side * 0.96, 1], [22 + side * 0.96, -1]] as const).map(([x, inward]) => {
        const e = (o: number) => f2(x + inward * o)
        return wrap(`<path d="M${e(-.8)} ${f2(ty)}C${e(-1.9)} ${f2(m.earY + 1)} ${e(-1.4)} ${f2(by - 1.4)} ${e(.2)} ${f2(by + .3)}Q${e(3.2)} ${f2(by + 2.1)} ${e(7)} ${f2(by - 1)}C${e(5.4)} ${f2(by - 3.8)} ${e(3.8)} ${f2(m.earY - .8)} ${e(4)} ${f2(ty - .8)}Q${e(1.4)} ${f2(ty - 1.9)} ${e(-.8)} ${f2(ty)}Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${e(1.1)} ${f2(ty + 1.2)}Q${e(1)} ${f2(m.earY + 2.4)} ${e(4)} ${f2(by - 1.2)}" fill="none" opacity=".55" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".95"/>`, scaleAround(x + inward * 2.2, m.earY + 1, fs))
      }).join('')
    },
    sparkle: () => `<g transform="translate(${f1(22 + side + 1.2)} ${f1(cy + 5.3)})" fill="${acc.hasCustomFlairColor ? acc.flairLit : acc.goldLit}" stroke="${acc.hasCustomFlairColor ? acc.flairShadow : acc.goldShadow}" stroke-width=".35"><path d="M0-3.3L.9-.9L3.3 0L.9 .9L0 3.3L-.9 .9L-3.3 0L-.9-.9Z"/><circle cx="-3" cy="-3.7" r=".95" stroke="none"/></g>`
  }

  const isSun = cfg.glassesTint === 'sun' || (cfg.glassesTint !== 'clear' && (cfg.glasses === 'shades' || cfg.glasses === 'aviator')), lensFill = isSun ? lnF : 'rgba(255,255,255,0.16)'
  const glint = (cx: number) => isSun ? `<line x1="${f2(cx - lensR * 0.48)}" y1="${f2(-lensR * 0.42)}" x2="${f2(cx - lensR * 0.08)}" y2="${f2(-lensR * 0.02)}" stroke="#fff" stroke-linecap="round" stroke-width=".9" opacity=".32"/>` : ''
  const glWrap = (inner: string) => `<g transform="translate(0 ${f2(eyeY)})">${inner}</g>`
  const rFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#1e2432', sFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#0e1118', sRivet = acc.hasCustomGlassesColor ? acc.glassesLit : '#cbd5e1'
  const glassesMap: Record<string, () => string> = {
    aviator: () => {
      // Teardrop lenses that droop toward the nose, a thin metal rim, a straight brow bar over a curved
      // nose bridge, and hinge rivets. K enlarges the lens past lensR. OFF nudges each lens outward
      // just enough to leave a small gap for the double bridge, so the lenses still cover the eyes'
      // inner edges (like Wayfarer) on close-set eyes. Silver by default.
      const K = 1.12, OFF = clamp((0.96 * K * lensR - Math.min(0.96 * K * lensR, sep - 1.1)) / lensR, 0, 0.26), rim = acc.hasCustomGlassesColor ? acc.glassesMid : '#94a3b8', hi = acc.hasCustomGlassesColor ? acc.glassesLit : '#f1f5f9'
      const at = (cx: number, d: number) => (u: number, v: number) => `${f2(cx + d * (u * K + OFF) * lensR)} ${f2(v * K * lensR)}`
      const inX = (cx: number, d: number) => cx + d * (OFF - 0.7 * K) * lensR, browY = -0.9 * K * lensR, bridgeY = -0.32 * K * lensR
      const side = ([cx, d]: readonly [number, number]) => {
        const q = at(cx, d)
        const shape = `M${q(-.62, -.86)}Q${q(.3, -1)} ${q(1.16, -.9)}C${q(1.42, -.84)} ${q(1.42, -.3)} ${q(1.2, .25)}C${q(.92, .95)} ${q(.3, 1.38)} ${q(-.3, 1.3)}C${q(-.82, 1.22)} ${q(-.96, .5)} ${q(-.88, -.2)}C${q(-.84, -.6)} ${q(-.76, -.84)} ${q(-.62, -.86)}Z`
        const shine = isSun ? `<path d="M${q(-.45, -.5)}L${q(.1, .12)}" stroke="#fff" stroke-linecap="round" stroke-width=".9" opacity=".32"/>` : ''
        return `<path d="${shape}" fill="${lensFill}" stroke="${rim}" stroke-linejoin="round" stroke-width=".7"/><path d="${shape}" fill="none" stroke="${hi}" stroke-width=".25" opacity=".7"/>${shine}<circle cx="${f2(cx + d * (1.3 * K + OFF) * lensR)}" cy="${f2(-0.86 * K * lensR)}" r=".6" fill="${hi}" stroke="${rim}" stroke-width=".25"/>`
      }
      const lxIn = inX(lx, -1), rxIn = inX(rx, 1)
      return glWrap(`${([[lx, -1], [rx, 1]] as const).map(side).join('')}<path d="M${f2(lxIn)} ${f2(browY)}L${f2(rxIn)} ${f2(browY)}" stroke="${rim}" stroke-linecap="round" stroke-width=".85"/><path d="M${f2(lxIn + 0.2)} ${f2(bridgeY)}Q22 ${f2(bridgeY - lensR * 0.42)} ${f2(rxIn - 0.2)} ${f2(bridgeY)}" fill="none" stroke="${rim}" stroke-linecap="round" stroke-width=".7"/>`)
    },
    round: () => glWrap(`${[lx, rx].map(cx => `<circle cx="${f2(cx)}" r="${f2(lensR)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/>`).join('')}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR - 0.2)} 0Q22-1.3 ${f2(rx - lensR + 0.2)} 0" fill="none" stroke="${rFrame}" stroke-width="1.15"/>`),
    shades: () => {
      const outW = lensR * 1.24, inW = Math.min(lensR * 0.94, Math.max(2.1, sep - 1.55)), topY = -lensR * 0.82, inTopY = -lensR * 0.72, botY = lensR * 0.9
      const rivX = outW * 0.97, rivY = topY + lensR * 0.04, rivRx = Math.max(0.45, lensR * 0.115), rivRy = Math.max(0.24, lensR * 0.058)
      const sw = (cx: number, d: number) => `<path d="M${f2(cx + d * outW)} ${f2(topY)}Q${f2(cx)} ${f2(-lensR * 0.94)} ${f2(cx - d * inW)} ${f2(inTopY)}C${f2(cx - d * inW * 0.96)} ${f2(lensR * 0.7)} ${f2(cx - d * inW * 0.48)} ${f2(botY + lensR * 0.04)} ${f2(cx + d * lensR * 0.08)} ${f2(botY)}C${f2(cx + d * outW * 0.62)} ${f2(lensR * 0.84)} ${f2(cx + d * outW * 0.92)} ${f2(lensR * 0.4)} ${f2(cx + d * outW)} ${f2(topY)}Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.45"/><rect x="${f2(cx + d * rivX - rivRx * 1.45)}" y="${f2(rivY - rivRy * 1.9)}" width="${f2(rivRx * 2.9)}" height="${f2(rivRy * 3.8)}" rx="${f2(rivRy * 1.2)}" fill="${sFrame}"/><ellipse cx="${f2(cx + d * rivX)}" cy="${f2(rivY)}" rx="${f2(rivRx)}" ry="${f2(rivRy)}" fill="${sRivet}"/>`
      return glWrap(`${sw(lx, -1)}${sw(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + inW - 0.15)} ${f2(inTopY + 0.1)}Q22 ${f2(inTopY - lensR * 0.22)} ${f2(rx - inW + 0.15)} ${f2(inTopY + 0.1)}" fill="none" stroke="${sFrame}" stroke-linecap="round" stroke-width="1.75"/>`)
    },
    cat: () => {
      const catL = (cx: number, d: number) => `<path d="M${f2(cx + d * lensR * 1.35)} ${f2(-lensR * 0.85)}Q${f2(cx + d * lensR * 0.1)} ${f2(-lensR * 0.92)} ${f2(cx - d * lensR * 0.95)} ${f2(-lensR * 0.15)}Q${f2(cx - d * lensR * 0.72)} ${f2(lensR * 0.98)} ${f2(cx + d * lensR * 0.25)} ${f2(lensR * 0.9)}Q${f2(cx + d * lensR * 1.15)} ${f2(lensR * 0.5)} ${f2(cx + d * lensR * 1.35)} ${f2(-lensR * 0.85)}Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/>`
      return glWrap(`${catL(lx, -1)}${catL(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR * 0.9)} ${f2(-lensR * 0.15)}Q22 ${f2(-lensR * 0.45)} ${f2(rx - lensR * 0.9)} ${f2(-lensR * 0.15)}" fill="none" stroke="${glF}" stroke-width="1.2"/>`)
    },
    visor: () => {
      const vw = sep + lensR * 1.15
      return glWrap(`<rect x="${f2(22 - vw)}" y="${f2(-lensR * 0.82)}" width="${f2(vw * 2)}" height="${f2(lensR * 1.65)}" rx="${f2(lensR * 0.82)}" fill="${isSun ? lnF : acc.hasCustomGlassesColor ? acc.glassesMid : 'rgba(14,165,233,0.28)'}" fill-opacity="${isSun ? 0.96 : acc.hasCustomGlassesColor ? 0.3 : 1}" stroke="${acc.hasCustomGlassesColor ? acc.glassesMid : isSun ? '#1e293b' : '#38bdf8'}" stroke-width="1.15"/><line x1="${f2(22 - sep * 0.9)}" x2="${f2(22 + sep * 0.65)}" y1="${f2(-lensR * 0.34)}" y2="${f2(-lensR * 0.34)}" stroke="${acc.hasCustomGlassesColor ? acc.glassesLit : '#e0f2fe'}" opacity="${isSun ? '.45' : '.72'}" stroke-linecap="round" stroke-width="1.1"/>`)
    },
    monocle: () => glWrap(`<circle cx="${f2(rx)}" r="${f2(lensR * 1.02)}" fill="${lensFill}" stroke="${acc.hasCustomGlassesColor ? glF : gF}" stroke-width="1.35"/>${glint(rx)}<path d="M${f2(rx + lensR * 0.92)} ${f2(lensR * 0.38)}Q${f2(rx + lensR * 1.45)} 4.8 ${f2(rx + lensR * 0.65)} 8.6" fill="none" stroke="${acc.hasCustomGlassesColor ? acc.glassesShadow : acc.goldShadow}" stroke-dasharray="1.1 1.1" stroke-linecap="round" stroke-width=".95"/>`)
  }

  const toppers: Record<string, () => string> = {
    'side-part': () => cg(`<path d="M-14.6 10C-15 4-13-1-8-2.6Q-7-3.2-6-2.6C-2-7 6-6.3 11-2.3Q15 1.2 14.5 10L12.4 7Q12.1 2.3 9 .9C4-1.3-.3-.7-4.2 1.2Q-6.3 2.1-7 1.1Q-10 2.8-12.2 6.8Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8 2.3Q-6.7 .2-6-2.4" fill="none" stroke="${acc.hairLit}" stroke-width=".7"/><path d="M-4.8-.5Q1.6-5 8.8-2.2" fill="none" opacity=".45" stroke="${acc.hairLit}" stroke-width=".65" stroke-linecap="round"/>`),
    tuft: () => cg(`<path d="M-11.8 6.8Q0 2.6 11.8 6.6" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M-13.4 7.6C-14.2 .4-8.4-5.6-1.6-4.8C-2.2-7.6 2.4-8.6 4.4-5.2C7.6-7.4 11.6-4.2 10.6-.8C13.8 1 14.4 4.8 12.8 7.6C10.4 4.2 8.2 3.6 6.6 6.2C4.8 3.2 2.4 2.8 .6 6C-1.4 3-4.2 3.2-5.8 6C-7.8 3.4-10.8 4.6-13.4 7.6Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-7.8 .2Q-1.2-4.2 6.2-1.8" fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`),
    quiff: () => cg(`<path d="M-12.2 7.4Q-1 2.4 11.6 6.2" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M-13.2 8C-14.6 1.6-11.4-5.6-3.6-7.4C4.2-9.2 12.8-6.8 14.4-1.2C15.2 1.8 13.6 5 10.8 5.8C8.4 2 1.6 1.4-4.6 3.8C-8.4 5.2-11.2 7.8-13.2 8Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 .6C-3.2-5.6 5.2-6.4 11.2-2.4" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.55"/><path d="M-4.2 2.2Q4.4-1.4 11.6 2.4" fill="none" opacity=".35" stroke="${acc.hairShadow}" stroke-linecap="round" stroke-width="1.1"/>`),
    curly: () => {
      const r = Math.min(1.06, s), c = (x: number, y: number, rad: number) => `<circle cx="${px(x)}" cy="${py(y)}" r="${f2(rad * r)}"/>`, pair = (x: number, y: number, rad: number) => c(-x, y, rad) + c(x, y, rad)
      return `<g fill="${acc.hairShadow}">${pair(11.6, 4.6, 4.2)}${pair(8.2, -2.4, 4.6)}</g><g fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".45">${pair(10.2, 2.2, 4.4)}${pair(5.4, -.2, 4.9)}${pair(4.8, -4, 4.5)}${c(0, -4.8, 5)}${c(0, .2, 4.6)}</g><g fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"><path d="M${px(-7.4)} ${py(-4.8)}A2.6 2.6 0 0 1 ${px(-3.6)} ${py(-5.4)}"/><path d="M${px(-1.4)} ${py(-6.4)}A2.8 2.8 0 0 1 ${px(2.4)} ${py(-6.2)}"/><path d="M${px(4.2)} ${py(-1.6)}A2.4 2.4 0 0 1 ${px(7.2)} ${py(-1)}"/></g>`
    },
    mohawk: () => cg(`<path d="M-4.6 3.8C-5.2-1.4-7.2-5.2-4.8-7.4C-2.8-6.2-2.2-5.6-1.2-4.8C-1.8-8.6 .6-10.2 2.4-9.4C1.8-6.8 2.6-5.8 3.8-5C5.2-7.6 8-7.2 7.4-3.6C6.6-.2 5.6 2 4.6 3.8Q0 1.6-4.6 3.8Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M1.2-8Q.2-3 .4 1.4" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`),
    bob: () => cg(`<path d="M-12.6 7.4Q0 2.4 12.6 7.4" fill="none" opacity=".22" stroke="#000" stroke-linecap="round" stroke-width="1.7"/><path d="M-14 8.8C-14.6-.6-8.4-4.8 0-4.6C8.4-4.8 14.6-.6 14 8.8C10.8 4.6 6.2 2.2 2 4.2C1 2-.8 1.8-1.8 4.4C-6.2 2.2-10.8 4.6-14 8.8Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8-.4Q-2.4-3.2 5.2-1.2" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.45"/>`),
    pigtails: () => cg(`<path d="M-11.4 6.6Q0 2.6 11.4 6.6" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M-12.6 7.4C-13.2-.8-7.2-4.6 0-4.2C7.2-4.6 13.2-.8 12.6 7.4C9.2 3.6 4.2 2 .6 4.8C0 3-.6 3-1.2 4.8C-4.4 2-9.2 3.6-12.6 7.4Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-6.8-.8Q0-3 6.8-.8" fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`),
    ponytail: () => cg(`<path d="M-11.4 6.8Q0 2.2 11.6 6.2" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M-12.4 7.6C-13.2-.6-6.6-4.8 2.4-4.2C9.2-3.6 13.4 .4 12.6 7C8.8 3 2.2 1.4-3.8 4.8C-7.4 6.8-10.6 7.6-12.4 7.6Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-6-.8Q1.6-3.2 8-.4" fill="none" opacity=".52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`),
    'bow-hair': () => {
      const bf = acc.hasCustomTopperColor ? '#f43f5e' : hatF, bs = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow
      return `${cg(`<path d="M-13.4 8C-14.2 .8-8.8-4.4 0-4.4C8.8-4.4 14.2 .8 13.4 8C9.4 4 4.8 2.2-1.2 4.2C-5.8 5.8-10.2 5.6-13.4 8Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.4 .6Q-1.4-2.8 6.8-.4" fill="none" opacity=".48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/>`)}<g transform="translate(${px(4.8)} ${py(-2.6)}) rotate(16)"><path d="M-1 .8L-4.4 5.2L-1.8 4.6ZM1 .8L4.4 5.2L1.8 4.6Z" fill="${bf}" stroke="${bs}" stroke-linejoin="round" stroke-width=".45"/><path d="M0 0C-2.8-4.2-8.6-3-7.8 .8C-7.2 3.6-2.2 2.8 0 .8ZM0 0C2.8-4.2 8.6-3 7.8 .8C7.2 3.6 2.2 2.8 0 .8Z" fill="${bf}" stroke="${bs}" stroke-width=".55"/><circle cx="0" cy=".3" r="1.95" fill="${bf}" stroke="${bs}" stroke-width=".55"/><path d="M-5.4-.9Q-3.2-1.6-1.8-.4M1.8-.4Q3.2-1.6 5.4-.9" fill="none" opacity=".55" stroke="#fff" stroke-linecap="round" stroke-width=".75"/></g>`
    },
    updo: () => {
      const tf = acc.hasCustomTopperColor ? '#f43f5e' : hatF, ts = acc.hasCustomTopperColor ? '#9f1239' : acc.hatShadow, td = 'M-5.4 -2.4 Q0 -.8 5.4 -2.4'
      return `${cg(`<ellipse cx="0" cy="-6.8" rx="6.5" ry="5.4" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".58"/><path d="M-3.4-8.6Q0-10.8 3.6-8" fill="none" opacity=".52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><path d="${td}" fill="none" stroke="${tf}" stroke-linecap="round" stroke-width="2.1"/><path d="${td}" fill="none" opacity=".35" stroke="${ts}" stroke-linecap="round" stroke-width=".65"/><path d="M-13.2 7.8C-13.8 .8-8.4-3.6 0-3C8.4-3.6 13.8 .8 13.2 7.8C9.4 3.8 4.4 2.2 0 1.4C-4.4 2.2-9.4 3.8-13.2 7.8Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 1.2Q-4.2-1.8-.8-.6M.8-.6Q4.2-1.8 8.8 1.2" fill="none" opacity=".48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"/>`)}<circle cx="${px(4.8)}" cy="${py(-2.8)}" r="1.15" fill="${gF}" stroke="#92400e" stroke-width=".35"/>`
    },
    beanie: () => `<circle cx="22" cy="${py(-7.4)}" r="2.8" fill="${acc.hatStripe}" stroke="${acc.hatShadow}" stroke-width=".5"/>${cg(`<path d="M-12.2 4.2C-11.8-4.6-5.2-7.4 0-7.4C5.2-7.4 11.8-4.6 12.2 4.2Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><rect x="-12.9" y="1.8" width="25.8" height="3.6" rx="1.7" fill="${acc.hatShadow}"/>`)}`,
    beret: () => `<g transform="rotate(-9 22 ${py(1)}) ${crownXf}"><path d="M-1.2-6.8Q-2-9.2-.2-9.4" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="1.6"/><path d="M-13.8 2.2C-16.2-4.2-7.4-8.2 2.2-7.6C11.4-7 16.6-2.4 13.8 3.2Q0 4.4-13.8 2.2Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".6"/><path d="M-11.4 2.4Q0 4.6 11.4 2.8" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="2"/><path d="M-8.4-3.4Q-.6-6.2 7.4-3.8" fill="none" opacity=".42" stroke="${acc.hatLit}" stroke-linecap="round" stroke-width="1.45"/></g>`,
    cowboy: () => {
      const cf = acc.hasCustomTopperColor ? hatF : lF, cs = acc.hasCustomTopperColor ? acc.hatShadow : '#3b200d'
      return `${cg(`<path d="M-18.2-.8C-16.4 4.6-7.6 5.4 0 4.8C7.6 5.4 16.4 4.6 18.2-.8C15.2 2 8.2 2.6 0 2.2C-8.2 2.6-15.2 2-18.2-.8Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.2 2.4C-10.4-3.2-8.4-8.6-4.4-8.8C-1.8-8.8-1.2-6.8 0-6.8C1.2-6.8 1.8-8.8 4.4-8.8C8.4-8.6 10.4-3.2 10.2 2.4Q0 3.8-10.2 2.4Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.1 .4Q0 2.2 10.1 .4L10.2 2.4Q0 4-10.2 2.4Z" fill="#2b190d"/>`)}<rect x="20.6" y="${f2(cy + 0.9)}" width="2.8" height="2.1" rx=".45" fill="${gF}"/>`
    },
    cap: () => `<circle cx="22" cy="${py(-7.4)}" r="1.3" fill="${acc.hatShadow}"/>${cg(`<path d="M-12.6 3.4C-12.4-4.8-5.8-7.4 0-7.4C5.8-7.4 12.4-4.8 12.6 3.4Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><path d="M-12.4 2.6Q0 .6 14.8 3.6C16.6 4.4 15.6 6.4 11.6 6.2Q-1 4.2-12.4 4.2Z" fill="${acc.hatShadow}" stroke="${acc.hatLit}" stroke-width=".35"/>`)}`,
    crown: () => {
      const cf = acc.hasCustomTopperColor ? hatF : gF, cs = acc.hasCustomTopperColor ? acc.hatShadow : '#92400e', cb = acc.hasCustomTopperColor ? acc.hatShadow : '#d97706'
      return `${cg(`<path d="M-10.2 2.8L-11.4-6.8L-5-1.8L0-9.2L5-1.8L11.4-6.8L10.2 2.8Q0 4.6-10.2 2.8Z" fill="${cf}" stroke="${cs}" stroke-width=".65"/><path d="M-10.2 1Q0 2.8 10.2 1L10.2 2.8Q0 4.6-10.2 2.8Z" fill="${cb}" opacity=".55"/>`)}<circle cx="22" cy="${py(-9.4)}" r="1.25" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(-11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="22" cy="${py(-0.2)}" r="1.45" fill="#ef4444"/><circle cx="${px(-5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/><circle cx="${px(5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/>`
    },
    tophat: () => `<g transform="rotate(-6 22 ${py(1.2)})">${cg(`<ellipse cx="0" cy="2.2" rx="13.8" ry="2.8" fill="${acc.hasCustomTopperColor ? acc.hatShadow : '#171b24'}" stroke="rgba(255,255,255,0.22)" stroke-width=".55"/><path d="M-8.4 1.8L-9.8-10.6Q0-12.2 9.8-10.6L8.4 1.8Q0 3.4-8.4 1.8Z" fill="${acc.hasCustomTopperColor ? hatF : '#232938'}" stroke="rgba(255,255,255,0.18)" stroke-width=".55"/><path d="M-8.7-1.2Q0 .6 8.7-1.2L8.4 1.6Q0 3.2-8.4 1.6Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/><path d="M-5.2-9.8L-4.6-1.8" opacity=".34" stroke="#fff" stroke-linecap="round" stroke-width="1.45"/>`)}<rect x="20.6" y="${f2(cy - 0.1)}" width="2.8" height="2.2" rx=".45" fill="${gF}"/></g>`,
    wizard: () => {
      const ws = acc.hasCustomTopperColor ? acc.hatLit : '#5b4ba3'
      return `${cg(`<ellipse cx="0" cy="2.2" rx="16.2" ry="3.1" fill="${acc.hasCustomTopperColor ? acc.hatShadow : '#2e235c'}" stroke="${ws}" stroke-width=".6"/><path d="M-10.2 1.8C-9-5-3.6-10.8 4.8-12.2C9.4-12.8 11.6-9.4 8.6-8.6C5.4-8.4 7.4-3.2 10.2 1.8Q0 3.8-10.2 1.8Z" fill="${acc.hasCustomTopperColor ? hatF : '#3b2d75'}" stroke="${ws}" stroke-width=".6"/><path d="M-9.8-.2Q0 1.8 9.8-.2L10.2 1.8Q0 3.6-10.2 1.8Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/>`)}<path transform="translate(22 ${cy})" d="M0-6.2L.8-4.2L2.8-3.4L.8-2.6L0-.6L-.8-2.6L-2.8-3.4L-.8-4.2Z" fill="${gF}"/>`
    },
    sprout: () => `<g transform="translate(0 ${cy})" stroke="${acc.hasCustomTopperColor ? acc.hatShadow : '#15803d'}"><path d="M22 1.8Q21.8-3.4 23-6" fill="none" stroke-linecap="round" stroke-width="1.6"/><path d="M22.2-4C17.8-8.8 13-6.2 16-2.8C18-1.6 20.6-2.4 22.2-4Z" fill="${acc.hasCustomTopperColor ? acc.hatLit : '#4ade80'}" stroke-width=".55"/><path d="M22.8-4.8C27.2-9.4 31.8-6.2 28.4-3C26.4-2 24-3 22.8-4.8Z" fill="${acc.hasCustomTopperColor ? acc.hatMid : '#22c55e'}" stroke-width=".55"/></g>`,
    halo: () => { const hl = `cx="22" cy="${py(-5.2)}" rx="${f2(10.2 * s)}" ry="2.8" fill="none"`; return `<ellipse ${hl} opacity=".35" stroke="${acc.hasCustomTopperColor ? acc.hatLit : '#fde047'}" stroke-width="3.6"/><ellipse ${hl} stroke="${acc.hasCustomTopperColor ? hatF : gF}" stroke-width="1.7"/>` }
  }

  const necks: Record<string, () => string> = {
    bowtie: () => `<g transform="translate(0 ${chin})"><path d="M22 0L14-3.5Q13 0 14 3.5ZM22 0L30-3.5Q31 0 30 3.5Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><rect x="20.3" y="-1.8" width="3.4" height="3.6" rx="1.3" fill="${acc.neckShadow}"/></g>`,
    scarf: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.68)}-3.4Q22 0.8 ${f1(22 + side * 0.68)}-3.4Q${f1(22 + side * 0.72)} 0.6 ${f1(22 + side * 0.56)} 2Q22 4.4 ${f1(22 - side * 0.56)} 2Q${f1(22 - side * 0.72)} 0.6 ${f1(22 - side * 0.68)}-3.4Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M25 0.8L29.8 0.2L31.2 7.2Q28.2 7.8 25.8 6.8Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><line x1="26.2" x2="30.3" y1="4.6" y2="4.4" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="1.15"/></g>`,
    tie: () => `<g transform="translate(0 ${chin})"><path d="M16-2.6L21.6-.6L18.2 1.6ZM28-2.6L22.4-.6L25.8 1.6Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".45"/><path d="M20.4 .4L23.6 .4L25.4 9.2L22 12.2L18.6 9.2Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M20.2 4.2L24.1 3M19.5 7.4L24.6 6" opacity=".62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width=".95"/><path d="M19.8-1.4L24.2-1.4L23.3 1.4L20.7 1.4Z" fill="${acc.neckShadow}"/></g>`,
    headphones: () => {
      const cf = acc.hasCustomNeckColor ? nkF : '#1f2430', cr = acc.hasCustomNeckColor ? acc.neckLit : '#94a3b8', ci = acc.hasCustomNeckColor ? acc.neckShadow : '#475569'
      const cup = (o1: number, o2: number, o3: number) => `<rect x="${f1(22 + o1)}" y="-5.7" width="5.2" height="11.4" rx="3.1" fill="${cf}" stroke="${cr}" stroke-width="1.1"/><rect x="${f1(22 + o2)}" y="-2.8" width="2" height="5.6" rx="1.4" fill="${ci}"/><rect x="${f1(22 + o3)}" y="-4.3" width="2" height="8.6" rx="1.6" fill="#334155"/>`
      return `<g transform="translate(0 ${m.earY})">${cup(-side - 3.8, -side - 2.6, -side - 0.4)}${cup(side - 1.4, side + 0.6, side - 1.6)}</g>`
    },
    bandana: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.62)}-2.8Q22 .4 ${f1(22 + side * 0.62)}-2.8L22 6.4Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><g fill="${acc.neckStripe}" opacity=".82"><circle cx="22" cy="1.6" r=".85"/><circle cx="19.3" cy=".6" r=".65"/><circle cx="24.7" cy=".6" r=".65"/></g></g>`,
    pearls: () => {
      const pf = acc.hasCustomNeckColor ? nkF : prF, ps = acc.hasCustomNeckColor ? acc.neckShadow : '#94a3b8', span = side * 0.62
      const beads = [-3, -2, -1, 0, 1, 2, 3].map(i => {
        const u = i / 3, r = 2.02 - Math.abs(i) * 0.2, cx = 22 + u * span, cyP = -2.2 + (1 - u * u) * 3.5
        return `<circle cx="${f2(cx)}" cy="${f2(cyP)}" r="${f2(r)}" fill="${pf}" stroke="${ps}" stroke-width=".45"/><circle cx="${f2(cx - r * 0.32)}" cy="${f2(cyP - r * 0.34)}" r="${f2(r * 0.28)}" fill="#fff" opacity=".9"/>`
      }).join('')
      return `<g transform="translate(0 ${chin})"><path d="M${f2(22 - span)}-2.2Q22 4.6 ${f2(22 + span)}-2.2" fill="none" stroke="${ps}" stroke-width=".6" opacity=".55"/>${beads}</g>`
    },
    'star-necklace': () => {
      const ch = acc.hasCustomNeckColor ? acc.neckMid : '#f59e0b', sf = acc.hasCustomNeckColor ? nkF : gF, ss = acc.hasCustomNeckColor ? acc.neckShadow : '#92400e', span = side * 0.58
      return `<path d="M${f2(22 - span)} ${f2(chin - 2.4)}Q22 ${f2(chin + 4.8)} ${f2(22 + span)} ${f2(chin - 2.4)}" fill="none" stroke="${ch}" stroke-linecap="round" stroke-width="1.15"/><circle cx="22" cy="${f2(chin + 1.3)}" r=".85" fill="none" stroke="${ch}" stroke-width=".7"/><g transform="translate(22 ${f2(chin + 4.3)})"><path d="M0-3.65L.97-1.33L3.47-1.13L1.57 .51L2.15 2.95L0 1.65L-2.15 2.95L-1.57 .51L-3.47-1.13L-.97-1.33Z" fill="${sf}" stroke="${ss}" stroke-linejoin="round" stroke-width=".5"/><circle cx="-.9" cy="-.9" r=".62" fill="#fff" opacity=".88"/></g>`
    }
  }

  const drawSlot = (slot: ImpletSlot, map: Record<string, () => string>, onBack: (b: string) => void) => {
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
