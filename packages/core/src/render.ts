import { renderAccessoryParts } from './accessories.js'
import { encodeBotlingDna, resolveBotlingInput, sanitizeBotlingConfig } from './dna.js'
import { hashSeed } from './gaze.js'
import {
  botlingEyeScale,
  clamp,
  happyArcPath,
  pointsToSvgPath,
  projectBotlingEye,
  projectBotlingRing,
  sampleBotlingRing,
  starEyePath,
  variantMetrics
} from './geometry.js'
import { resolvePackItem } from './packs.js'
import { buildAccessoryPalette, buildBotlingPalette, isHairTopper, isFacialHair } from './palette.js'
import {
  BOTLING_EYE_SHAPE_ASPECT,
  BOTLING_MOODS,
  DEFAULT_BOTLING_CONFIG,
  type BotlingConfig,
  type BotlingEyeShape,
  type BotlingMood,
  type BotlingSlot
} from './types.js'

function linearPaint(id: string, uid: string, lit: string, mid: string, shade: string,
  x1 = 14, y1 = 8, x2 = 86, y2 = 92, middle = 54): string {
  return `<linearGradient id="${id}-${uid}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%"><stop offset="0%" stop-color="${lit}"/><stop offset="${middle}%" stop-color="${mid}"/><stop offset="100%" stop-color="${shade}"/></linearGradient>`
}

function radialPaint(id: string, uid: string, lit: string, mid: string, shade: string,
  cx = 36, cy = 24, r = 76): string {
  return `<radialGradient id="${id}-${uid}" cx="${cx}%" cy="${cy}%" r="${r}%"><stop offset="0%" stop-color="${lit}"/><stop offset="52%" stop-color="${mid}"/><stop offset="100%" stop-color="${shade}"/></radialGradient>`
}

// Object-relative paint stays inside the original hair contours, including scaled sideburns.
function wisdomPaint(uid: string, hair: boolean, emitFade: boolean): string {
  const kind = hair ? 'hw' : 'fw'
  const gradient = hair ? 'hr' : 'fl'
  const strands = hair
    ? 'M19 58 Q36 7 66 13 M30 49 Q53 6 79 24 M65 33 Q82 29 94 62'
    : 'M14 42 Q32 82 54 88 M36 74 Q52 90 74 74 M72 68 Q84 56 90 36'
  const stop = (offset: number, opacity: number) => `<stop offset="${offset}" stop-color="#bac2cc" stop-opacity="${opacity}"/>`
  const fade = `<linearGradient id="temple-${uid}">${stop(0, .8)}${stop(.28, 0)}${stop(.72, 0)}${stop(1, .8)}</linearGradient>`
  const rect = (fill: string) => `<rect width="100" height="100" fill="url(#${fill}-${uid})"/>`
  return `${emitFade ? fade : ''}<pattern id="${kind}-${uid}" width="1" height="1" viewBox="0 0 100 100" preserveAspectRatio="none">${rect(gradient)}${rect('temple')}<g fill="none" stroke-linecap="round"><path d="${strands}" stroke="#66707c" stroke-width="2.6"/><path d="${strands}" stroke="#dee1df" stroke-width="1.4"/></g></pattern>`
}

const MOOD_SET = new Set<string>(BOTLING_MOODS)
const SAFE_ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,47}$/
const SAFE_VIEWBOX_RE = /^-?\d+(?:\.\d+)?(?:\s+-?\d+(?:\.\d+)?){3}$/
const DEFAULT_VIEWBOX = '-8 -16 60 68'

function sanitizeIdPrefix(raw: string | undefined, fallbackKey: string): string {
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/[^A-Za-z0-9_-]/g, '')
    if (SAFE_ID_RE.test(cleaned)) return cleaned
    if (cleaned.length > 0) return `b${cleaned.slice(0, 46)}`
  }
  return `b${hashSeed(fallbackKey).toString(36)}`
}

function sanitizeViewBox(raw: string | undefined, fallback = DEFAULT_VIEWBOX): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim().replace(/\s+/g, ' ')
    if (SAFE_VIEWBOX_RE.test(trimmed)) return trimmed
  }
  return fallback
}

const ESC: Record<string, string> = { '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;' }
function escapeAttr(raw: string): string {
  return raw.replace(/[&"'<>]/g, ch => ESC[ch])
}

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

export function renderBotlingSvg(
  input: string | Partial<BotlingConfig>,
  opts: RenderBotlingSvgOptions = {}
): string {
  const cfg = resolveBotlingInput(input)
  const rawSize = typeof opts.size === 'number' ? opts.size : Number(opts.size)
  const size = Number.isFinite(rawSize) ? Math.round(clamp(rawSize, 8, 2048)) : 128
  const viewBox = sanitizeViewBox(opts.viewBox)
  const animated = opts.animated !== false && opts.mode !== 'readme'
  const isReadme = opts.mode === 'readme'
  const mutedBody = opts.mutedBody === true
  const hideEyes = opts.hideEyes === true
  const lx = typeof opts.lightX === 'number' && Number.isFinite(opts.lightX) ? clamp(opts.lightX, -1, 1) : -0.35
  const ly = typeof opts.lightY === 'number' && Number.isFinite(opts.lightY) ? clamp(opts.lightY, -1, 1) : -0.45

  const moodAttr: BotlingMood =
    typeof opts.mood === 'string' && MOOD_SET.has(opts.mood)
      ? (opts.mood as BotlingMood)
      : cfg.feeling === 'auto'
        ? 'idle'
        : cfg.feeling
  const applyMood = !mutedBody && !hideEyes
  const useHappyArcs = cfg.eyeShape === 'happy' || (applyMood && moodAttr === 'happy')
  const winkRight = applyMood && moodAttr === 'wink'
  const useStars = cfg.eyeShape === 'star' && !useHappyArcs
  const isAnime = cfg.eyeShape === 'anime'
  const sleepySq = applyMood && moodAttr === 'sleepy' ? 0.56 : 1
  const sleepyDrop = applyMood && moodAttr === 'sleepy' ? 0.8 : 0
  const alertScale = applyMood && moodAttr === 'alert' ? 1.15 : 1
  const curiousScale = applyMood && moodAttr === 'curious' ? 1.12 : 1
  const curiousRoll = applyMood && moodAttr === 'curious' ? 7.2 : 0

  const fallbackUidKey = `${encodeBotlingDna(cfg)}|${viewBox}|${lx.toFixed(2)}|${ly.toFixed(2)}|${mutedBody ? 1 : 0}|${isReadme ? 1 : 0}${curiousRoll ? '|c' : ''}`
  const uid = sanitizeIdPrefix(opts.idPrefix, fallbackUidKey)

  const p = buildBotlingPalette(cfg.color, cfg.finish)
  const acc = buildAccessoryPalette(cfg.color, cfg)
  const m = variantMetrics(cfg.variant)
  const es = botlingEyeScale(cfg.eyeSize)
  const ea = BOTLING_EYE_SHAPE_ASPECT[cfg.eyeShape] ?? BOTLING_EYE_SHAPE_ASPECT.pill
  const ring = sampleBotlingRing(cfg.variant)
  const path = pointsToSvgPath(curiousRoll ? projectBotlingRing(ring, 0, 0, curiousRoll) : ring)
  const eL = projectBotlingEye(-1, cfg.variant, 0, 0, cfg.eyeSize)
  const eR = projectBotlingEye(1, cfg.variant, 0, 0, cfg.eyeSize)
  const baseW = m.eyeW * es.w * ea.w * alertScale
  const baseH = m.eyeH * es.h * ea.h * alertScale
  const lw = baseW
  const rw = baseW * curiousScale
  const lh = Math.max(0.75, baseH * sleepySq)
  const rh = Math.max(0.75, baseH * sleepySq * curiousScale)
  const parts = renderAccessoryParts(cfg, uid, p, acc)

  const hasHairW = cfg.topperWisdom && isHairTopper(cfg.topper)
  const hasFlairW = cfg.flairWisdom && isFacialHair(cfg.flair)
  const wisdom = (hasHairW ? wisdomPaint(uid, true, true) : '') +
    (hasFlairW ? wisdomPaint(uid, false, !hasHairW) : '')

  const phase = typeof opts.phase === 'number' && Number.isFinite(opts.phase) ? opts.phase : 0.4

  const gradCx = (50 + lx * 32).toFixed(1)
  const gradCy = (50 + ly * 32).toFixed(1)
  const gradFx = (50 + lx * 42).toFixed(1)
  const gradFy = (50 + ly * 42).toFixed(1)
  const specCx = (22 + lx * 14).toFixed(2)
  const specCy = (21 + ly * 16).toFixed(2)

  const a11yAttrs = mutedBody
    ? 'aria-hidden="true"'
    : `role="img" aria-label="${escapeAttr(typeof opts.ariaLabel === 'string' && opts.ariaLabel.trim() ? opts.ariaLabel.trim() : 'Botling avatar')}"`

  const dataAttrs = animated
    ? `data-bot="1" data-v="${cfg.variant}" data-es="${cfg.eyeSize}" data-esh="${cfg.eyeShape}" data-mood="${moodAttr}" data-phase="${phase.toFixed(2)}" data-spx="${specCx}" data-spy="${specCy}"`
    : ''

  const readmeStyle = isReadme
    ? `<style>.bf-${uid}{animation:bf-f-${uid} 3.2s ease-in-out infinite}.be-${uid}{transform-origin:22px ${m.eyeY.toFixed(1)}px;animation:bf-b-${uid} 4.4s ease-in-out infinite}@keyframes bf-f-${uid}{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}@keyframes bf-b-${uid}{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}</style>`
    : ''

  const bodyMarkup = mutedBody
    ? `<path d="${path}" fill="rgba(148,155,176,0.16)" stroke="rgba(148,155,176,0.34)" stroke-width=".9"/>`
    : `<g data-layer="body"><path data-b="1" d="${path}" fill="url(#bf-${uid})" stroke="${p.edgeStroke}" stroke-width=".65"/><g clip-path="url(#cp-${uid})" pointer-events="none"><ellipse data-sp="1" cx="${specCx}" cy="${specCy}" rx="10.2" ry="6.2" fill="url(#bs-${uid})" transform="rotate(-16 ${specCx} ${specCy})"/><path data-rm="1" d="${path}" fill="none" stroke="url(#br-${uid})" stroke-width="2.1"/></g></g>`

  function eye(side: 'l' | 'r', pos: typeof eL, ew: number, eh: number, hidden = false) {
    const erx = Math.min(ew, eh) * ea.rxRatio
    const op = hidden ? ' opacity="0"' : ''
    return `<rect data-r${side}="1" x="${(pos.cx - ew / 2).toFixed(2)}" y="${(pos.cy - eh / 2 + 0.4).toFixed(2)}" width="${ew.toFixed(2)}" height="${eh.toFixed(2)}" rx="${erx.toFixed(2)}" fill="${p.eyeRecess}"${op}/><rect data-e${side}="1" x="${(pos.cx - ew / 2).toFixed(2)}" y="${(pos.cy - eh / 2).toFixed(2)}" width="${ew.toFixed(2)}" height="${eh.toFixed(2)}" rx="${erx.toFixed(2)}" fill="${p.eyeFill}"${op}/><circle data-h${side}="1" cx="${(pos.cx - ew * 0.2).toFixed(2)}" cy="${(pos.cy - eh * 0.24).toFixed(2)}" r="${Math.max(0.65, ew * (isAnime ? 0.24 : 0.18)).toFixed(2)}" fill="${p.eyeSheen}"${op}/><circle data-h${side}2="1" cx="${(pos.cx + ew * 0.22).toFixed(2)}" cy="${(pos.cy + eh * 0.2).toFixed(2)}" r="${Math.max(0.42, ew * 0.12).toFixed(2)}" fill="${p.eyeSheen}" opacity="${!hidden && isAnime ? 0.82 : 0}"/>`
  }

  const eyesMarkup = hideEyes
    ? ''
    : `<g data-layer="eyes"${isReadme ? ` class="be-${uid}"` : ''}><g data-eye="1" opacity="${useHappyArcs || useStars ? 0 : 1}">${eye('l', eL, lw, lh)}${eye('r', eR, rw, rh, winkRight)}</g><g data-arc="1" fill="none" stroke="${p.eyeFill}" stroke-linecap="round" stroke-width="${Math.max(1.5, baseW * 0.34).toFixed(2)}"><path data-arcl="1" d="${happyArcPath(eL.cx, eL.cy, lw, baseH)}" opacity="${useHappyArcs ? 1 : 0}"/><path data-arcr="1" d="${happyArcPath(eR.cx, eR.cy, rw, baseH)}" opacity="${useHappyArcs || winkRight ? 1 : 0}"/></g><g data-star="1" fill="${p.eyeFill}" opacity="${useStars ? 1 : 0}"><path data-starl="1" d="${starEyePath(eL.cx, eL.cy, lw * 0.66, lh * 0.62)}"/><path data-starr="1" d="${starEyePath(eR.cx, eR.cy, rw * 0.66, rh * 0.62)}"${winkRight ? ' opacity="0"' : ''}/></g></g>`

  const headTransform = sleepyDrop ? ` transform="translate(0 ${sleepyDrop.toFixed(2)})"` : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}" ${a11yAttrs}${dataAttrs ? ` ${dataAttrs}` : ''}>${readmeStyle}<defs><radialGradient id="bf-${uid}" cx="${gradCx}%" cy="${gradCy}%" fx="${gradFx}%" fy="${gradFy}%" r="74%"><stop offset="0%" stop-color="${p.highlight}"/><stop offset="24%" stop-color="${p.lit}"/><stop offset="62%" stop-color="${p.mid}"/><stop offset="89%" stop-color="${p.shadow}"/><stop offset="100%" stop-color="${p.deepShadow}"/></radialGradient><radialGradient id="bs-${uid}" cx="34%" cy="23%" r="48%"><stop offset="0%" stop-color="#fff" stop-opacity="${p.specularOpacity}"/><stop offset="46%" stop-color="#fff" stop-opacity="${(p.specularOpacity * 0.24).toFixed(3)}"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="br-${uid}" x1="16%" y1="10%" x2="84%" y2="94%"><stop offset="0%" stop-color="#fff" stop-opacity=".34"/><stop offset="48%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="${p.rim}" stop-opacity="${p.rimOpacity}"/></linearGradient>${radialPaint('hr', uid, acc.hairLit, acc.hairMid, acc.hairShadow)}${linearPaint('ht', uid, acc.hatLit, acc.hatMid, acc.hatShadow)}${linearPaint('gl', uid, acc.glassesLit, acc.glassesMid, acc.glassesShadow)}${linearPaint('nk', uid, acc.neckLit, acc.neckMid, acc.neckShadow)}${radialPaint('fl', uid, acc.flairLit, acc.flairMid, acc.flairShadow)}${linearPaint('gd', uid, '#fef08a', '#f59e0b', '#b45309', 15, 5, 85, 95, 55)}${radialPaint('pr', uid, '#fff', '#f1f5f9', '#cbd5e1', 32, 28, 72)}${linearPaint('lt', uid, '#c98448', '#8b4f24', '#522b10', 15, 5, 85, 95, 55)}${linearPaint('ln', uid, '#334155', '#141821', '#090c12', 0, 0, 100, 100, 52)}${wisdom}<clipPath id="cp-${uid}"><path data-clip="1" d="${path}"/></clipPath></defs>${mutedBody ? '' : `<ellipse data-layer="shadow" data-sh="1" cx="22" cy="40.6" rx="13" ry="2.2" fill="${p.groundShadow}"/>`}<g data-h="1"${isReadme ? ` class="bf-${uid}"` : ''}${headTransform}><g data-layer="back">${parts.back}</g>${bodyMarkup}<g data-face="1"><g data-layer="flair">${parts.flair}</g>${eyesMarkup}<g data-layer="glasses">${parts.glasses}</g></g><g data-layer="topper">${parts.topper}</g><g data-layer="neck">${parts.neck}</g></g>${animated ? `<g data-dots="1" fill="${cfg.color}">${[18.4, 22, 25.6].map((cx, i) => `<circle data-dot="${i}" cx="${cx}" cy="43.8" r="1.15" opacity="0"/>`).join('')}</g>` : ''}</svg>`
}

export function renderEyeGlyphSvg(shape: BotlingEyeShape): string {
  const ea = BOTLING_EYE_SHAPE_ASPECT[shape] ?? BOTLING_EYE_SHAPE_ASPECT.pill
  const w = 4.6 * ea.w
  const h = 7.4 * ea.h
  const rx = Math.min(w, h) * ea.rxRatio
  const xs = [11, 25]
  let inner = ''
  if (shape === 'happy') {
    inner = `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.1">${xs.map(x => `<path d="${happyArcPath(x, 14.5, w * 1.05, h * 0.95)}"/>`).join('')}</g>`
  } else if (shape === 'star') {
    inner = `<g fill="currentColor">${xs.map(x => `<path d="${starEyePath(x, 14, w * 0.65, h * 0.62)}"/>`).join('')}</g>`
  } else {
    const isAnime = shape === 'anime'
    inner = `<g fill="currentColor">${xs.map(x => `<rect x="${(x - w / 2).toFixed(2)}" y="${(14 - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rx.toFixed(2)}"/><circle cx="${(x - w * 0.2).toFixed(2)}" cy="${(14 - h * 0.24).toFixed(2)}" r="${(w * (isAnime ? 0.23 : 0.17)).toFixed(2)}" fill="var(--popover, #181b24)" opacity=".88"/>${isAnime ? `<circle cx="${(x + w * 0.22).toFixed(2)}" cy="${(14 + h * 0.22).toFixed(2)}" r="${(w * 0.12).toFixed(2)}" fill="var(--popover, #181b24)" opacity=".78"/>` : ''}`).join('')}</g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="26" viewBox="0 0 36 28">${inner}</svg>`
}

const THUMB_VB: Record<string, string> = {
  bob: '-3 -10 50 48',
  pigtails: '-3 -10 50 48',
  ponytail: '-3 -10 50 48',
  'bow-hair': '-3 -10 50 48',
  headphones: '-2 -6 48 44',
  sparkle: '14 -2 32 28',
  'long-beard': '2 16 40 32',
  sideburns: '-2 10 48 30',
  earrings: '-2 10 48 30',
  beard: '4 16 36 27',
  goatee: '4 16 36 27'
}
const SLOT_VB: Record<BotlingSlot, string> = {
  topper: '2 -13 40 32',
  glasses: '5 8 34 24',
  neck: '2 22 40 30',
  flair: '4 14 36 26'
}

export function renderAccessoryThumbSvg(
  slot: BotlingSlot,
  itemId: string,
  cfg: Partial<BotlingConfig> = {},
  size = 32,
  idPrefix?: string
): string {
  const safeCfg = sanitizeBotlingConfig(cfg)
  const base = sanitizeBotlingConfig({
    ...DEFAULT_BOTLING_CONFIG,
    variant: 'orb',
    finish: 'clay',
    color: safeCfg.color,
    eyeSize: 1,
    eyeShape: 'pill',
    feeling: 'none',
    topperColor: safeCfg.topperColor,
    topperWisdom: safeCfg.topperWisdom,
    flairWisdom: safeCfg.flairWisdom,
    glassesColor: safeCfg.glassesColor,
    glassesTint: safeCfg.glassesTint,
    neckColor: safeCfg.neckColor,
    flairColor: slot === 'flair' && isFacialHair(itemId) && isHairTopper(safeCfg.topper) && safeCfg.flairColor === 'auto'
      ? safeCfg.topperColor : safeCfg.flairColor,
    [slot]: itemId
  })

  const packItem = resolvePackItem(slot, itemId)
  const viewBox = packItem?.thumbViewBox
    ? sanitizeViewBox(packItem.thumbViewBox, '0 0 44 44')
    : (THUMB_VB[itemId] ?? SLOT_VB[slot] ?? '0 0 44 44')

  return renderBotlingSvg(base, {
    size,
    viewBox,
    animated: false,
    mutedBody: true,
    hideEyes: true,
    idPrefix: idPrefix ?? `th-${slot}-${itemId}`
  })
}
