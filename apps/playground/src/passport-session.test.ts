import { afterEach, expect, it, vi } from 'vitest'
import { bootstrap, consumeEdit, workingEvents } from './passport-session'
afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
  vi.restoreAllMocks()
  history.replaceState(null, '', '/')
  localStorage.clear()
})
it('consumes only the requested edit parameter even on off builds', () => {
  vi.stubEnv('VITE_PASSPORT', 'off')
  history.replaceState({ state: 1 }, '', '/?edit=passport&edit=else&keep=yes#here')
  const read = vi.spyOn(Storage.prototype, 'getItem')
  expect(bootstrap()).toMatchObject({ mode: 'off', saved: null, edit: true })
  expect(read).not.toHaveBeenCalled()
  consumeEdit()
  expect(location.search + location.hash).toBe('?edit=else&keep=yes#here')
  expect(history.state).toEqual({ state: 1 })
})
it('notifies after 400 ms of working changes, cancels teardown and stays silent on creation', () => {
  vi.useFakeTimers()
  const handler = vi.fn(),
    events = workingEvents()
  window.addEventListener('implets:dna-change', handler)
  try {
    vi.advanceTimersByTime(401)
    expect(handler).not.toHaveBeenCalled()
    events.change('v2:orb:clay', 'W')
    vi.advanceTimersByTime(250)
    events.change('v2:orb:clay', ' Poppy  ')
    vi.advanceTimersByTime(399)
    expect(handler).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(handler.mock.calls[0][0].detail).toEqual({ dna: 'v2:orb:clay:c=8b5cf6', name: 'Poppy' })
    events.change('v2:orb:clay', 'Other')
    events.cancel()
    vi.advanceTimersByTime(450)
    expect(handler).toHaveBeenCalledTimes(1)
  } finally {
    window.removeEventListener('implets:dna-change', handler)
  }
})
