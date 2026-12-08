import { blinkOpenness, computeLookAtAim, idleAmbientAim, idleMicroEmotion, stepPointerGaze, type GazeAim } from './gaze.js'
import { clamp, smoothstep } from './geometry.js'
import { computePoseFrame, moodGaze, moodTarget, zzzFrame } from './moods.js'
import { BOTLING_EYE_SHAPE_ASPECT, BOTLING_MOODS, BOTLING_VARIANTS, type BotlingEyeShape, type BotlingMood, type BotlingVariant } from './types.js'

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
  /** Internal smooth-morph buffer preserved across SVG re-mounts. */
  _m?: number[]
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
  /** Optional mutable pose object preserved across SVG re-mounts (prevents gaze/blink/morph reset). */
  poseState?: BotlingPoseState
}

export function applyBotlingPose(svg: SVGSVGElement, st: BotlingPoseState, t: number, dtMs?: number): void {
  const data = svg.dataset
  const v = ((BOTLING_VARIANTS as readonly string[]).includes(data.v ?? '') ? data.v : 'pebble') as BotlingVariant
  const es = num(data.es, 0) > 0 ? Number(data.es) : 1.48
  const esh = (data.esh && data.esh in BOTLING_EYE_SHAPE_ASPECT ? data.esh : 'pill') as BotlingEyeShape
  const mood = ((BOTLING_MOODS as readonly string[]).includes(data.mood ?? '') ? data.mood : 'idle') as BotlingMood
  const phase = num(data.phase, 0.4)

  const forced = st.asleep ? 'asleep' : st.startled ? 'alert' : null
  const micro = !forced && mood === 'idle' ? idleMicroEmotion(t, phase) : null
  const activeMood: string = forced ?? micro?.kind ?? mood
  const moodStr = forced ? 1 : mood === 'none' ? 0 : (micro?.strength ?? 1)

  const mixed = typeof st.shyMix === 'number'
  const shyMix = mixed ? clamp(st.shyMix!, 0, 1) : st.shy ? 1 : 0
  const ax = mixed || !st.shy ? st.ax : SHY_AIM.x
  const ay = mixed || !st.shy ? st.ay : SHY_AIM.y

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
  const [m, , bodyD, hideEyes, useStars, eyes] = computePoseFrame(v, es, esh, ax, ay, roll, buf, blink, expressive)

  const set = (sel: string, attrs: Record<string, string>) => {
    const el = svg.querySelector(sel)
    if (el) for (const name in attrs) el.setAttribute(name, attrs[name])
  }
  for (const sel of ['[data-b]', '[data-clip]', '[data-rm]']) set(sel, { d: bodyD })
  set('[data-h]', { transform: `translate(${f2(ax * 1.15 + alertJitter)} ${f2(ay * 0.85 + bob)})` })
  set('[data-face]', { transform: `translate(${f2(ax * 1.4)} ${f2(ay)})` })
  set('[data-blush]', { opacity: f2(mBlush * 0.58) })
  const spx = f2(num(data.spx, 17.1) - ax * 1.9)
  const spy = f2(num(data.spy, 13.8) - ay * 1.4)
  set('[data-sp]', { cx: spx, cy: spy, transform: `rotate(-16 ${spx} ${spy})` })
  set('[data-sh]', { rx: f2(13 - bob * 0.45) })
  set('[data-eye]', { opacity: hideEyes ? '0' : '1' })
  set('[data-star]', { opacity: useStars ? '1' : '0' })

  for (const [s, , x0, y0, ew, eh, rx, d, hx, gY, gR, hx2, hy2, rectOp, go, go2, arcD, arcOp, starD, starOp] of eyes) {
    const box = { x: f2(x0), y: f2(y0), width: f2(ew), height: f2(eh), rx: f2(rx), opacity: f2(rectOp) }
    set(`[data-r${s}]`, box)
    set(`[data-e${s}]`, box)
    set(`[data-cl${s}]`, { d })
    set(`[data-h${s}]`, { cx: f2(hx), cy: f2(gY), r: f2(gR), opacity: f2(go) })
    set(`[data-h${s}2]`, { cx: f2(hx2), cy: f2(hy2), opacity: f2(go2) })
    set(`[data-arc${s}]`, { d: arcD, opacity: f2(arcOp) })
    if (useStars) set(`[data-star${s}]`, { d: starD, opacity: String(starOp) })
  }

  const busy = mood === 'think' || mood === 'work'
  const spd = mood === 'work' ? 5.6 : 3.6
  svg.querySelectorAll('[data-dot]').forEach((dot, i) => {
    dot.setAttribute('opacity', busy ? f2(0.26 + 0.74 * (0.5 + 0.5 * Math.sin(t * spd - i * 1.1))) : '0')
  })

  set('[data-zzz]', { opacity: f2(mSlp) })
  if (mSlp > 0.04) {
    svg.querySelectorAll('[data-z]').forEach((zEl, i) => {
      const [xf, op] = zzzFrame(t * 0.37 + i / 3, m)
      zEl.setAttribute('transform', xf)
      zEl.setAttribute('opacity', f2(op))
    })
  }
}

interface MountedEntry {
  svg: SVGSVGElement
  state: BotlingPoseState
  opts: MountBotlingOptions
}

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

const PTR_EVENTS = ['pointermove', 'pointerdown'] as const

function unbindGlobalListeners() {
  if (!listenersBound || typeof window === 'undefined') return
  for (const ev of PTR_EVENTS) window.removeEventListener(ev, onPointerMove)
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
  if (wasHidden && !docHidden) wakeUntilMs = performance.now() + 550
  for (const { svg, opts, state } of entries) {
    if (!opts.sleepOnTabBlur) continue
    state.asleep = docHidden
    state.startled = !docHidden
    applyBotlingPose(svg, state, performance.now() / 1000)
  }
  syncClock()
}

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
    const fixedAim = moodGaze(mood, t, phase)

    let aim = ambient
    if (shyNow) aim = SHY_AIM
    else if (explicitTarget && rect.width > 0) aim = computeLookAtAim(center, explicitTarget)
    else if (fixedAim) aim = fixedAim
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
    applyBotlingPose(svg, state, t, dtMs)
  }

  syncClock()
}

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
    for (const ev of PTR_EVENTS) window.addEventListener(ev, onPointerMove, { passive: true })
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
  applyBotlingPose(svg, state, performance.now() / 1000, state._m ? 1 : undefined)
  observer?.observe(svg)
  syncClock()
  return () => {
    forget(entry)
    syncClock()
  }
}
