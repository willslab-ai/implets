import { renderAccessoryParts } from './accessories.js'
import { encodeBotlingDna, resolveBotlingInput, sanitizeBotlingConfig } from './dna.js'
import { hashSeed } from './gaze.js'
import { clamp, happyArcPath, starEyePath } from './geometry.js'
import { computePoseFrame, moodTarget, zzzFrame } from './moods.js'
import { resolvePackItem } from './packs.js'
import { buildAccessoryPalette, buildBotlingPalette, isHairTopper, isFacialHair } from './palette.js'
import {
  BOTLING_EYE_SHAPE_ASPECT, BOTLING_MOODS, type BotlingConfig, type BotlingEyeShape,
  type BotlingMood, type BotlingSlot
} from './types.js'

const f2 = (n: number) => n.toFixed(2)
const tf = (x: number, y: number) => (x || y ? ` transform="translate(${f2(x)} ${f2(y)})"` : '')
const finite = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

const stopTag = (off: number | string, col: string, op?: number | string) =>
  `<stop offset="${off}%" stop-color="${col}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`

function grad(radial: boolean, id: string, uid: string, lit: string, mid: string, shade: string,
  a = radial ? 36 : 14, b = radial ? 24 : 8, c = radial ? 76 : 86, d = 92, m = radial ? 52 : 54): string {
  const tag = radial ? 'radialGradient' : 'linearGradient'
  const attrs = radial ? `cx="${a}%" cy="${b}%" r="${c}%"` : `x1="${a}%" y1="${b}%" x2="${c}%" y2="${d}%"`
  return `<${tag} id="${id}-${uid}" ${attrs}>${stopTag(0, lit)}${stopTag(m, mid)}${stopTag(100, shade)}</${tag}>`
}

// Object-relative paint stays inside the original hair contours, including scaled sideburns.
function wisdomPaint(uid: string, hair: boolean, emitFade: boolean): string {
  const strands = hair
    ? 'M19 58Q36 7 66 13M30 49Q53 6 79 24M65 33Q82 29 94 62'
    : 'M14 42Q32 82 54 88M36 74Q52 90 74 74M72 68Q84 56 90 36'
  const fade = `<linearGradient id="temple-${uid}">${stopTag(0, '#bac2cc', .8)}${stopTag(28, '#bac2cc', 0)}${stopTag(72, '#bac2cc', 0)}${stopTag(100, '#bac2cc', .8)}</linearGradient>`
  return `${emitFade ? fade : ''}<pattern id="${hair ? 'hw' : 'fw'}-${uid}" width="1" height="1" viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="url(#${hair ? 'hr' : 'fl'}-${uid})"/><rect width="100" height="100" fill="url(#temple-${uid})"/><g fill="none" stroke-linecap="round"><path d="${strands}" stroke="#66707c" stroke-width="2.6"/><path d="${strands}" stroke="#dee1df" stroke-width="1.4"/></g></pattern>`
}

const SAFE_ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,47}$/
const SAFE_VIEWBOX_RE = /^-?\d+(?:\.\d+)?(?:\s+-?\d+(?:\.\d+)?){3}$/
const DEFAULT_VIEWBOX = '-8 -16 60 68'

function sanitizeIdPrefix(raw: string | undefined, fallbackKey: string): string {
  const cleaned = typeof raw === 'string' ? raw.trim().replace(/[^A-Za-z0-9_-]/g, '') : ''
  if (SAFE_ID_RE.test(cleaned)) return cleaned
  return cleaned ? `b${cleaned.slice(0, 46)}` : `b${hashSeed(fallbackKey).toString(36)}`
}

function sanitizeViewBox(raw: string | undefined, fallback = DEFAULT_VIEWBOX): string {
  const trimmed = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : ''
  return SAFE_VIEWBOX_RE.test(trimmed) ? trimmed : fallback
}

const ESC: Record<string, string> = { '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;' }
const escapeAttr = (raw: string) => raw.replace(/[&"'<>]/g, ch => ESC[ch])

export interface RenderBotlingSvgOptions {
  size?: number
  viewBox?: string
  animated?: boolean
  /** 'readme' emits a zero-JS CSS-keyframe animated SVG safe for GitHub READMEs. */
  mode?: 'default' | 'readme'
  mood?: BotlingMood
  phase?: number
  mutedBody?: boolean
  hideEyes?: boolean
  /** Custom key-light focal offset in [-1..1] for draggable 3D light demos. */
  lightX?: number
  lightY?: number
  /** Optional stable ID prefix for deterministic snapshots & SSR. */
  idPrefix?: string
  /** Optional accessible label for the SVG image (omit on decorative thumbnails). */
  ariaLabel?: string
}

export function renderBotlingSvg(input: string | Partial<BotlingConfig>, opts: RenderBotlingSvgOptions = {}): string {
  const cfg = resolveBotlingInput(input)
  const rawSize = Number(opts.size)
  const size = Number.isFinite(rawSize) ? Math.round(clamp(rawSize, 8, 2048)) : 128
  const viewBox = sanitizeViewBox(opts.viewBox)
  const isReadme = opts.mode === 'readme'
  const animated = opts.animated !== false && !isReadme
  const mutedBody = opts.mutedBody === true
  const hideEyes = opts.hideEyes === true
  const lx = clamp(finite(opts.lightX, -0.35), -1, 1)
  const ly = clamp(finite(opts.lightY, -0.45), -1, 1)

  const moodAttr: BotlingMood = typeof opts.mood === 'string' && (BOTLING_MOODS as readonly string[]).includes(opts.mood) ? opts.mood : 'idle'
  const mood = mutedBody || hideEyes ? '' : moodAttr
  const [ax, ay, mv] = moodTarget(mood)
  const [mRoll, mDropY, , , mSlp, mBlush] = mv
  const useSleep = mSlp > 0.5

  const moodKey = mood && mood !== 'idle' && mood !== 'none' ? `|${mood}` : ''
  const uid = sanitizeIdPrefix(opts.idPrefix, `${encodeBotlingDna(cfg)}|${viewBox}|${f2(lx)}|${f2(ly)}|${+mutedBody}|${+isReadme}${moodKey}`)

  const p = buildBotlingPalette(cfg.color, cfg.finish)
  const acc = buildAccessoryPalette(cfg.color, cfg)
  const [m, baseW, path, poseHide, poseStars, eyes] = computePoseFrame(cfg.variant, cfg.eyeSize, cfg.eyeShape, ax, ay, mRoll, mv, 1, true)
  const parts = renderAccessoryParts(cfg, uid, p, acc)

  const hasHairW = cfg.topperWisdom && isHairTopper(cfg.topper)
  const hasFlairW = cfg.flairWisdom && isFacialHair(cfg.flair)
  const wisdom = (hasHairW ? wisdomPaint(uid, true, true) : '') + (hasFlairW ? wisdomPaint(uid, false, !hasHairW) : '')

  const pct = (offset: number) => (50 + offset).toFixed(1)
  const specCx = f2(22 + lx * 14)
  const specCy = f2(21 + ly * 16)

  const label = typeof opts.ariaLabel === 'string' && opts.ariaLabel.trim() ? opts.ariaLabel.trim() : 'Botling avatar'
  const a11yAttrs = mutedBody ? 'aria-hidden="true"' : `role="img" aria-label="${escapeAttr(label)}"`
  const dataAttrs = animated
    ? ` data-bot="1" data-v="${cfg.variant}" data-es="${cfg.eyeSize}" data-esh="${cfg.eyeShape}" data-mood="${moodAttr}" data-phase="${f2(finite(opts.phase, 0.4))}" data-spx="${specCx}" data-spy="${specCy}"`
    : ''

  const readmeStyle = isReadme
    ? `<style>.bf-${uid}{animation:bf-f-${uid} 3.2s ease-in-out infinite}.be-${uid}{transform-origin:22px ${m.eyeY.toFixed(1)}px;animation:bf-b-${uid} 4.4s ease-in-out infinite}@keyframes bf-f-${uid}{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}@keyframes bf-b-${uid}{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}</style>`
    : ''

  const bodyMarkup = mutedBody
    ? `<path d="${path}" fill="rgba(148,155,176,0.16)" stroke="rgba(148,155,176,0.34)" stroke-width=".9"/>`
    : `<g data-layer="body"><path data-b="1" d="${path}" fill="url(#bf-${uid})" stroke="${p.edgeStroke}" stroke-width=".65"/><g clip-path="url(#cp-${uid})" pointer-events="none"><ellipse data-sp="1" cx="${specCx}" cy="${specCy}" rx="10.2" ry="6.2" fill="url(#bs-${uid})" transform="rotate(-16 ${specCx} ${specCy})"/><path data-rm="1" d="${path}" fill="none" stroke="url(#br-${uid})" stroke-width="2.1"/></g></g>`

  const lidClips = hideEyes ? '' : eyes.map(([s, , , , , , , d]) => `<clipPath id="l${s}-${uid}"><path data-cl${s}="1" d="${d}"/></clipPath>`).join('')
  const eyesMarkup = hideEyes
    ? ''
    : `<g data-layer="eyes"${isReadme ? ` class="be-${uid}"` : ''}><g data-eye="1" opacity="${poseHide ? 0 : 1}">${eyes.map(([s, , x0, y0, ew, eh, rx, , hx, gY, gR, hx2, hy2, rectOp, go, go2]) => {
        const op = rectOp < 0.99 ? ` opacity="${f2(rectOp)}"` : ''
        const rect = `x="${f2(x0)}" y="${f2(y0)}" width="${f2(ew)}" height="${f2(eh)}" rx="${f2(rx)}"`
        return `<g transform="translate(0 .38)" clip-path="url(#l${s}-${uid})"><rect data-r${s}="1" ${rect} fill="${p.eyeRecess}"${op}/></g><g clip-path="url(#l${s}-${uid})"><rect data-e${s}="1" ${rect} fill="${p.eyeFill}"${op}/><circle data-h${s}="1" cx="${f2(hx)}" cy="${f2(gY)}" r="${f2(gR)}" fill="${p.eyeSheen}" opacity="${f2(go)}"/><circle data-h${s}2="1" cx="${f2(hx2)}" cy="${f2(hy2)}" r="${f2(Math.max(0.42, ew * 0.12))}" fill="${p.eyeSheen}" opacity="${f2(go2)}"/></g>`
      }).join('')}</g><g data-arc="1" fill="none" stroke="${p.eyeFill}" stroke-linecap="round" stroke-width="${f2(Math.max(1.5, baseW * 0.34))}">${eyes.map(e => `<path data-arc${e[0]}="1" d="${e[16]}" opacity="${f2(e[17])}"/>`).join('')}</g><g data-star="1" fill="${p.eyeFill}" opacity="${poseStars ? 1 : 0}">${eyes.map(e => `<path data-star${e[0]}="1" d="${e[18]}"${e[19] < 1 ? ' opacity="0"' : ''}/>`).join('')}</g></g>`

  const moodBlush = !mutedBody && !hideEyes && cfg.flair !== 'blush' && (animated || mBlush > 0)
    ? `<g data-blush="1" fill="#fb7185" opacity="${f2(mBlush * 0.58)}">${[eyes[0][1] - 2.5, eyes[1][1] + 2.5].map(cx => `<ellipse cx="${f2(cx)}" cy="${f2(Math.min(m.chinY - 2.2, m.eyeY + m.eyeH * 0.56 + 2))}" rx="2.9" ry="1.55"/>`).join('')}</g>`
    : ''

  const defs = `<defs><radialGradient id="bf-${uid}" cx="${pct(lx * 32)}%" cy="${pct(ly * 32)}%" fx="${pct(lx * 42)}%" fy="${pct(ly * 42)}%" r="74%">${stopTag(0, p.highlight)}${stopTag(24, p.lit)}${stopTag(62, p.mid)}${stopTag(89, p.shadow)}${stopTag(100, p.deepShadow)}</radialGradient><radialGradient id="bs-${uid}" cx="34%" cy="23%" r="48%">${stopTag(0, '#fff', p.specularOpacity)}${stopTag(46, '#fff', f2(p.specularOpacity * 0.24))}${stopTag(100, '#fff', 0)}</radialGradient><linearGradient id="br-${uid}" x1="16%" y1="10%" x2="84%" y2="94%">${stopTag(0, '#fff', '.34')}${stopTag(48, '#fff', 0)}${stopTag(100, p.rim, p.rimOpacity)}</linearGradient>${grad(true, 'hr', uid, acc.hairLit, acc.hairMid, acc.hairShadow)}${grad(false, 'ht', uid, acc.hatLit, acc.hatMid, acc.hatShadow)}${grad(false, 'gl', uid, acc.glassesLit, acc.glassesMid, acc.glassesShadow)}${grad(false, 'nk', uid, acc.neckLit, acc.neckMid, acc.neckShadow)}${grad(true, 'fl', uid, acc.flairLit, acc.flairMid, acc.flairShadow)}${grad(false, 'gd', uid, '#fef08a', '#f59e0b', '#b45309')}${grad(true, 'pr', uid, '#fff', '#f1f5f9', '#cbd5e1', 32, 28, 72)}${grad(false, 'lt', uid, '#c98448', '#8b4f24', '#522b10')}${grad(false, 'ln', uid, '#334155', '#141821', '#090c12', 0, 0, 100, 100, 52)}${wisdom}${lidClips}<clipPath id="cp-${uid}"><path data-clip="1" d="${path}"/></clipPath></defs>`
  const groundShadow = mutedBody ? '' : `<ellipse data-layer="shadow" data-sh="1" cx="22" cy="40.6" rx="13" ry="2.2" fill="${p.groundShadow}"/>`
  const headAttrs = `${isReadme ? ` class="bf-${uid}"` : ''}${tf(ax * 1.15, ay * 0.85 + mDropY)}`
  const faceAttrs = tf(ax * 1.4, ay)
  const showStaticBusy = !animated && (mood === 'think' || mood === 'work')
  const busyDots = animated || showStaticBusy
    ? `<g data-dots="1" fill="${cfg.color}">${[18.4, 22, 25.6].map((cx, i) => `<circle data-dot="${i}" cx="${cx}" cy="43.8" r="1.15" opacity="${showStaticBusy ? f2(0.95 - i * 0.33) : 0}"/>`).join('')}</g>`
    : ''
  const zzzMarkup = !mutedBody && !hideEyes && (animated || useSleep)
    ? `<g data-zzz="1" fill="${p.highlight}" font-size="6.2" font-weight="700" opacity="${+useSleep}">${[0.15, 0.5, 0.8].map((u, i) => {
        const [xf, op] = zzzFrame(u, m)
        return `<text data-z="${i}" transform="${xf}" opacity="${f2(op)}">z</text>`
      }).join('')}</g>`
    : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}" ${a11yAttrs}${dataAttrs}>${readmeStyle}${defs}${groundShadow}<g data-h="1"${headAttrs}><g data-layer="back">${parts.back}</g>${bodyMarkup}<g data-face="1"${faceAttrs}>${moodBlush}<g data-layer="flair">${parts.flair}</g>${eyesMarkup}<g data-layer="glasses">${parts.glasses}</g></g><g data-layer="topper">${parts.topper}</g><g data-layer="neck">${parts.neck}</g></g>${busyDots}${zzzMarkup}</svg>`
}

export function renderEyeGlyphSvg(shape: BotlingEyeShape): string {
  const ea = BOTLING_EYE_SHAPE_ASPECT[shape] ?? BOTLING_EYE_SHAPE_ASPECT.pill
  const w = 4.6 * ea.w
  const h = 7.4 * ea.h
  const isAnime = shape === 'anime'
  const pair = (draw: (x: number) => string) => draw(11) + draw(25)
  const glint = (cx: number, cy: number, r: number, opacity: string) =>
    `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" fill="var(--popover, #181b24)" opacity="${opacity}"/>`
  const inner = shape === 'happy'
    ? `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.1">${pair(x => `<path d="${happyArcPath(x, 14.5, w * 1.05, h * 0.95)}"/>`)}</g>`
    : shape === 'star'
      ? `<g fill="currentColor">${pair(x => `<path d="${starEyePath(x, 14, w * 0.65, h * 0.62)}"/>`)}</g>`
      : `<g fill="currentColor">${pair(x => `<rect x="${f2(x - w / 2)}" y="${f2(14 - h / 2)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(Math.min(w, h) * ea.rxRatio)}"/>${glint(x - w * 0.2, 14 - h * 0.24, w * (isAnime ? 0.23 : 0.17), '.88')}${isAnime ? glint(x + w * 0.22, 14 + h * 0.22, w * 0.12, '.78') : ''}`)}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="26" viewBox="0 0 36 28">${inner}</svg>`
}

const WIDE_HAIR_VB = '-3 -10 50 48', SIDE_VB = '-2 10 48 30', BEARD_VB = '4 16 36 27'
const THUMB_VB: Record<string, string> = {
  bob: WIDE_HAIR_VB, pigtails: WIDE_HAIR_VB, ponytail: WIDE_HAIR_VB, 'bow-hair': WIDE_HAIR_VB,
  headphones: '-2 -6 48 44', sparkle: '14 -2 32 28', 'long-beard': '2 16 40 32',
  sideburns: SIDE_VB, earrings: SIDE_VB, beard: BEARD_VB, goatee: BEARD_VB
}
const SLOT_VB: Record<BotlingSlot, string> = { topper: '2 -13 40 32', glasses: '5 8 34 24', neck: '2 22 40 30', flair: '4 14 36 26' }

export function renderAccessoryThumbSvg(
  slot: BotlingSlot, itemId: string, cfg: Partial<BotlingConfig> = {}, size = 32, idPrefix?: string
): string {
  const c = sanitizeBotlingConfig(cfg)
  const matchHair = slot === 'flair' && isFacialHair(itemId) && isHairTopper(c.topper) && c.flairColor === 'auto'
  const base = sanitizeBotlingConfig({
    ...c, variant: 'orb', eyeSize: 1, topper: '', glasses: '', neck: '', flair: '',
    topperScale: 1, glassesScale: 1, neckScale: 1, flairScale: 1,
    flairColor: matchHair ? c.topperColor : c.flairColor,
    [slot]: itemId
  })
  const packViewBox = resolvePackItem(slot, itemId)?.thumbViewBox
  const viewBox = packViewBox ? sanitizeViewBox(packViewBox, '0 0 44 44') : (THUMB_VB[itemId] ?? SLOT_VB[slot] ?? '0 0 44 44')
  return renderBotlingSvg(base, { size, viewBox, animated: false, mutedBody: true, hideEyes: true, idPrefix: idPrefix ?? `th-${slot}-${itemId}` })
}
