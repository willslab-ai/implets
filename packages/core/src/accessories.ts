import { drawHair } from './hair.js'
import { itemColorHex } from './palette.js'
import { clamp, impletEyeScale, sampleImpletRing, scaleAround, variantMetrics } from './geometry.js'
import { resolvePackItem } from './packs.js'
import type { ImpletAccessoryAnchors, ImpletAccessoryPalette, ImpletConfig, ImpletPalette, ImpletSlot } from './types.js'

export interface RenderedAccessoryParts { back: string; flair: string; glasses: string; topper: string; neck: string }

const f2 = (n: number) => n.toFixed(2), f1 = (n: number) => n.toFixed(1)
const wrap = (inner: string, xf: string) => (inner && xf ? `<g transform="${xf}">${inner}</g>` : inner)

export function renderAccessoryParts(cfg: ImpletConfig, uid: string, p: ImpletPalette, acc: ImpletAccessoryPalette): RenderedAccessoryParts {
  const m = variantMetrics(cfg.variant), { crownScale: s, crownY: cy, sideRx: side, chinY: chin, eyeY } = m
  const es = impletEyeScale(cfg.eyeSize), sep = m.eyeSep * es.sep
  const { topper, neck, flair: detail, glasses, topperScale: ts, glassesScale: gs, neckScale: ns, flairScale: fs, pendantScale: js } = cfg
  const hp = cfg.audio === 'headphones', aviators = glasses === 'aviator'
  const eyeH = m.eyeH * es.h
  // Fit to the actual outline, including narrow jaws, uneven cheeks and pointed crowns.
  const ring = sampleImpletRing(cfg.variant)
  const edge = (y: number, dir: number) => {
    let extent = 0
    for (let i = 0; i < ring.length; i++) {
      const [x1, y1] = ring[i], [x2, y2] = ring[(i + 1) % ring.length]
      if ((y1 > y) !== (y2 > y)) extent = Math.max(extent, dir * (x1 - 22 + (x2 - x1) * (y - y1) / (y2 - y1)))
    }
    return extent
  }
  const narrow = (y: number) => Math.min(edge(y, -1), edge(y, 1))
  const crest = hp || cfg.feature === 'halo' ? Math.min(...ring.map(pt => pt[1])) : cy
  const necklace = cfg.pendant
  const jaw = necklace || neck === 'scarf' || neck === 'bandana' ? Math.min(side * .68, narrow(chin - 2.2) * .9) : side
  const fit = (y: number, xScale: number, yScale: number) =>
    `translate(22 ${f2(y)}) scale(${f2(xScale)} ${f2(yScale)}) translate(-22 ${f2(-y)})`
  // Slider travel changes volume around the contact point, never the distance between eyes or ears.
  const covered = topper && topper !== 'bow-hair'
  const hairXf = fit(cy + 5, 1 + (cfg.hairScale - 1) * .33, (covered ? .56 : 1) * (1 + (cfg.hairScale - 1) * .33))
  const tall = topper === 'wizard' || topper === 'tophat'
  const topXf = scaleAround(22, cy + 3, 1 + (ts - 1) * (tall ? .37 : .48))
  const featureXf = cfg.feature === 'halo'
    ? `translate(22 ${f2(Math.max(-11, crest - (topper || cfg.hair ? 14 : 5)))}) scale(${f2(1 + (cfg.featureScale - 1) * .48)} 1) translate(-22 ${f2(5.2 - cy)})`
    : cfg.feature === 'cat-ears' ? fit(cy + 3, (covered ? 1.46 : 1) + (cfg.featureScale - 1) * .34, 1 + (cfg.featureScale - 1) * .48)
    : `translate(${covered ? -8 : 0} ${covered ? -4 : cfg.hair ? -3 : 0}) ${scaleAround(22, cy + 3, 1 + (cfg.featureScale - 1) * .48)}`
  const baseR = Math.min(sep * .92, Math.max(3.6, eyeH * .58))
  const lensR = glasses.startsWith('@') ? baseR : Math.min(sep - .27, Math.max(3.85, baseR + .48) + (gs - 1) * .95)
  const lx = 22 - sep, rx = 22 + sep
  const cheekY = Math.min(chin - 2.4, eyeY + eyeH * .56 + 1.8)
  const crowded = aviators && (cfg.cheeks || detail)
  const lensHeight = Math.max(.86, (eyeH * .56 + .9) / lensR) + (gs - 1) * .18
  const glXf = glasses.startsWith('@') ? scaleAround(22, eyeY, gs)
    : fit(eyeY, 1, lensHeight)
  const nkXf = neck === 'tie' ? fit(chin, ns, 1 + (ns - 1) * .14)
    : neck === 'scarf' || neck === 'bandana' ? fit(chin, Math.max(.63, jaw / (side * .65)) + (ns - 1) * .15, 1 + (ns - 1) * .58)
    : scaleAround(22, chin, ns)
  const whiskerY = crowded ? Math.min(chin - 1.6, eyeY + lensR * lensHeight * 1.13 + 1.6) : cheekY
  const beard = detail === 'beard' || detail === 'long-beard'
  const flairXf = beard ? fit(cheekY, 1 + (fs - 1) * .3, 1 + (fs - 1) * (detail === 'beard' ? .72 : .28))
    : detail === 'mustache' ? fit(whiskerY, 1 + (fs - 1) * .65, 1 + (fs - 1) * .42)
    : scaleAround(22, cheekY + 1, fs)

  const u = (k: string) => `url(#${k}-${uid})`
  const flF = u(cfg.flairWisdom ? 'fw' : 'fl')
  const hatF = u('ht'), glF = u('gl'), nkF = u('nk'), gF = u('gd'), lF = u('lt'), lnF = u('ln'), prF = u('pr')
  const px = (dx: number) => f2(22 + dx * s), py = (dy: number) => f2(cy + dy)
  const crownXf = `translate(22 ${cy}) scale(${s} 1)`, cg = (inner: string) => `<g transform="${crownXf}">${inner}</g>`
  const color = (slot: ImpletSlot) => itemColorHex(cfg[`${slot}Color`])
  const audio = color('audio'), jewel = color('pendant'), ear = color('earrings'), feature = color('feature')
  const ears = cfg.audio || cfg.earrings
  const left = ears ? edge(m.earY, -1) : side, right = ears ? edge(m.earY, 1) : side
  const cupX = [21 - left, 23 + right]
  const pointed = cfg.variant === 'wedge' || cfg.variant === 'drop'
  const hairlineY = Math.min(cy + (pointed ? 1.5 : 4.5), eyeY - (glasses ? 9.8 : 6 + cfg.eyeSize))
  const anchors: ImpletAccessoryAnchors = { metrics: m, eyeSep: sep, eyeY, lensR, cheekY, uid, config: cfg, earX: cupX, hairlineY }
  let backHp = ''
  if (hp) {
    const band = `M${f2(cupX[0])} ${m.earY}Q${f2(cupX[0])} ${crest - 3} 22 ${crest - 3}Q${f2(cupX[1])} ${crest - 3} ${f2(cupX[1])} ${m.earY}`
    backHp = `<g fill="none"><path d="${band}" stroke="${audio || '#292743'}" stroke-width="${f1(2.5 + cfg.audioScale)}"/><path d="${band}" stroke="${audio ? '#fff9' : '#9585ed'}" stroke-width=".7"/></g>`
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
    'cat-ears': () => ([-1, 1] as const).map(d => {
      const fill = d < 0 ? (feature || p.mid) : (feature || p.shadow)
      return `<path d="M${f1(22 + d * 10.8 * s)} ${f1(cy + 5.8)}L${f1(22 + d * 12 * s)} ${f1(cy - 5.2)}Q${f1(22 + d * 11.8 * s)} ${f1(cy - 6.8)} ${f1(22 + d * 10.2 * s)} ${f1(cy - 5.8)}L${f1(22 + d * 2.8 * s)} ${f1(cy + 0.8)}Z" fill="${fill}" stroke="${p.edgeStroke}" stroke-width=".75"/><path d="M${f1(22 + d * 9.8 * s)} ${f1(cy + 3.4)}L${f1(22 + d * 10.5 * s)} ${f1(cy - 3.2)}L${f1(22 + d * 5 * s)} ${f1(cy + 1)}Z" fill="${acc.innerEar}"/>`
    }).join(''),
  }
  const cupScale = 1 + (cfg.audioScale - 1) * .74
  const extraDrop = cfg.audio ? 5.7 * cupScale - 1.2 : 0
  function cheeks(dots: boolean) {
    const y = Math.min(whiskerY, chin - 2.8)
    return [-1, 1].map(d => {
      const x = 22 + d * Math.min(sep + 2.7, Math.max(3.5, edge(y + 1, d) - 3.8))
      const scale = (1 + (cfg.cheeksScale - 1) * .55) * (crowded ? .8 : 1)
      const marks = dots
        ? `<g fill="${acc.freckle}"><circle cx=".4" cy="-.5" r=".83"/><circle cx="-1.7" cy=".7" r=".7"/><circle cx="1.7" cy="1.4" r=".59"/></g>`
        : `<ellipse rx="3" ry="1.65" fill="${color('cheeks') || '#fb6585'}" opacity=".68"/><path d="M-1 .4L-.2-.5M.4 .5L1.2-.4" stroke="#ffe4e6" stroke-linecap="round" stroke-width=".65" opacity=".55"/>`
      return `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(d * scale)} ${f2(scale)})">${marks}</g>`
    }).join('')
  }
  const flairs: Record<string, () => string> = {
    freckles: () => cheeks(true),
    blush: () => cheeks(false),
    earrings: () => {
      const ey = m.earY + 1.6 + extraDrop, rc = ear || gF, rs = ear || '#b45309', df = ear || prF
      return [22 - left, 22 + right].map(ex => wrap(`<g transform="translate(${f2(ex)} ${f2(ey)})"><circle cy="-.8" r="1.15" fill="${rc}" stroke="${rs}" stroke-width=".45"/><circle cy="1.2" r="1.45" fill="none" stroke="${rc}" stroke-width=".85"/><path d="M0 1.8C-1.8 3.6-1.6 5.8 0 6C1.6 5.8 1.8 3.6 0 1.8Z" fill="${df}" stroke="${rs}" stroke-width=".45"/><circle cx="-.45" cy="3.8" r=".45" fill="#fff" opacity=".85"/></g>`, scaleAround(ex, ey, cfg.earringsScale))).join('')
    },
    mustache: () => {
      const curl = `<path d="M0 .6C-1.8-2-6-1.4-8 1C-9.2 2.2-10.6 1.2-10.2-.4C-11.2 1.6-9.8 4-7.2 3.4C-4.2 2.8-1.4 2.6 0 1.8Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width=".5"/><path d="M-6.2 .6Q-3.6-.6-1.4 .6" fill="none" opacity=".45" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".75"/>`
      return `<g transform="translate(22 ${f2(whiskerY)})">${curl}<g transform="scale(-1 1)">${curl}</g></g>`
    },
    beard: () => {
      const bw = Math.min(side * .78, narrow(cheekY) * .94), topY = Math.min(chin - 5.1, Math.max(cheekY - 0.1, eyeY + 4.1)), botY = chin + 0.65
      return `<path d="${sym(topY + 1.1, [[bw * 0.38, topY + 3, bw * 0.72, topY + 3, bw, topY + 0.5], [bw * 1.02, topY + 4.8, bw * 0.62, botY + 0.2, 0, botY + 0.45]], f2)}" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".45"/>`
    },
    goatee: () => {
      const size = f2(1 + (fs - 1) * .68)
      return `<g fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round"><path transform="translate(22 ${f2(whiskerY)}) scale(${size}) translate(-22 0)" d="M22 .2C20.1-1.1 17.6-.4 16.9 1.1C18.3 1.7 20.5 1.3 22 .9C23.5 1.3 25.7 1.7 27.1 1.1C26.4-.4 23.9-1.1 22 .2Z" stroke-width=".48"/><g transform="translate(22 ${f2(chin)}) scale(${size}) translate(-22 0)"><path d="M17.5-2.2Q22-.3 26.5-2.2C26.8 1.1 24.7 3.2 22 3.6C19.3 3.2 17.2 1.1 17.5-2.2Z" stroke-width=".52"/><path d="M19.6-.3Q21.6 1.8 22.8 1.6" fill="none" opacity=".46" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".85"/></g></g>`
    },
    'long-beard': () => {
      const bw = Math.min(side * .74, narrow(cheekY) * .92), topY = Math.min(chin - 5, Math.max(cheekY - 0.2, eyeY + 3.8)), tipY = chin + 7.6
      return `<path d="${sym(topY + 1.2, [[bw * 0.32, topY + 2.8, bw * 0.68, topY + 2.9, bw, topY], [bw * 1.08, chin - 0.6, bw * 0.75, chin + 4.7, 0, tipY]], f2)}" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${f2(22 - bw * 0.44)} ${f2(topY + 3.8)}Q${f2(22 - bw * 0.36)} ${f2(chin + 2.4)} 20.6 ${f2(chin + 5.6)}M${f2(22 + bw * 0.36)} ${f2(topY + 4.2)}Q${f2(22 + bw * 0.26)} ${f2(chin + 2.6)} 23.4 ${f2(chin + 5.4)}" fill="none" opacity=".42" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".9"/>`
    },
    sparkle: () => `<g transform="translate(${f1(22 + side + 1.2)} ${f1(cy + 5.3)})" fill="${color('effect') || gF}" stroke="${acc.goldShadow}" stroke-width=".35"><path d="M0-3.3L.9-.9L3.3 0L.9 .9L0 3.3L-.9 .9L-3.3 0L-.9-.9Z"/><circle cx="-3" cy="-3.7" r=".95" stroke="none"/></g>`
  }

  const isSun = cfg.glassesTint === 'sun' || (cfg.glassesTint !== 'clear' && (cfg.glasses === 'shades' || cfg.glasses === 'aviator')), lensFill = isSun ? lnF : 'rgba(255,255,255,0.16)'
  const glint = (cx: number) => `<line x1="${f2(cx - lensR * 0.48)}" y1="${f2(-lensR * 0.42)}" x2="${f2(cx - lensR * 0.08)}" y2="${f2(-lensR * 0.02)}" stroke="#fff" stroke-linecap="round" stroke-width=".78" opacity="${isSun ? .48 : .22}"/>`
  const glWrap = (inner: string, height = 1) => `<g transform="translate(0 ${f2(eyeY)}) scale(1 ${height})">${inner}</g>`
  const rFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#1e2432', sFrame = acc.hasCustomGlassesColor ? acc.glassesMid : '#0e1118', sRivet = acc.hasCustomGlassesColor ? acc.glassesLit : '#cbd5e1'
  const glassesMap: Record<string, () => string> = {
    aviator: () => {
      // Teardrop lenses that droop toward the nose, a thin metal rim, a straight brow bar over a curved
      // nose bridge, and hinge rivets. K enlarges the lens past lensR. OFF nudges each lens outward
      // just enough to leave a small gap for the double bridge, so the lenses still cover the eyes'
      // inner edges (like Wayfarer) on close-set eyes. Silver by default.
      const K = 1.08, OFF = clamp((0.96 * K * lensR - Math.min(0.96 * K * lensR, sep - 1.1)) / lensR, 0, 0.26), rim = acc.hasCustomGlassesColor ? acc.glassesMid : '#94a3b8', hi = acc.hasCustomGlassesColor ? acc.glassesLit : '#f1f5f9'
      const at = (cx: number, d: number) => (u: number, v: number) => `${f2(cx + d * (u * K + OFF) * lensR)} ${f2(v * K * lensR * (crowded && v > 0 ? .78 : 1))}`
      const inX = (cx: number, d: number) => cx + d * (OFF - 0.7 * K) * lensR, browY = -0.9 * K * lensR, bridgeY = -0.32 * K * lensR
      const side = ([cx, d]: readonly [number, number]) => {
        const q = at(cx, d)
        const shape = `M${q(-.62, -.86)}Q${q(.3, -1)} ${q(1.16, -.9)}C${q(1.42, -.84)} ${q(1.42, -.3)} ${q(1.2, .25)}C${q(.92, .95)} ${q(.3, 1.38)} ${q(-.3, 1.3)}C${q(-.82, 1.22)} ${q(-.96, .5)} ${q(-.88, -.2)}C${q(-.84, -.6)} ${q(-.76, -.84)} ${q(-.62, -.86)}Z`
        const shine = `<path d="M${q(-.45, -.5)}L${q(.1, .12)}" stroke="#fff" stroke-linecap="round" stroke-width=".78" opacity="${isSun ? .48 : .22}"/>`
        return `<path d="${shape}" fill="${lensFill}" stroke="${acc.hasCustomGlassesColor ? rim : gF}" stroke-linejoin="round" stroke-width=".84"/><path d="${shape}" fill="none" stroke="${hi}" stroke-width=".25" opacity=".7"/>${shine}<circle cx="${f2(cx + d * (1.3 * K + OFF) * lensR)}" cy="${f2(-0.86 * K * lensR)}" r=".6" fill="${hi}" stroke="${rim}" stroke-width=".25"/>`
      }
      const lxIn = inX(lx, -1), rxIn = inX(rx, 1)
      return glWrap(`${([[lx, -1], [rx, 1]] as const).map(side).join('')}<path d="M${f2(lxIn)} ${f2(browY)}L${f2(rxIn)} ${f2(browY)}" stroke="${rim}" stroke-linecap="round" stroke-width=".85"/><path d="M${f2(lxIn + 0.2)} ${f2(bridgeY)}Q22 ${f2(bridgeY - lensR * 0.42)} ${f2(rxIn - 0.2)} ${f2(bridgeY)}" fill="none" stroke="${rim}" stroke-linecap="round" stroke-width=".7"/>`)
    },
    round: () => glWrap(`${[lx, rx].map(cx => `<circle cx="${f2(cx)}" r="${f2(lensR)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/>`).join('')}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR - 0.2)} 0Q22-1.3 ${f2(rx - lensR + 0.2)} 0" fill="none" stroke="${rFrame}" stroke-width="1.15"/>`),
    shades: () => {
      const outW = lensR * 1.24, inW = Math.min(lensR * 0.94, Math.max(2.1, sep - 1.55)), topY = -lensR * 0.82, inTopY = -lensR * 0.72, botY = lensR * 0.9
      const rivX = outW * 0.97, rivY = topY + lensR * 0.04, rivRx = Math.max(0.45, lensR * 0.115), rivRy = Math.max(0.24, lensR * 0.058)
      const sw = (cx: number, d: number) => `<path d="M${f2(cx + d * outW)} ${f2(topY)}Q${f2(cx)} ${f2(-lensR * 0.94)} ${f2(cx - d * inW)} ${f2(inTopY)}C${f2(cx - d * inW * 0.96)} ${f2(lensR * 0.7)} ${f2(cx - d * inW * 0.48)} ${f2(botY + lensR * 0.04)} ${f2(cx + d * lensR * 0.08)} ${f2(botY)}C${f2(cx + d * outW * 0.62)} ${f2(lensR * 0.84)} ${f2(cx + d * outW * 0.92)} ${f2(lensR * 0.4)} ${f2(cx + d * outW)} ${f2(topY)}Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.45"/><rect x="${f2(cx + d * rivX - rivRx * 1.45)}" y="${f2(rivY - rivRy * 1.9)}" width="${f2(rivRx * 2.9)}" height="${f2(rivRy * 3.8)}" rx="${f2(rivRy * 1.2)}" fill="${sFrame}"/><ellipse cx="${f2(cx + d * rivX)}" cy="${f2(rivY)}" rx="${f2(rivRx)}" ry="${f2(rivRy)}" fill="${sRivet}"/>`
      return glWrap(`${sw(lx, -1)}${sw(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + inW - 0.15)} ${f2(inTopY + 0.1)}Q22 ${f2(inTopY - lensR * 0.22)} ${f2(rx - inW + 0.15)} ${f2(inTopY + 0.1)}" fill="none" stroke="${sFrame}" stroke-linecap="round" stroke-width="1.45"/>`, 1.22)
    },
    cat: () => {
      const catL = (cx: number, d: number) => `<path d="M${f2(cx + d * lensR * 1.53)} ${f2(-lensR * 1.18)}Q${f2(cx + d * lensR * 0.1)} ${f2(-lensR * 1.19)} ${f2(cx - d * lensR * 0.95)} ${f2(-lensR * 0.52)}Q${f2(cx - d * lensR * .98)} ${f2(lensR * 1.26)} ${f2(cx + d * lensR * 0.12)} ${f2(lensR * 1.06)}Q${f2(cx + d * lensR * 1.15)} ${f2(lensR * 0.5)} ${f2(cx + d * lensR * 1.53)} ${f2(-lensR * 1.18)}Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.04"/>`
      return glWrap(`${catL(lx, -1)}${catL(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR * 0.9)} ${f2(-lensR * 0.52)}Q22 ${f2(-lensR * 0.78)} ${f2(rx - lensR * 0.9)} ${f2(-lensR * 0.52)}" fill="none" stroke="${glF}" stroke-width="1.2"/>`)
    },
    visor: () => {
      const vw = sep + lensR * 1.15
      return glWrap(`<rect x="${f2(22 - vw)}" y="${f2(-lensR * 1.05)}" width="${f2(vw * 2)}" height="${f2(lensR * 2.1)}" rx="${f2(lensR * 0.82)}" fill="${isSun ? lnF : acc.hasCustomGlassesColor ? acc.glassesMid : 'rgba(14,165,233,0.28)'}" fill-opacity="${isSun ? 0.96 : acc.hasCustomGlassesColor ? 0.3 : 1}" stroke="${acc.hasCustomGlassesColor ? acc.glassesMid : isSun ? '#1e293b' : '#38bdf8'}" stroke-width="1.15"/><line x1="${f2(22 - sep * 0.9)}" x2="${f2(22 + sep * 0.65)}" y1="${f2(-lensR * 0.64)}" y2="${f2(-lensR * 0.64)}" stroke="${acc.hasCustomGlassesColor ? acc.glassesLit : '#e0f2fe'}" opacity="${isSun ? '.45' : '.52'}" stroke-linecap="round" stroke-width=".62"/>`)
    },
    monocle: () => glWrap(`<circle cx="${f2(rx)}" r="${f2(lensR * 1.02)}" fill="${lensFill}" stroke="${acc.hasCustomGlassesColor ? glF : gF}" stroke-width="1.35"/>${glint(rx)}<path d="M${f2(rx + lensR * 0.92)} ${f2(lensR * 0.38)}Q${f2(rx + lensR * 1.45)} 4.8 ${f2(rx + lensR * 0.65)} 8.6" fill="none" stroke="${acc.hasCustomGlassesColor ? acc.glassesShadow : acc.goldShadow}" stroke-dasharray="1.1 1.1" stroke-linecap="round" stroke-width=".95"/>`)
  }

  const toppers: Record<string, () => string> = {
    'bow-hair': () => {
      const bf = hatF, bs = acc.hatShadow
      return `<g transform="translate(${px(4.8)} ${py(-2.6)}) rotate(16)"><path d="M-1 .8L-4.4 5.2L-1.8 4.6ZM1 .8L4.4 5.2L1.8 4.6Z" fill="${bf}" stroke="${bs}" stroke-linejoin="round" stroke-width=".45"/><path d="M0 0C-2.8-4.2-8.6-3-7.8 .8C-7.2 3.6-2.2 2.8 0 .8ZM0 0C2.8-4.2 8.6-3 7.8 .8C7.2 3.6 2.2 2.8 0 .8Z" fill="${bf}" stroke="${bs}" stroke-width=".55"/><circle cx="0" cy=".3" r="1.95" fill="${bf}" stroke="${bs}" stroke-width=".55"/><path d="M-5.4-.9Q-3.2-1.6-1.8-.4M1.8-.4Q3.2-1.6 5.4-.9" fill="none" opacity=".55" stroke="#fff" stroke-linecap="round" stroke-width=".75"/></g>`
    },
    beanie: () => `<circle cx="22" cy="${py(-7.4)}" r="2.8" fill="${gF}" stroke="${acc.hatShadow}" stroke-width=".5"/>${cg(`<path d="M-12.2 4.2C-11.8-4.6-5.2-7.4 0-7.4C5.2-7.4 11.8-4.6 12.2 4.2Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><rect x="-12.9" y="1.8" width="25.8" height="3.6" rx="1.7" fill="${acc.hatShadow}"/><path d="M-11 3.55H11" stroke="${acc.hatLit}" stroke-width="2.9" stroke-dasharray=".4 .8" opacity=".36"/>`)}`,
    beret: () => `<g transform="rotate(-9 22 ${py(1)}) ${crownXf}"><path d="M-1.2-6.8Q-2-9.2-.2-9.4" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="1.6"/><path d="M-13.8 2.2C-16.2-4.2-7.4-8.2 2.2-7.6C11.4-7 16.6-2.4 13.8 3.2Q0 4.4-13.8 2.2Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".6"/><path d="M-11.4 2.4Q0 4.6 11.4 2.8" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="2"/><path d="M-8.4-3.4Q-.6-6.2 7.4-3.8" fill="none" opacity=".42" stroke="${acc.hatLit}" stroke-linecap="round" stroke-width="1.45"/></g>`,
    cowboy: () => {
      const cf = acc.hasCustomTopperColor ? hatF : lF, cs = acc.hasCustomTopperColor ? acc.hatShadow : '#3b200d'
      return `${cg(`<path d="M-18.2-.8C-16.4 4.6-7.6 5.4 0 4.8C7.6 5.4 16.4 4.6 18.2-.8C15.2 2 8.2 2.6 0 2.2C-8.2 2.6-15.2 2-18.2-.8Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.2 2.4C-10.4-3.2-8.4-8.6-4.4-8.8C-1.8-8.8-1.2-6.8 0-6.8C1.2-6.8 1.8-8.8 4.4-8.8C8.4-8.6 10.4-3.2 10.2 2.4Q0 3.8-10.2 2.4Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.1 .4Q0 2.2 10.1 .4L10.2 2.4Q0 4-10.2 2.4Z" fill="#2b190d"/>`)}<rect x="20.6" y="${f2(cy + 0.9)}" width="2.8" height="2.1" rx=".45" fill="${gF}"/>`
    },
    cap: () => `<circle cx="22" cy="${py(-7.4)}" r="1.3" fill="${acc.hatShadow}"/>${cg(`<path d="M-12.6 3.4C-12.4-4.8-5.8-7.4 0-7.4C5.8-7.4 12.4-4.8 12.6 3.4Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><path d="M-12.4 2.6Q0 .6 14.8 3.6C16.6 4.4 15.6 6.4 11.6 6.2Q-1 4.2-12.4 4.2Z" fill="${acc.hatShadow}" stroke="${acc.hatLit}" stroke-width=".35"/><path d="M0-4.8L2-2.5L0-.2L-2-2.5Z" fill="${gF}"/>`)}`,
    crown: () => {
      const cf = acc.hasCustomTopperColor ? hatF : gF, cs = acc.hasCustomTopperColor ? acc.hatShadow : '#92400e', cb = acc.hasCustomTopperColor ? acc.hatShadow : '#d97706'
      return `${cg(`<path d="M-10.2 2.8L-11.4-6.8L-5-1.8L0-9.2L5-1.8L11.4-6.8L10.2 2.8Q0 4.6-10.2 2.8Z" fill="${cf}" stroke="${cs}" stroke-width=".65"/><path d="M-10.2 1Q0 2.8 10.2 1L10.2 2.8Q0 4.6-10.2 2.8Z" fill="${cb}" opacity=".55"/>`)}<circle cx="22" cy="${py(-9.4)}" r="1.25" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(-11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="22" cy="${py(-0.2)}" r="1.95" fill="#ec1357" stroke="#fff4ad" stroke-width=".32"/><circle cx="${px(-5.8)}" cy="${py(0.6)}" r="1.32" fill="#2e9aff" stroke="#fff4ad" stroke-width=".28"/><circle cx="${px(5.8)}" cy="${py(0.6)}" r="1.32" fill="#2e9aff" stroke="#fff4ad" stroke-width=".28"/>`
    },
    tophat: () => `<g transform="rotate(-6 22 ${py(1.2)})">${cg(`<ellipse cx="0" cy="2.2" rx="13.8" ry="2.8" fill="${acc.hasCustomTopperColor ? acc.hatShadow : u('vel')}" stroke="rgba(255,255,255,0.22)" stroke-width=".55"/><path d="M-8.4 1.8L-9.8-10.6Q0-12.2 9.8-10.6L8.4 1.8Q0 3.4-8.4 1.8Z" fill="${acc.hasCustomTopperColor ? hatF : '#232938'}" stroke="rgba(255,255,255,0.18)" stroke-width=".55"/><path d="M-8.7-1.2Q0 .6 8.7-1.2L8.4 1.6Q0 3.2-8.4 1.6Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/><path d="M-5.2-9.8L-4.6-1.8" opacity=".34" stroke="#fff" stroke-linecap="round" stroke-width="1.45"/>`)}<rect x="20.6" y="${f2(cy - 0.1)}" width="2.8" height="2.2" rx=".45" fill="${gF}"/></g>`,
    wizard: () => {
      const ws = acc.hasCustomTopperColor ? acc.hatLit : '#a58cfa'
      return `${cg(`<ellipse cx="0" cy="2.2" rx="16.2" ry="3.1" fill="${acc.hasCustomTopperColor ? acc.hatShadow : '#4a309a'}" stroke="${ws}" stroke-width=".6"/><path d="M-10.2 1.8C-9-5-3.6-10.8 4.8-12.2C9.4-12.8 11.6-9.4 8.6-8.6C5.4-8.4 7.4-3.2 10.2 1.8Q0 3.8-10.2 1.8Z" fill="${acc.hasCustomTopperColor ? hatF : u('vel')}" stroke="${ws}" stroke-width=".6"/><path d="M-9.8-.2Q0 1.8 9.8-.2L10.2 1.8Q0 3.6-10.2 1.8Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/>`)}<path transform="translate(22 ${cy})" d="M4-5l.4 1.2L5.6-3.4l-1.2.4L4-1.8l-.4-1.2L2.4-3.4l1.2-.4ZM0-6.2L.8-4.2L2.8-3.4L.8-2.6L0-.6L-.8-2.6L-2.8-3.4L-.8-4.2Z" fill="${gF}"/>`
    },
    sprout: () => `<g transform="translate(0 ${cy})" stroke="${feature || '#15803d'}"><path d="M22 1.8Q21.8-3.4 23-6" fill="none" stroke-linecap="round" stroke-width="1.6"/><path d="M22.2-4C17.8-8.8 13-6.2 16-2.8C18-1.6 20.6-2.4 22.2-4Z" fill="${feature || '#84ef66'}" stroke-width=".55"/><path d="M22.8-4.8C27.2-9.4 31.8-6.2 28.4-3C26.4-2 24-3 22.8-4.8Z" fill="${feature || '#0aba74'}" stroke-width=".55"/></g>`,
    halo: () => { const hl = `cx="22" cy="${py(-5.2)}" rx="${f2(10.2 * s)}" ry="2.8" fill="none"`; return `<ellipse ${hl} opacity=".35" stroke="${feature || '#fde047'}" stroke-width="3.6"/><ellipse ${hl} stroke="${feature || gF}" stroke-width="1.7"/>` }
  }

  // Keep both ends attached. Drape the strand over facial hair and reserve room for the pendant.
  const beardDrop = detail === 'long-beard' ? 5.4 + (fs - 1) * 3 : beard || detail === 'goatee' ? 1.7 * fs : 0
  const drop = Math.max(beardDrop, neck ? (neck === 'bandana' ? 4 : 2.6) * ns : 0)
  const drape = Math.min(drop, 50 - chin - js * 4.5 - 3.2)
  const necks: Record<string, () => string> = {
    bowtie: () => `<g transform="translate(0 ${chin})"><path d="M22 0L14-3.5Q13 0 14 3.5ZM22 0L30-3.5Q31 0 30 3.5Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><rect x="20.3" y="-1.8" width="3.4" height="3.6" rx="1.3" fill="${acc.neckShadow}"/></g>`,
    scarf: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.68)}-3.4Q22 0.8 ${f1(22 + side * 0.68)}-3.4Q${f1(22 + side * 0.72)} 0.6 ${f1(22 + side * 0.56)} 2Q22 4.4 ${f1(22 - side * 0.56)} 2Q${f1(22 - side * 0.72)} 0.6 ${f1(22 - side * 0.68)}-3.4Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M25 0.8L29.8 0.2L31.2 7.2Q28.2 7.8 25.8 6.8Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><line x1="26.2" x2="30.3" y1="4.6" y2="4.4" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="1.15"/></g>`,
    tie: () => `<g transform="translate(0 ${chin})"><path d="M16-2.6L21.6-.6L18.2 1.6ZM28-2.6L22.4-.6L25.8 1.6Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".45"/><path d="M20.4 .4L23.6 .4L25.4 9.2L22 12.2L18.6 9.2Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M20.2 4.2L24.1 3M19.5 7.4L24.6 6" opacity=".62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width=".95"/><path d="M19.8-1.4L24.2-1.4L23.3 1.4L20.7 1.4Z" fill="${acc.neckShadow}"/></g>`,
    headphones: () => {
      const cf = audio || '#1f2430', cr = audio ? '#ffffff99' : '#9785ff', ci = '#475569'
      const cup = (o1: number, o2: number, o3: number) => `<rect x="${f1(22 + o1)}" y="-5.7" width="5.2" height="11.4" rx="3.1" fill="${cf}" stroke="${cr}" stroke-width="1.1"/><rect x="${f1(22 + o2)}" y="-2.8" width="2" height="5.6" rx="1.4" fill="${ci}"/><rect x="${f1(22 + o3)}" y="-4.3" width="2" height="8.6" rx="1.6" fill="#334155"/>`
      return `<g transform="translate(0 ${m.earY})">${cupX.map((x, i) => {
        const offset = x - 22
        return wrap(cup(offset - 2.6, offset + (i ? -.6 : -1.4), offset + (i ? -2.8 : .8)), scaleAround(x, 0, cupScale))
      }).join('')}</g>`
    },
    bandana: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.62)}-2.8Q22 .4 ${f1(22 + side * 0.62)}-2.8L22 6.4Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><g fill="${acc.neckStripe}" opacity=".82"><circle cx="22" cy="1.6" r=".85"/><circle cx="19.3" cy=".6" r=".65"/><circle cx="24.7" cy=".6" r=".65"/></g></g>`,
    pearls: () => {
      const pf = jewel || prF, ps = jewel || '#b18a54', span = beard || neck ? Math.max(jaw, side * .64) : jaw
      const sag = 3.5 + drop + (js - 1) * .65
      const half = Math.max(2, Math.round(Math.hypot(span, sag) / (2.28 + js * 1.28)))
      const beads = Array.from({ length: 2 * half + 1 }, (_, i) => {
        // Distribute beads more densely on the steeper portions of the strand.
        const t = i / half - 1
        const u = t + t * (1 - t * t) * Math.min(.24, sag / span * .24)
        const r = Math.min(span / half * .62, 1.03 + js * .95) * (1 - Math.abs(u) * .19)
        const cx = 22 + u * span, cyP = -2.2 + (1 - u * u) * sag
        return `<circle cx="${f2(cx)}" cy="${f2(cyP)}" r="${f2(r)}" fill="${pf}" stroke="${ps}" stroke-width=".25"/><circle cx="${f2(cx - r * 0.32)}" cy="${f2(cyP - r * 0.34)}" r="${f2(r * 0.28)}" fill="#fff" opacity=".9"/>`
      }).join('')
      return `<g transform="translate(0 ${chin})"><path d="M${f2(22 - span)}-2.2Q22 ${f2(2 * sag - 2.2)} ${f2(22 + span)}-2.2" fill="none" stroke="${ps}" stroke-width=".6" opacity=".55"/>${beads}</g>`
    },
    'star-necklace': () => {
      const ch = jewel || gF, sf = jewel || gF, ss = jewel || '#92400e', span = beard || neck ? Math.max(jaw, side * .63) : jaw * .96
      return `<path d="M${f2(22 - span)} ${f2(chin - 2.4)}Q22 ${f2(chin + 4.8 + drape * 2)} ${f2(22 + span)} ${f2(chin - 2.4)}" fill="none" stroke="${ch}" stroke-linecap="round" stroke-width="1.15"/><circle cx="22" cy="${f2(chin + 1.3 + drape)}" r=".85" fill="none" stroke="${ch}" stroke-width=".7"/><g transform="translate(22 ${f2(chin + 1.8 + js * 2.5 + drape)}) scale(${f2(.4 + js * .6)})"><path d="M0-3.65L.97-1.33L3.47-1.13L1.57 .51L2.15 2.95L0 1.65L-2.15 2.95L-1.57 .51L-3.47-1.13L-.97-1.33Z" fill="${sf}" stroke="${ss}" stroke-linejoin="round" stroke-width=".5"/><circle cx="-.9" cy="-.9" r=".62" fill="#fff" opacity=".88"/></g>`
    }
  }

  // Composite from back to front. The studio pack fits its own paths in local coordinates.
  const back: string[] = []
  const draw = (slot: ImpletSlot, map: Record<string, () => string>, xf = '') => {
    const token = cfg[slot]
    if (!token) return ''
    const pack = resolvePackItem(slot, token)
    const item = pack?.draw({ ...anchors, color: color(slot) ?? undefined }, p, acc)
    if (pack?.fitted) xf = ''
    const rear = item?.back || backToppers[token]?.()
    if (rear) back.push(wrap(rear, xf))
    return wrap(item?.front || map[token]?.() || '', xf)
  }
  const wings = draw('wings', {})
  const hair = cfg.hair && !cfg.hair.startsWith('@') ? drawHair(anchors, acc) : null
  if (hair?.back) back.push(hair.back)
  const head = hair ? hair.front : draw('hair', {}, hairXf)
  const traits = draw('feature', toppers, featureXf)
  const face = draw('flair', flairs, detail === 'goatee' ? '' : flairXf) + draw('cheeks', flairs)
  const frames = draw('glasses', glassesMap, glXf)
  const hat = draw('topper', toppers, topXf)
  const extras = draw('neck', necks, nkXf) + draw('pendant', necks) + draw('audio', necks) +
    draw('earrings', flairs) + draw('effect', flairs, `translate(4 -3) ${scaleAround(22 + side + 1.2, cy + 5.3, cfg.effectScale)}`)
  return { back: back.join('') + backHp, flair: face, glasses: frames, topper: head + hat + traits, neck: wings + extras }
}
