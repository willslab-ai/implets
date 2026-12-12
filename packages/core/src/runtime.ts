import { blinkOpenness, computeLookAtAim, idleAmbientAim, idleMicroEmotion, stepPointerGaze, type GazeAim } from './gaze.js'
import { clamp, smoothstep } from './geometry.js'
import { computePoseFrame, moodGaze, moodTarget, zzzFrame } from './moods.js'
import { IMPLET_EYE_SHAPE_ASPECT, IMPLET_MOODS, IMPLET_VARIANTS, type ImpletEyeShape, type ImpletMood, type ImpletVariant } from './types.js'

/** Where a shy Implet looks while its eyes are shut. */
const SHY_AIM: GazeAim = { x: -0.78, y: -0.32 }
const f2 = (n: number) => n.toFixed(2)
const num = (raw: string | undefined, fallback: number) => (Number.isFinite(Number(raw)) ? Number(raw) : fallback)

export interface ImpletPoseState {
  ax: number
  ay: number
  blink: number
  shy?: boolean
  shyMix?: number
  startled?: boolean
  asleep?: boolean
  /** Internal smooth-morph buffer preserved across SVG re-mounts. */
  _m?: number[]
}

export interface MountImpletOptions {
  /** Override gaze target (element or viewport point). */
  getLookTarget?: () => { x: number; y: number } | null
  /** Close eyes & look away (e.g., shy password-field buddy). */
  getShy?: () => boolean
  /** Sleep automatically when document is hidden, then startle awake on return. */
  sleepOnTabBlur?: boolean
  /** Optional wave propagation delay in ms (for Crowd Reacting in Waves). */
  waveDelayMs?: number
  /** Disable pointer tracking. */
  interactive?: boolean
  /** Optional mutable pose object preserved across SVG re-mounts (prevents gaze/blink/morph reset). */
  poseState?: ImpletPoseState
}

interface CachedSvgHandles {
  elements: Map<string, Element>
  dots: NodeListOf<Element>
  zzz: NodeListOf<Element>
  width: number
}

const svgHandles = new WeakMap<SVGSVGElement, CachedSvgHandles>()
const attributes = new WeakMap<Element, Record<string, string>>()

function handlesFor(svg: SVGSVGElement): CachedSvgHandles {
  let handles = svgHandles.get(svg)
  if (!handles) {
    const elements = new Map<string, Element>()
    for (const child of svg.querySelectorAll('*')) {
      for (const name of child.getAttributeNames()) {
        const selector = `[${name}]`
        if (name.startsWith('data-') && !elements.has(selector)) elements.set(selector, child)
      }
    }
    handles = { elements, dots: svg.querySelectorAll('[data-dot]'), zzz: svg.querySelectorAll('[data-z]'), width: 0 }
    svgHandles.set(svg, handles)
  }
  return handles
}

function writeAttribute(element: Element, name: string, value: string) {
  let last = attributes.get(element)
  if (!last) {
    last = {}
    attributes.set(element, last)
  }
  if (last[name] === value) return
  element.setAttribute(name, value)
  last[name] = value
}

export function applyImpletPose(svg: SVGSVGElement, st: ImpletPoseState, t: number, dtMs?: number): void {
  const handles = handlesFor(svg)
  const scale = handles.width > 64 ? 20 : 10
  const coord = (value: number) => String(Math.round(value * scale) / scale)
  const data = svg.dataset
  const v = ((IMPLET_VARIANTS as readonly string[]).includes(data.v ?? '') ? data.v : 'pebble') as ImpletVariant
  const es = num(data.es, 0) > 0 ? Number(data.es) : 1.48
  const esh = (data.esh && data.esh in IMPLET_EYE_SHAPE_ASPECT ? data.esh : 'pill') as ImpletEyeShape
  const mood = ((IMPLET_MOODS as readonly string[]).includes(data.mood ?? '') ? data.mood : 'idle') as ImpletMood
  const phase = num(data.phase, 0.4)

  const forced = st.asleep ? 'asleep' : st.startled ? 'alert' : null
  const micro = !forced && mood === 'idle' ? idleMicroEmotion(t, phase) : null
  const activeMood: string = forced ?? micro?.kind ?? mood
  const moodStr = forced ? 1 : mood === 'none' ? 0 : (micro?.strength ?? 1)

  const mixed = typeof st.shyMix === 'number'
  const shyMix = mixed ? clamp(st.shyMix!, 0, 1) : st.shy ? 1 : 0
  const rawX = mixed || !st.shy ? st.ax : SHY_AIM.x
  const rawY = mixed || !st.shy ? st.ay : SHY_AIM.y

  // Quantize projected gaze before generating the long silhouette and eyelid paths.
  const aimScale = scale * 5
  const ax = Math.round(rawX * aimScale) / aimScale
  const ay = Math.round(rawY * aimScale) / aimScale
  const expressive = shyMix <= 0.35
  const tgt = moodTarget(expressive ? activeMood : 'none', expressive ? moodStr : 0)[2]
  if (activeMood === 'sleepy' && expressive) {
    const n = Math.max(0, Math.sin(t * 1.15 + phase)) * moodStr
    tgt[1] += n * 0.4
    tgt[6] += n * 0.08
    tgt[12] += n * 0.08
  }
  const buf = typeof dtMs === 'number' ? (st._m ??= tgt) : tgt
  if (buf !== tgt) {
    const k = 1 - Math.exp(-dtMs! / 105)
    for (let i = 0; i < 18; i++) buf[i] += (tgt[i] - buf[i]) * k
  }

  const [mRoll, mDropY, mArcL, , mSlp, mBlush] = buf
  const noBlink = mArcL > 0.5 || mSlp > 0.5 || activeMood === 'alert'
  const blink = st.asleep || activeMood === 'asleep' ? 0.12 : (noBlink ? 1 : st.blink) * (1 - shyMix) + 0.1 * shyMix

  const alertJitter = activeMood === 'alert' ? Math.sin(t * 13.5) * 0.45 : 0
  const bob = Math.sin(t * (activeMood === 'asleep' ? 1.1 : activeMood === 'happy' ? 3.2 : 1.9) + phase) * (activeMood === 'happy' ? 0.7 : 0.48) + mDropY
  const roll = clamp(ax * -3 + mRoll - 6 * shyMix, -11, 11)
  const [m, , bodyD, hideEyes, useStars, eyes] = computePoseFrame(v, es, esh, ax, ay, roll, buf, blink, expressive, !!data.framed)

  const set = (sel: string, attrs: Record<string, string>) => {
    const el = handles.elements.get(sel)
    if (el) for (const name in attrs) writeAttribute(el, name, attrs[name])
  }
  for (const sel of ['[data-b]', '[data-clip]', '[data-rm]']) set(sel, { d: bodyD })
  set('[data-h]', { transform: `translate(${coord(ax * 1.15 + alertJitter)} ${coord(ay * 0.85 + bob)})` })
  set('[data-face]', { transform: `translate(${coord(ax * 1.4)} ${coord(ay)})` })
  set('[data-blush]', { opacity: f2(mBlush * 0.58) })
  const spx = coord(num(data.spx, 17.1) - ax * 1.9)
  const spy = coord(num(data.spy, 13.8) - ay * 1.4)
  set('[data-sp]', { cx: spx, cy: spy, transform: `rotate(-16 ${spx} ${spy})` })
  set('[data-sh]', { rx: coord(13 - bob * 0.45) })
  set('[data-eye]', { opacity: hideEyes ? '0' : '1' })
  set('[data-star]', { opacity: useStars ? '1' : '0' })

  for (const [s, , x0, y0, ew, eh, rx, d, hx, gY, gR, hx2, hy2, rectOp, go, go2, arcD, arcOp, starD, starOp] of eyes) {
    const box = { x: coord(x0), y: coord(y0), width: coord(ew), height: coord(eh), rx: coord(rx), opacity: f2(rectOp) }
    set(`[data-r${s}]`, box)
    set(`[data-e${s}]`, box)
    set(`[data-cl${s}]`, { d })
    set(`[data-h${s}]`, { cx: coord(hx), cy: coord(gY), r: coord(gR), opacity: f2(go) })
    set(`[data-h${s}2]`, { cx: coord(hx2), cy: coord(hy2), opacity: f2(go2) })
    set(`[data-arc${s}]`, { d: arcD, opacity: f2(arcOp) })
    if (useStars) set(`[data-star${s}]`, { d: starD, opacity: String(starOp) })
  }

  const busy = mood === 'think' || mood === 'work'
  const spd = mood === 'work' ? 5.6 : 3.6
  handles.dots.forEach((dot, i) => {
    writeAttribute(dot, 'opacity', busy ? f2(0.26 + 0.74 * (0.5 + 0.5 * Math.sin(t * spd - i * 1.1))) : '0')
  })

  set('[data-zzz]', { opacity: f2(mSlp) })
  if (mSlp > 0.04) {
    handles.zzz.forEach((zEl, i) => {
      const [xf, op] = zzzFrame(t * 0.37 + i / 3, m)
      writeAttribute(zEl, 'transform', xf)
      writeAttribute(zEl, 'opacity', f2(op))
    })
  }
}

interface MountedEntry {
  svg: SVGSVGElement
  state: ImpletPoseState
  opts: MountImpletOptions
  cx: number
  cy: number
  radius: number
  dirty: boolean
  intersecting: boolean
}

const entries = new Set<MountedEntry>()
const bySvg = new WeakMap<Element, MountedEntry>()
const visible = new Set<Element>()
const pointerTrail: Array<{ t: number; x: number; y: number }> = []
let pointerActive = false
let pointerLastMove = 0
let rafId = 0
let lastTickMs = 0
let motion: MediaQueryList | undefined
let observer: IntersectionObserver | undefined
let resizeObserver: ResizeObserver | undefined
let visibilityTimer: number | undefined
let listenersBound = false
let docHidden = false
let wakeUntilMs = 0
let windowFocused = true
let lastPaintMs = 0

/** Shared animation-loop budget. One loop drives every mounted Implet. */
export interface ImpletRuntimeOptions {
  /** Frames per second while the pointer is moving (gaze tracking). Default 30 (film-smooth at avatar scale). */
  activeFps?: number
  /** Frames per second for ambient motion: breathing, blinking, idle gaze. Default 15. */
  ambientFps?: number
  /** Stop animating while the window does not have focus (desktop apps). Default false. */
  pauseWhenUnfocused?: boolean
}

const runtimeOptions: Required<ImpletRuntimeOptions> = { activeFps: 30, ambientFps: 15, pauseWhenUnfocused: false }

/** Pointer gaze stays smooth for this long after the last pointer move. */
const ACTIVE_WINDOW_MS = 4000

/** Tune the shared animation loop for the host (e.g. a desktop app showing many avatars). */
export function configureImpletRuntime(options: ImpletRuntimeOptions): void {
  const fps = (value: number | undefined, fallback: number) =>
    typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.min(120, value) : fallback
  runtimeOptions.activeFps = fps(options.activeFps, runtimeOptions.activeFps)
  runtimeOptions.ambientFps = fps(options.ambientFps, runtimeOptions.ambientFps)
  if (typeof options.pauseWhenUnfocused === 'boolean') runtimeOptions.pauseWhenUnfocused = options.pauseWhenUnfocused
  syncClock()
}

const PTR_EVENTS = ['pointermove', 'pointerdown'] as const

function cacheRect(entry: MountedEntry, rect: DOMRectReadOnly) {
  entry.cx = rect.left + rect.width / 2
  entry.cy = rect.top + rect.height / 2
  entry.radius = rect.width / 2
  handlesFor(entry.svg).width = rect.width
  entry.dirty = false
}

function invalidatePositions() {
  for (const entry of entries) entry.dirty = true
}

function refreshVisibility(entry: MountedEntry) {
  if (entry.intersecting && entry.svg.isConnected &&
      entry.svg.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false) visible.add(entry.svg)
  else visible.delete(entry.svg)
}

function checkVisibility() {
  for (const entry of entries) {
    if (!entry.svg.isConnected) forget(entry)
    else refreshVisibility(entry)
  }
  syncClock()
}

function onFocusChange() {
  windowFocused = typeof document === 'undefined' || document.hasFocus()
  syncClock()
}

function unbindGlobalListeners() {
  if (!listenersBound || typeof window === 'undefined') return
  for (const ev of PTR_EVENTS) window.removeEventListener(ev, onPointerMove)
  window.removeEventListener('focus', onFocusChange)
  window.removeEventListener('blur', onFocusChange)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  motion?.removeEventListener('change', syncClock)
  window.removeEventListener('resize', invalidatePositions)
  window.removeEventListener('scroll', invalidatePositions, true)
  window.clearInterval(visibilityTimer)
  resizeObserver?.disconnect()
  resizeObserver = undefined
  observer?.disconnect()
  observer = motion = undefined
  visible.clear()
  listenersBound = pointerActive = false
  pointerTrail.length = 0
}

function onPointerMove(e: PointerEvent) {
  const now = performance.now()
  pointerActive = true
  pointerLastMove = now
  pointerTrail.push({ t: now, x: e.clientX, y: e.clientY })
  while (pointerTrail.length > 48 && now - pointerTrail[0].t > 1200) pointerTrail.shift()
}

function onVisibilityChange() {
  const wasHidden = docHidden
  docHidden = document.hidden
  if (wasHidden && !docHidden) wakeUntilMs = performance.now() + 550
  for (const { svg, opts, state } of entries) {
    if (!opts.sleepOnTabBlur) continue
    state.asleep = docHidden
    state.startled = !docHidden
    applyImpletPose(svg, state, performance.now() / 1000)
  }
  syncClock()
}

function samplePointerAt(targetTime: number): { x: number; y: number } | null {
  for (let i = pointerTrail.length - 1; i >= 0; i--) if (pointerTrail[i].t <= targetTime) return pointerTrail[i]
  return pointerTrail[0] ?? null
}

function forget(entry: MountedEntry) {
  bySvg.delete(entry.svg)
  svgHandles.delete(entry.svg)
  resizeObserver?.unobserve(entry.svg)
  observer?.unobserve(entry.svg)
  visible.delete(entry.svg)
  entries.delete(entry)
}

function stepAll(now: number) {
  rafId = 0
  // Frame budget: ambient motion needs far fewer frames than pointer gaze. A skipped frame
  // only re-arms the clock, so many mounted avatars cost nothing between painted frames.
  const pointerRecent = pointerActive && now - pointerLastMove < ACTIVE_WINDOW_MS
  const frameMs = 1000 / (pointerRecent ? runtimeOptions.activeFps : runtimeOptions.ambientFps)
  if (lastPaintMs && now - lastPaintMs < frameMs - 1) {
    syncClock()
    return
  }
  lastPaintMs = now
  const dtMs = lastTickMs ? Math.min(100, Math.max(1, now - lastTickMs)) : 16
  lastTickMs = now
  const t = now / 1000
  const blend = pointerActive ? 1 - smoothstep((now - pointerLastMove - 2400) / 1600) : 0

  for (const entry of entries) {
    if (entry.dirty && entry.svg.isConnected && visible.has(entry.svg)) cacheRect(entry, entry.svg.getBoundingClientRect())
  }
  for (const entry of entries) {
    const { svg, state, opts } = entry
    if (!svg.isConnected) {
      forget(entry)
      continue
    }
    if (!visible.has(svg)) continue
    const mood = (svg.dataset.mood as ImpletMood) || 'idle'
    const phase = Number(svg.dataset.phase) || 0.4
    const ambient = idleAmbientAim(t, phase)
    const explicitTarget = opts.getLookTarget?.() ?? null
    const shyNow = opts.getShy?.() ?? false
    const fixedAim = moodGaze(mood, t, phase)
    const tracksPointer = !shyNow && !explicitTarget && !fixedAim && opts.interactive !== false && blend > 0.01
    const center = entry

    let aim = ambient
    if (shyNow) aim = SHY_AIM
    else if (explicitTarget && center && center.radius > 0) aim = computeLookAtAim(center, explicitTarget)
    else if (fixedAim) aim = fixedAim
    else if (tracksPointer && center && center.radius > 0) {
      const sample = samplePointerAt(now - (opts.waveDelayMs ?? 0))
      if (sample) {
        const stepped = stepPointerGaze({
          dx: sample.x - center.cx, dy: sample.y - center.cy, radius: center.radius, prevX: state.ax, prevY: state.ay, dtMs, gain: blend
        })
        aim = { x: ambient.x * (1 - blend) + stepped.tx, y: ambient.y * (1 - blend) + stepped.ty }
      }
    }

    const k = 1 - Math.exp(-dtMs / 85)
    state.ax += (aim.x - state.ax) * k
    state.ay += (aim.y - state.ay) * k
    state.blink = blinkOpenness(t, phase)
    state.shy = shyNow
    const curShy = typeof state.shyMix === 'number' ? state.shyMix : shyNow ? 1 : 0
    state.shyMix = curShy + ((shyNow ? 1 : 0) - curShy) * (1 - Math.exp(-dtMs / 75))
    state.asleep = Boolean(opts.sleepOnTabBlur && docHidden)
    state.startled = Boolean(opts.sleepOnTabBlur && !docHidden && now < wakeUntilMs)
  }
  // Host look-target callbacks may also measure layout. Finish all of them before painting.
  for (const { svg, state } of entries) {
    if (visible.has(svg)) applyImpletPose(svg, state, t, dtMs)
  }

  syncClock()
}

function syncClock() {
  if (typeof window === 'undefined') return
  const focusAllowed = !runtimeOptions.pauseWhenUnfocused || windowFocused
  const awake = entries.size > 0 && !docHidden && focusAllowed && !motion?.matches && visible.size > 0
  if (awake) {
    rafId ||= requestAnimationFrame(stepAll)
    return
  }
  if (rafId) cancelAnimationFrame(rafId)
  rafId = lastTickMs = lastPaintMs = 0
  if (!entries.size) unbindGlobalListeners()
}

export function mountImpletSvg(svg: SVGSVGElement, opts: MountImpletOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {}
  if (!listenersBound) {
    docHidden = typeof document !== 'undefined' ? document.hidden : false
    windowFocused = typeof document === 'undefined' || document.hasFocus()
    window.addEventListener('focus', onFocusChange)
    window.addEventListener('blur', onFocusChange)
    for (const ev of PTR_EVENTS) window.addEventListener(ev, onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    motion?.addEventListener('change', syncClock)
    window.addEventListener('scroll', invalidatePositions, { passive: true, capture: true })
    window.addEventListener('resize', invalidatePositions, { passive: true })
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(records => {
        for (const record of records) {
          const entry = bySvg.get(record.target)
          if (entry) entry.dirty = true
        }
      })
    }
    if (typeof svg.checkVisibility === 'function') visibilityTimer = window.setInterval(checkVisibility, 1000)
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(records => {
        for (const { target, isIntersecting, boundingClientRect } of records) {
          const entry = bySvg.get(target)
          if (!entry) continue
          entry.intersecting = isIntersecting
          if (boundingClientRect) cacheRect(entry, boundingClientRect)
          refreshVisibility(entry)
        }
        syncClock()
      })
    }
    listenersBound = true
  }
  const state: ImpletPoseState = opts.poseState ?? { ax: 0, ay: 0, blink: 1 }
  state.shy = opts.getShy?.() ?? false
  if (typeof state.shyMix !== 'number') state.shyMix = state.shy ? 1 : 0
  if (state.shy && state.ax === 0 && state.ay === 0) {
    state.ax = SHY_AIM.x
    state.ay = SHY_AIM.y
  }
  const entry: MountedEntry = { svg, state, opts, cx: 0, cy: 0, radius: 0, dirty: true, intersecting: !observer }
  bySvg.set(svg, entry)
  entries.add(entry)
  if (!observer) refreshVisibility(entry)
  resizeObserver?.observe(svg)
  applyImpletPose(svg, state, performance.now() / 1000, state._m ? 1 : undefined)
  observer?.observe(svg)
  syncClock()
  return () => {
    forget(entry)
    syncClock()
  }
}
