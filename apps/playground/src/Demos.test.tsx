import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { botlingFromSeed, encodeBotlingDna } from '@botlings/core'
import { App } from './App'
import { AdoptionWall, HandleLookup } from './Demos'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
const host = document.createElement('div')
let root: ReturnType<typeof createRoot>
function setup() {
  document.body.append(host)
  root = createRoot(host)
}
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('edits and shares the same normalized handle on the hosted playground path', async () => {
  setup()
  history.replaceState(null, '', '/botlings/?dna=old')
  const edit = vi.fn()
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  await act(async () => root.render(<HandleLookup initialHandle="@Octocat" onEdit={edit} />))
  const [editButton, shareButton] = host.querySelectorAll('button')
  await act(async () => { editButton.click(); shareButton.click() })
  expect(edit).toHaveBeenCalledWith(encodeBotlingDna(botlingFromSeed('octocat')))
  expect(writeText).toHaveBeenCalledWith(location.origin + '/botlings/?u=octocat')
})

it('adopts a dragged character outside the shelf and leaves eleven onlookers and one wink', async () => {
  setup()
  const adopt = vi.fn()
  await act(async () => root.render(<AdoptionWall onAdopt={adopt} />))
  const button = host.querySelector('button')!
  expect(host.querySelectorAll('button')).toHaveLength(12)
  button.setPointerCapture = vi.fn()
  const pointer = (type: string, x: number) => Object.assign(
    new MouseEvent(type, { bubbles: true, clientX: x, clientY: 0 }), { pointerId: 1, isPrimary: true })
  await act(async () => { button.dispatchEvent(pointer('pointerdown', 0)) })
  await act(async () => { button.dispatchEvent(pointer('pointermove', 40)) })
  await act(async () => { button.dispatchEvent(pointer('pointerup', 50)) })
  expect(adopt).toHaveBeenCalledWith(encodeBotlingDna(botlingFromSeed('Mochi')), 'Mochi')
  expect(host.querySelectorAll('button')).toHaveLength(11)
  expect(host.querySelectorAll('svg[data-mood="wink"]')).toHaveLength(1)
})

it('adopts a clicked character with both DNA and name', async () => {
  setup()
  const adopt = vi.fn()
  await act(async () => root.render(<AdoptionWall onAdopt={adopt} />))
  const pipBtn = host.querySelector('button[aria-label="Adopt Pip"]') as HTMLButtonElement
  await act(async () => { pipBtn.click() })
  expect(adopt).toHaveBeenCalledWith(encodeBotlingDna(botlingFromSeed('Pip')), 'Pip')
})

it('randomizes initial Botling on load without query params while preserving ?dna= and wiring UX updates', async () => {
  setup()
  history.replaceState(null, '', '/')
  vi.spyOn(Math, 'random').mockReturnValue(0.1)
  await act(async () => root.render(<App />))

  const firstDna = (host.querySelector('#use-cases .bs-dna-input') as HTMLInputElement).value
  expect(host.querySelector('#builder .bs-dna-bar')).toBeNull()
  expect(host.querySelector('#use-cases .bs-dna-bar')).not.toBeNull()

  const moodButtons = [...host.querySelectorAll('#moods .pg-chip-btn')].map(b => b.textContent?.trim())
  expect(moodButtons).toContain('Alert')

  // Adopting a look preserves the working Botport callsign.
  const initialName = (host.querySelector('.bs-name-input') as HTMLInputElement).value
  const adoptGizmo = host.querySelector('#gallery button[aria-label="Adopt Gizmo"]') as HTMLButtonElement
  await act(async () => { adoptGizmo.click() })
  expect((host.querySelector('#builder .bs-name-input') as HTMLInputElement).value).toBe(initialName)

  // Remount with a different RNG output produces a different randomized initial Botling
  await act(async () => root.unmount())
  root = createRoot(host)
  vi.spyOn(Math, 'random').mockReturnValue(0.75)
  await act(async () => root.render(<App />))
  const secondDna = (host.querySelector('#use-cases .bs-dna-input') as HTMLInputElement).value
  expect(secondDna).not.toBe(firstDna)

  // Mounting with ?dna= stays deterministic regardless of Math.random
  const pinnedDna = 'v1:orb:gloss:t=crown,c=3b82f6'
  await act(async () => root.unmount())
  history.replaceState(null, '', `/?dna=${encodeURIComponent(pinnedDna)}`)
  root = createRoot(host)
  await act(async () => root.render(<App />))
  expect((host.querySelector('#use-cases .bs-dna-input') as HTMLInputElement).value).toBe(pinnedDna)
})

