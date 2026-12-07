import { blinkOpenness, computeLookAtAim, idleAmbientAim, idleMicroEmotion, stepPointerGaze, type GazeAim } from './gaze.js'
import {
  botlingEyeScale, clamp, happyArcPath, pointsToSvgPath, projectBotlingEye, projectBotlingRing, sampleBotlingRing,
  smoothstep, starEyePath, variantMetrics, type ProjectedEye
} from './geometry.js'
import { BOTLING_EYE_SHAPE_ASPECT, BOTLING_MOODS, BOTLING_VARIANTS, type BotlingEyeShape, type BotlingMood, type BotlingVariant } from './types.js'

const VARIANT_SET = new Set<string>(BOTLING_VARIANTS)
const MOOD_SET = new Set<string>(BOTLING_MOODS)
/** Where a shy Botling looks while its eyes are shut. */
const SHY_AIM: GazeAim = { x: -0.78, y: -0.32 }
const f2 = (n: number) => n.toFixed(2)
const num = (raw: string | undefined, fallback: number) => (Number.isFinite(Number(raw)) ? Number(raw) : fallback)

export interface BotlingPoseState {
  ax: number
  ay: number
  blink: number
  shy?: boolean
  shyMix?: number
  startled?: boolean
  asleep?: boolean
}

export interface MountBotlingOptions {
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
  /** Optional mutable pose object preserved across SVG re-mounts (prevents gaze/blink reset). */
  poseState?: BotlingPoseState
}

export function applyBotlingPose(svg: SVGSVGElement, st: BotlingPoseState, t: number): void {
  const data = svg.dataset
  const v = (VARIANT_SET.has(data.v ?? '') ? data.v : 'pebble') as BotlingVariant
  const es = num(data.es, 0) > 0 ? Number(data.es) : 1.48
  const esh = (data.esh && data.esh in BOTLING_EYE_SHAPE_ASPECT ? data.esh : 'pill') as BotlingEyeShape
  const mood = (MOOD_SET.has(data.mood ?? '') ? data.mood : 'idle') as BotlingMood
  const phase = num(data.phase, 0.4)
  const m = variantMetrics(v)
  const esc = botlingEyeScale(es)
  const ea = BOTLING_EYE_SHAPE_ASPECT[esh]

  // Sleep and the wake-up startle override the mood; an idle Botling drifts through micro-expressions.
  const forced = st.asleep ? 'sleepy' : st.startled ? 'alert' : null
  const micro = !forced && mood === 'idle' ? idleMicroEmotion(t, phase) : null
  const activeMood: string = forced ?? micro?.kind ?? mood
  const moodStr = forced ? 1 : mood === 'none' ? 0 : (micro?.strength ?? 1)

  const mixed = typeof st.shyMix === 'number'
  const shyMix = mixed ? clamp(st.shyMix!, 0, 1) : st.shy ? 1 : 0
  const ax = mixed || !st.shy ? st.ax : SHY_AIM.x
  const ay = mixed || !st.shy ? st.ay : SHY_AIM.y
  const blink = st.asleep ? 0.12 : st.blink * (1 - shyMix) + 0.1 * shyMix

  const alertJitter = activeMood === 'alert' ? Math.sin(t * 13.5) * 0.45 : 0
  const curiousRoll = activeMood === 'curious' ? 7.2 * moodStr : 0
  const sleepyDrop = activeMood === 'sleepy' ? 0.8 * moodStr : 0
  const bob = Math.sin(t * 1.9 + phase) * 0.48 + sleepyDrop
  const turn = clamp(ax * 14, -14, 14)
  const tilt = clamp(ay * 11, -11, 11)
  const roll = clamp(ax * -3.2 + curiousRoll - 6 * shyMix, -9.5, 9.5)

  /** Set attributes, in order, on the first match for `sel` (hand-authored SVGs may omit any layer). */
  const set = (sel: string, attrs: Record<string, string>) => {
    const el = svg.querySelector(sel)
    if (el) for (const name in attrs) el.setAttribute(name, attrs[name])
  }
  const d = pointsToSvgPath(projectBotlingRing(sampleBotlingRing(v), turn, tilt, roll))
  for (const sel of ['[data-b]', '[data-clip]', '[data-rm]']) set(sel, { d })
  set('[data-h]', { transform: `translate(${f2(ax * 1.2 + alertJitter)} ${f2(ay * 0.9 + bob)})` })
  set('[data-face]', { transform: `translate(${f2(ax * 1.45)} ${f2(ay * 1.05)})` })
  const spx = f2(num(data.spx, 17.1) - ax * 1.9)
  const spy = f2(num(data.spy, 13.8) - ay * 1.4)
  set('[data-sp]', { cx: spx, cy: spy, transform: `rotate(-16 ${spx} ${spy})` })
  set('[data-sh]', { rx: f2(13 - bob * 0.45) })

  const expressive = shyMix <= 0.35 && !st.asleep
  const useHappyArcs = expressive && (esh === 'happy' || (activeMood === 'happy' && moodStr > 0.42))
  const winkRight = expressive && activeMood === 'wink' && moodStr > 0.38
  const useStars = expressive && esh === 'star' && !useHappyArcs
  const sleepySq = activeMood === 'sleepy' ? 1 - 0.44 * moodStr : 1
  const alertScale = activeMood === 'alert' ? 1.15 : 1
  const curiousScale = activeMood === 'curious' ? 1 + 0.12 * moodStr : 1
  const baseW = m.eyeW * esc.w * ea.w * alertScale
  const baseH = m.eyeH * esc.h * ea.h * alertScale
  const hideEyes = useHappyArcs || useStars
  set('[data-eye]', { opacity: hideEyes ? '0' : '1' })
  set('[data-star]', { opacity: useStars ? '1' : '0' })

  function updateEye(side: 'l' | 'r', pos: ProjectedEye, scale: number) {
    const w = baseW * pos.sx * scale
    const h = Math.max(0.75, baseH * pos.sy * blink * sleepySq * scale)
    const wink = side === 'r' && winkRight
    const opacity = hideEyes || wink ? '0' : '1'
    const box = (dy: number) => ({
      x: f2(pos.cx - w / 2), y: f2(pos.cy + dy - h / 2), width: f2(w), height: f2(h), rx: f2(Math.min(w, h) * ea.rxRatio), opacity
    })
    set(`[data-r${side}]`, box(0.35))
    set(`[data-e${side}]`, box(0))
    const shine = opacity === '1' && blink > 0.45
    set(`[data-h${side}]`, { cx: f2(pos.cx - w * 0.2), cy: f2(pos.cy - h * 0.24), opacity: shine ? '1' : '0' })
    set(`[data-h${side}2]`, { cx: f2(pos.cx + w * 0.22), cy: f2(pos.cy + h * 0.2), opacity: esh === 'anime' && shine ? '0.82' : '0' })
    set(`[data-arc${side}]`, { d: happyArcPath(pos.cx, pos.cy, w, baseH * pos.sy), opacity: useHappyArcs || wink ? '1' : '0' })
    if (useStars) set(`[data-star${side}]`, { d: starEyePath(pos.cx, pos.cy, w * 0.66, Math.max(1.2, h * 0.62)) })
  }
  updateEye('l', projectBotlingEye(-1, v, ax, ay, es), 1)
  updateEye('r', projectBotlingEye(1, v, ax, ay, es), curiousScale)

  const busy = mood === 'think' || mood === 'work'
  const spd = mood === 'work' ? 5.6 : 3.6
  svg.querySelectorAll('[data-dot]').forEach((dot, i) => {
    dot.setAttribute('opacity', busy ? f2(0.26 + 0.74 * (0.5 + 0.5 * Math.sin(t * spd - i * 1.1))) : '0')
  })
}

interface MountedEntry {
  svg: SVGSVGElement
  state: BotlingPoseState
  opts: MountBotlingOptions
}

// One shared clock, pointer trail and visibility tracker drive every mounted Botling.
const entries = new Set<MountedEntry>()
const visible = new Set<Element>()
const pointerTrail: Array<{ t: number; x: number; y: number }> = []
let pointerActive = false
let pointerLastMove = 0
let rafId = 0
let lastTickMs = 0
let motion: MediaQueryList | undefined
let observer: IntersectionObserver | undefined
let listenersBound = false
let docHidden = false
let wakeUntilMs = 0

function unbindGlobalListeners() {
  if (!listenersBound || typeof window === 'undefined') return
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerMove)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  motion?.removeEventListener('change', syncClock)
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
  // Let the returning tab show a brief alert expression.
  if (wasHidden && !docHidden) wakeUntilMs = performance.now() + 550
  for (const { svg, opts, state } of entries) {
    if (!opts.sleepOnTabBlur) continue
    state.asleep = docHidden
    state.startled = !docHidden
    applyBotlingPose(svg, state, performance.now() / 1000)
  }
  syncClock()
}

/** The most recent pointer sample at or before `targetTime` (delayed lookups create crowd waves). */
function samplePointerAt(targetTime: number): { x: number; y: number } | null {
  for (let i = pointerTrail.length - 1; i >= 0; i--) if (pointerTrail[i].t <= targetTime) return pointerTrail[i]
  return pointerTrail[0] ?? null
}

function forget(entry: MountedEntry) {
  observer?.unobserve(entry.svg)
  visible.delete(entry.svg)
  entries.delete(entry)
}

function stepAll(now: number) {
  rafId = 0
  const dtMs = lastTickMs ? Math.min(60, Math.max(1, now - lastTickMs)) : 16
  lastTickMs = now
  const t = now / 1000
  // Pointer tracking fades back to ambient wandering once the pointer has been still for a while.
  const blend = pointerActive ? 1 - smoothstep((now - pointerLastMove - 2400) / 1600) : 0

  for (const entry of entries) {
    const { svg, state, opts } = entry
    if (!svg.isConnected) {
      forget(entry)
      continue
    }
    if (observer && !visible.has(svg)) continue
    const mood = (svg.dataset.mood as BotlingMood) || 'idle'
    const phase = Number(svg.dataset.phase) || 0.4
    const rect = svg.getBoundingClientRect()
    const center = { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, radius: rect.width / 2 }
    const ambient = idleAmbientAim(t, phase)
    const explicitTarget = opts.getLookTarget?.() ?? null
    const shyNow = opts.getShy?.() ?? false

    let aim = ambient
    if (shyNow) aim = SHY_AIM
    else if (explicitTarget && rect.width > 0) aim = computeLookAtAim(center, explicitTarget)
    else if (mood === 'think') aim = { x: Math.sin(t * 1.25 + phase) * 0.34, y: -0.32 + Math.sin(t * 0.8) * 0.08 }
    else if (mood === 'work') aim = { x: Math.sin(t * 2.4 + phase) * 0.36, y: 0.14 + Math.sin(t * 1.6) * 0.08 }
    else if (mood === 'sleepy') aim = { x: Math.sin(t * 0.35 + phase) * 0.12, y: 0.22 }
    else if (opts.interactive !== false && blend > 0.01 && rect.width > 0) {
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
    applyBotlingPose(svg, state, t)
  }

  syncClock()
}

/** Run the frame loop only while something is mounted, on screen, in a visible tab, with motion allowed. */
function syncClock() {
  const awake = entries.size > 0 && !docHidden && !motion?.matches && (!observer || visible.size > 0)
  if (awake) {
    rafId ||= requestAnimationFrame(stepAll)
    return
  }
  if (rafId) cancelAnimationFrame(rafId)
  rafId = lastTickMs = 0
  if (!entries.size) unbindGlobalListeners()
}

export function mountBotlingSvg(svg: SVGSVGElement, opts: MountBotlingOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {}
  if (!listenersBound) {
    docHidden = typeof document !== 'undefined' ? document.hidden : false
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    motion?.addEventListener('change', syncClock)
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(records => {
        for (const { target, isIntersecting } of records) {
          if (isIntersecting && target.isConnected) visible.add(target)
          else visible.delete(target)
        }
        syncClock()
      })
    }
    listenersBound = true
  }
  const state: BotlingPoseState = opts.poseState ?? { ax: 0, ay: 0, blink: 1 }
  state.shy = opts.getShy?.() ?? false
  if (typeof state.shyMix !== 'number') state.shyMix = state.shy ? 1 : 0
  if (state.shy && state.ax === 0 && state.ay === 0) {
    state.ax = SHY_AIM.x
    state.ay = SHY_AIM.y
  }
  const entry: MountedEntry = { svg, state, opts }
  entries.add(entry)
  applyBotlingPose(svg, state, performance.now() / 1000)
  observer?.observe(svg)
  syncClock()
  return () => {
    forget(entry)
    syncClock()
  }
}
