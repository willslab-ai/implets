import { blinkOpenness, computeLookAtAim, idleAmbientAim, idleMicroEmotion, stepPointerGaze } from './gaze.js'
import {
  botlingEyeScale,
  clamp,
  happyArcPath,
  pointsToSvgPath,
  projectBotlingEye,
  projectBotlingRing,
  sampleBotlingRing,
  smoothstep,
  starEyePath,
  variantMetrics
} from './geometry.js'
import {
  BOTLING_EYE_SHAPE_ASPECT,
  BOTLING_MOODS,
  BOTLING_VARIANTS,
  type BotlingEyeShape,
  type BotlingMood,
  type BotlingVariant
} from './types.js'

const VARIANT_SET = new Set<string>(BOTLING_VARIANTS)
const MOOD_SET = new Set<string>(BOTLING_MOODS)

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
  const rawV = svg.dataset.v
  const v: BotlingVariant = rawV && VARIANT_SET.has(rawV) ? (rawV as BotlingVariant) : 'pebble'
  const rawEs = Number(svg.dataset.es)
  const es = Number.isFinite(rawEs) && rawEs > 0 ? rawEs : 1.48
  const rawEsh = svg.dataset.esh as BotlingEyeShape | undefined
  const esh: BotlingEyeShape = rawEsh && rawEsh in BOTLING_EYE_SHAPE_ASPECT ? rawEsh : 'pill'
  const rawMood = svg.dataset.mood
  const mood: BotlingMood = rawMood && MOOD_SET.has(rawMood) ? (rawMood as BotlingMood) : 'idle'
  const rawPhase = Number(svg.dataset.phase)
  const phase = Number.isFinite(rawPhase) ? rawPhase : 0.4
  const m = variantMetrics(v)
  const esc = botlingEyeScale(es)
  const ea = BOTLING_EYE_SHAPE_ASPECT[esh] ?? BOTLING_EYE_SHAPE_ASPECT.pill

  let activeMood: string = mood
  let moodStr = 1
  if (st.asleep) {
    activeMood = 'sleepy'
    moodStr = 1
  } else if (st.startled) {
    activeMood = 'alert'
  } else if (mood === 'none') {
    activeMood = 'none'
    moodStr = 0
  } else if (mood === 'idle') {
    const micro = idleMicroEmotion(t, phase)
    if (micro) {
      activeMood = micro.kind
      moodStr = micro.strength
    }
  }

  const shyMix = typeof st.shyMix === 'number' ? clamp(st.shyMix, 0, 1) : st.shy ? 1 : 0
  const ax = typeof st.shyMix === 'number' ? st.ax : st.shy ? -0.78 : st.ax
  const ay = typeof st.shyMix === 'number' ? st.ay : st.shy ? -0.32 : st.ay
  const blink = st.asleep ? 0.12 : st.blink * (1 - shyMix) + 0.1 * shyMix

  const alertJitter = activeMood === 'alert' ? Math.sin(t * 13.5) * 0.45 : 0
  const curiousRoll = activeMood === 'curious' ? 7.2 * moodStr : 0
  const sleepyDrop = activeMood === 'sleepy' ? 0.8 * moodStr : 0
  const bob = Math.sin(t * 1.9 + phase) * 0.48 + sleepyDrop
  const turn = clamp(ax * 14, -14, 14)
  const tilt = clamp(ay * 11, -11, 11)
  const roll = clamp(ax * -3.2 + curiousRoll - 6 * shyMix, -9.5, 9.5)

  const q = (sel: string) => svg.querySelector(sel)
  const path = pointsToSvgPath(projectBotlingRing(sampleBotlingRing(v), turn, tilt, roll))
  for (const sel of ['[data-b]', '[data-clip]', '[data-rm]']) q(sel)?.setAttribute('d', path)

  q('[data-h]')?.setAttribute('transform', `translate(${(ax * 1.2 + alertJitter).toFixed(2)} ${(ay * 0.9 + bob).toFixed(2)})`)
  q('[data-face]')?.setAttribute('transform', `translate(${(ax * 1.45).toFixed(2)} ${(ay * 1.05).toFixed(2)})`)
  const spEl = q('[data-sp]')
  if (spEl) {
    const baseSpx = Number(svg.dataset.spx)
    const baseSpy = Number(svg.dataset.spy)
    const spx = ((Number.isFinite(baseSpx) ? baseSpx : 17.1) - ax * 1.9).toFixed(2)
    const spy = ((Number.isFinite(baseSpy) ? baseSpy : 13.8) - ay * 1.4).toFixed(2)
    spEl.setAttribute('cx', spx)
    spEl.setAttribute('cy', spy)
    spEl.setAttribute('transform', `rotate(-16 ${spx} ${spy})`)
  }
  q('[data-sh]')?.setAttribute('rx', (13 - bob * 0.45).toFixed(2))

  const isShy = shyMix > 0.35
  const useHappyArcs = !isShy && !st.asleep && (esh === 'happy' || (activeMood === 'happy' && moodStr > 0.42))
  const winkRight = !isShy && !st.asleep && activeMood === 'wink' && moodStr > 0.38
  const useStars = !isShy && !st.asleep && esh === 'star' && !useHappyArcs
  const sleepySq = activeMood === 'sleepy' ? 1 - 0.44 * moodStr : 1
  const alertScale = activeMood === 'alert' ? 1.15 : 1
  const curiousScale = activeMood === 'curious' ? 1 + 0.12 * moodStr : 1

  const elPos = projectBotlingEye(-1, v, ax, ay, es)
  const erPos = projectBotlingEye(1, v, ax, ay, es)
  const baseW = m.eyeW * esc.w * ea.w * alertScale
  const baseH = m.eyeH * esc.h * ea.h * alertScale
  const lw = baseW * elPos.sx
  const rw = baseW * erPos.sx * curiousScale
  const lh = Math.max(0.75, baseH * elPos.sy * blink * sleepySq)
  const rh = Math.max(0.75, baseH * erPos.sy * blink * sleepySq * curiousScale)

  const setR = (sel: string, cx: number, cy: number, w: number, h: number, op: number) => {
    const r = q(sel)
    if (!r) return
    r.setAttribute('x', (cx - w / 2).toFixed(2))
    r.setAttribute('y', (cy - h / 2).toFixed(2))
    r.setAttribute('width', w.toFixed(2))
    r.setAttribute('height', h.toFixed(2))
    r.setAttribute('rx', (Math.min(w, h) * ea.rxRatio).toFixed(2))
    r.setAttribute('opacity', String(op))
  }

  const hideEyes = useHappyArcs || useStars
  q('[data-eye]')?.setAttribute('opacity', hideEyes ? '0' : '1')
  q('[data-star]')?.setAttribute('opacity', useStars ? '1' : '0')

  function updateEye(side: 'l' | 'r', pos: typeof elPos, w: number, h: number) {
    const wink = side === 'r' && winkRight
    const visible = hideEyes || wink ? 0 : 1
    setR(`[data-r${side}]`, pos.cx, pos.cy + 0.35, w, h, visible)
    setR(`[data-e${side}]`, pos.cx, pos.cy, w, h, visible)
    const shine = visible && blink > 0.45
    const highlight = q(`[data-h${side}]`)
    highlight?.setAttribute('cx', (pos.cx - w * 0.2).toFixed(2))
    highlight?.setAttribute('cy', (pos.cy - h * 0.24).toFixed(2))
    highlight?.setAttribute('opacity', shine ? '1' : '0')
    const second = q(`[data-h${side}2]`)
    second?.setAttribute('cx', (pos.cx + w * 0.22).toFixed(2))
    second?.setAttribute('cy', (pos.cy + h * 0.2).toFixed(2))
    second?.setAttribute('opacity', esh === 'anime' && shine ? '0.82' : '0')
    const arc = q(`[data-arc${side}]`)
    arc?.setAttribute('d', happyArcPath(pos.cx, pos.cy, w, baseH * pos.sy))
    arc?.setAttribute('opacity', useHappyArcs || wink ? '1' : '0')
    if (useStars) {
      q(`[data-star${side}]`)?.setAttribute('d', starEyePath(pos.cx, pos.cy, w * 0.66, Math.max(1.2, h * 0.62)))
    }
  }
  updateEye('l', elPos, lw, lh)
  updateEye('r', erPos, rw, rh)

  const busy = mood === 'think' || mood === 'work'
  const spd = mood === 'work' ? 5.6 : 3.6
  svg.querySelectorAll('[data-dot]').forEach((d, i) => {
    d.setAttribute('opacity', busy ? (0.26 + 0.74 * (0.5 + 0.5 * Math.sin(t * spd - i * 1.1))).toFixed(2) : '0')
  })
}

interface PointerSample {
  t: number
  x: number
  y: number
}

interface MountedEntry {
  svg: SVGSVGElement
  state: BotlingPoseState
  opts: MountBotlingOptions
}

const entries = new Set<MountedEntry>()
const pointerTrail: PointerSample[] = []
let pointerActive = false
let pointerLastMove = 0
let rafId = 0
let lastTickMs = 0
let motion: MediaQueryList | undefined
let observer: IntersectionObserver | undefined
const visible = new Set<Element>()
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
  observer = undefined
  motion = undefined
  visible.clear()
  listenersBound = false
  pointerActive = false
  pointerTrail.length = 0
}

function onPointerMove(e: PointerEvent) {
  const now = performance.now()
  pointerActive = true
  pointerLastMove = now
  pointerTrail.push({ t: now, x: e.clientX, y: e.clientY })
  while (pointerTrail.length > 48 && now - pointerTrail[0].t > 1200) {
    pointerTrail.shift()
  }
}

function onVisibilityChange() {
  const wasHidden = docHidden
  docHidden = document.hidden
  if (wasHidden && !docHidden) {
    // Let the returning tab show a brief alert expression.
    wakeUntilMs = performance.now() + 550
  }
  for (const { svg, opts, state } of entries) {
    if (opts.sleepOnTabBlur) {
      state.asleep = docHidden
      state.startled = !docHidden
      applyBotlingPose(svg, state, performance.now() / 1000)
    }
  }
  syncClock()
}

function samplePointerAt(targetTime: number): { x: number; y: number } | null {
  if (!pointerTrail.length) return null
  for (let i = pointerTrail.length - 1; i >= 0; i--) {
    if (pointerTrail[i].t <= targetTime) return pointerTrail[i]
  }
  return pointerTrail[0]
}

function stepAll(now: number) {
  rafId = 0
  const dtMs = lastTickMs ? Math.min(60, Math.max(1, now - lastTickMs)) : 16
  lastTickMs = now
  const t = now / 1000
  const blend = pointerActive ? 1 - smoothstep((now - pointerLastMove - 2400) / 1600) : 0

  for (const entry of entries) {
    const { svg, state, opts } = entry
    if (!svg.isConnected) {
      observer?.unobserve(svg)
      visible.delete(svg)
      entries.delete(entry)
      continue
    }
    if (observer && !visible.has(svg)) continue
    const mood = (svg.dataset.mood as BotlingMood) || 'idle'
    const phase = Number(svg.dataset.phase) || 0.4
    const rect = svg.getBoundingClientRect()
    const ambient = idleAmbientAim(t, phase)
    let tx = ambient.x
    let ty = ambient.y

    const explicitTarget = opts.getLookTarget?.() ?? null
    const shyNow = opts.getShy?.() ?? false
    if (shyNow) {
      tx = -0.78
      ty = -0.32
    } else if (explicitTarget && rect.width > 0) {
      const aim = computeLookAtAim(
        { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, radius: rect.width / 2 },
        explicitTarget
      )
      tx = aim.x
      ty = aim.y
    } else if (mood === 'think') {
      tx = Math.sin(t * 1.25 + phase) * 0.34
      ty = -0.32 + Math.sin(t * 0.8) * 0.08
    } else if (mood === 'work') {
      tx = Math.sin(t * 2.4 + phase) * 0.36
      ty = 0.14 + Math.sin(t * 1.6) * 0.08
    } else if (mood === 'sleepy') {
      tx = Math.sin(t * 0.35 + phase) * 0.12
      ty = 0.22
    } else if (opts.interactive !== false && blend > 0.01 && rect.width > 0) {
      const sample = samplePointerAt(now - (opts.waveDelayMs ?? 0))
      if (sample) {
        const stepped = stepPointerGaze({
          dx: sample.x - (rect.left + rect.width / 2),
          dy: sample.y - (rect.top + rect.height / 2),
          radius: rect.width / 2,
          prevX: state.ax,
          prevY: state.ay,
          dtMs,
          gain: blend
        })
        tx = ambient.x * (1 - blend) + stepped.tx
        ty = ambient.y * (1 - blend) + stepped.ty
      }
    }

    const k = 1 - Math.exp(-dtMs / 85)
    state.ax += (tx - state.ax) * k
    state.ay += (ty - state.ay) * k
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

function syncClock() {
  const awake = entries.size > 0 && !docHidden && !motion?.matches && (!observer || visible.size > 0)
  if (awake && !rafId) {
    rafId = requestAnimationFrame(stepAll)
  } else if (!awake) {
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
    lastTickMs = 0
    if (!entries.size) unbindGlobalListeners()
  }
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
        for (const record of records) {
          if (record.isIntersecting && record.target.isConnected) visible.add(record.target)
          else visible.delete(record.target)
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
    state.ax = -0.78
    state.ay = -0.32
  }
  const entry: MountedEntry = { svg, state, opts }
  entries.add(entry)
  applyBotlingPose(svg, state, performance.now() / 1000)
  observer?.observe(svg)
  syncClock()
  return () => {
    observer?.unobserve(svg)
    visible.delete(svg)
    entries.delete(entry)
    syncClock()
  }
}
