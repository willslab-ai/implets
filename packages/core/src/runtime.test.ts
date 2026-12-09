import { afterEach, expect, it, vi } from 'vitest'
import { parseImpletDna } from './dna.js'
import { configureImpletRuntime, mountImpletSvg } from './runtime.js'

afterEach(() => {
  configureImpletRuntime({ activeFps: 60, ambientFps: 30, pauseWhenUnfocused: false })
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Mount one visible Implet with motion enabled; returns the captured frame callback and helpers. */
function mountVisible() {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  let callback: FrameRequestCallback | undefined
  const frame = vi.fn((cb: FrameRequestCallback) => { callback = cb; return 7 })
  const cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', frame)
  vi.stubGlobal('cancelAnimationFrame', cancel)
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private cb: (records: unknown[]) => void) {}
    observe(target: Element) { this.cb([{ target, isIntersecting: true }]) }
    unobserve() {}
    disconnect() {}
  })
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  document.body.append(svg)
  const rect = vi.spyOn(svg, 'getBoundingClientRect')
  const dispose = mountImpletSvg(svg)
  const tick = (now: number) => {
    const cb = callback
    callback = undefined
    cb?.(now)
  }
  return { svg, rect, frame, cancel, tick, cleanup: () => { dispose(); svg.remove() } }
}

it('reads layout only when the gaze tracks the pointer, not for ambient motion', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(10_000)
  const { rect, tick, cleanup } = mountVisible()
  try {
    tick(10_000)
    tick(10_100)
    expect(rect).not.toHaveBeenCalled()
    now.mockReturnValue(10_150)
    window.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: 5, clientY: 5 }))
    tick(10_200)
    expect(rect).toHaveBeenCalledTimes(1)
  } finally {
    cleanup()
  }
})

it('paints within the configured frame budget and skips the frames in between', () => {
  configureImpletRuntime({ activeFps: 10, ambientFps: 10 })
  const now = vi.spyOn(performance, 'now').mockReturnValue(20_000)
  const { rect, tick, cleanup } = mountVisible()
  try {
    window.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: 5, clientY: 5 }))
    tick(20_000)
    expect(rect).toHaveBeenCalledTimes(1)
    now.mockReturnValue(20_050)
    tick(20_050)
    expect(rect).toHaveBeenCalledTimes(1)
    tick(20_101)
    expect(rect).toHaveBeenCalledTimes(2)
  } finally {
    cleanup()
  }
})

it('stops the loop while the window is unfocused when the host opts in', () => {
  let focused = true
  vi.spyOn(document, 'hasFocus').mockImplementation(() => focused)
  configureImpletRuntime({ pauseWhenUnfocused: true })
  const { frame, cancel, cleanup } = mountVisible()
  try {
    const framesBefore = frame.mock.calls.length
    expect(framesBefore).toBeGreaterThan(0)
    focused = false
    window.dispatchEvent(new Event('blur'))
    expect(cancel).toHaveBeenCalled()
    focused = true
    window.dispatchEvent(new Event('focus'))
    expect(frame.mock.calls.length).toBeGreaterThan(framesBefore)
  } finally {
    cleanup()
  }
})

it('rejects DNA without a finish segment and the retired brand prefix', () => {
  expect(parseImpletDna('v1:squircle')).toBeNull()
  expect(parseImpletDna('implet:squircle')).toBeNull()
  expect(parseImpletDna('implet:squircle:clay')).toBeNull()
})

it('schedules frames only for intersecting avatars in visible tabs with motion enabled', () => {
  const media = Object.assign(new EventTarget(), { matches: true })
  vi.stubGlobal('matchMedia', () => media)
  let hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  const frame = vi.fn(() => 12)
  const cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', frame)
  vi.stubGlobal('cancelAnimationFrame', cancel)
  let observe!: (visible: boolean) => void
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private callback: (records: unknown[]) => void) {}
    observe(target: Element) {
      observe = visible => this.callback([{ target, isIntersecting: visible }])
    }
    unobserve() {}
    disconnect() {}
  })
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  document.body.append(svg)
  const dispose = mountImpletSvg(svg)
  try {
    observe(true)
    expect(frame).not.toHaveBeenCalled()
    media.matches = false
    media.dispatchEvent(new Event('change'))
    expect(frame).toHaveBeenCalledTimes(1)
    hidden = true
    document.dispatchEvent(new Event('visibilitychange'))
    expect(cancel).toHaveBeenCalledTimes(1)
    hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    expect(frame).toHaveBeenCalledTimes(2)
    observe(false)
    expect(cancel).toHaveBeenCalledTimes(2)
    observe(true)
    expect(frame).toHaveBeenCalledTimes(3)
  } finally {
    dispose()
    svg.remove()
  }
})
