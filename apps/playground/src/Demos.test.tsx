import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { botlingFromSeed, encodeBotlingDna } from '@botlings/core'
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
  expect(adopt).toHaveBeenCalledWith(encodeBotlingDna(botlingFromSeed('Mochi')))
  expect(host.querySelectorAll('button')).toHaveLength(11)
  expect(host.querySelectorAll('svg[data-mood="wink"]')).toHaveLength(1)
})

