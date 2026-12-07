import { afterEach, expect, it, vi } from 'vitest'
import { parseBotlingDna } from './dna.js'
import { mountBotlingSvg } from './runtime.js'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('accepts a known legacy variant with the clay finish', () => {
  expect(parseBotlingDna('botling:squircle')).toEqual(parseBotlingDna('v1:squircle:clay'))
  expect(parseBotlingDna('botling:unknown')).toBeNull()
  expect(parseBotlingDna('v1:squircle')).toBeNull()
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
  const dispose = mountBotlingSvg(svg)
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
