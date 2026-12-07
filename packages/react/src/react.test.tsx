import { StrictMode, act } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Botling, BotlingDnaBar, BotlingStudio } from './index.js'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('@botlings/react', () => {
  it('embeds a 260px stage without renaming the host agent', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToString(<BotlingStudio stageSize={260} showNameInput={false} />)
    expect(host.querySelector('.bs-stage-bot svg')?.getAttribute('width')).toBe('260')
    expect(host.querySelector('.bs-br')).toBeNull()
    host.innerHTML = renderToString(<BotlingStudio />)
    expect(host.querySelector('.bs-stage-bot svg')?.getAttribute('width')).toBe('436')
    expect(host.querySelector('.bs-name-input')).toBeTruthy()
  })

  it('hydrates SSR <Botling /> without SVG ID mismatch', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const element = <Botling dna="v1:pebble:clay:t=bow-hair,c=8b5cf6" animated={false} size={64} />
    const html = renderToString(element)
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)

    let root: ReturnType<typeof hydrateRoot> | null = null
    await act(async () => {
      root = hydrateRoot(container, element)
    })

    expect(errorSpy).not.toHaveBeenCalled()
    await act(async () => {
      root?.unmount()
    })
  })

  it('fires onChange once per Randomize click under StrictMode without render-phase warnings', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onChange = vi.fn()
    const container = document.createElement('div')
    document.body.appendChild(container)

    const root = createRoot(container)
    await act(async () => {
      root.render(
        <StrictMode>
          <BotlingStudio onChange={onChange} />
        </StrictMode>
      )
    })

    const randomizeBtn = container.querySelector('button[title="Randomize unlocked slots"]') as HTMLButtonElement
    expect(randomizeBtn).not.toBeNull()

    await act(async () => {
      randomizeBtn.click()
    })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(errorSpy).not.toHaveBeenCalled()

    await act(async () => {
      root.unmount()
    })
  })

  it('does not hijack Ctrl+Z when focus is inside a host textarea', async () => {
    const onChange = vi.fn()
    const host = document.createElement('div')
    const textarea = document.createElement('textarea')
    const studioHost = document.createElement('div')
    host.append(textarea, studioHost)
    document.body.appendChild(host)

    const root = createRoot(studioHost)
    await act(async () => {
      root.render(<BotlingStudio onChange={onChange} />)
    })

    const randomizeBtn = studioHost.querySelector('button[title="Randomize unlocked slots"]') as HTMLButtonElement
    await act(async () => {
      randomizeBtn.click()
    })
    expect(onChange).toHaveBeenCalledTimes(1)

    textarea.focus()
    const event = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, cancelable: true, bubbles: true })
    await act(async () => {
      window.dispatchEvent(event)
    })

    expect(event.defaultPrevented).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(1)

    await act(async () => {
      root.unmount()
    })
  })

  it('toggles hair and facial Wisdom separately on the stage and in thumbnails', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const changes = vi.fn()
    await act(async () => root.render(<BotlingStudio defaultValue="orb:clay:t=side-part,f=beard" onChange={changes} />))
    const click = async (label: string) => {
      const button = [...container.querySelectorAll('button')].find(b => b.textContent?.trim() === label)!
      await act(async () => button.click())
    }
    for (const [tab, key] of [['Head', 'hw'], ['Face', 'fw']]) {
      await click(tab)
      await click('Wisdom')
      expect(changes.mock.lastCall?.[0]).toContain(`${key}=1`)
      expect(container.querySelector(`.bs-stage pattern[id^="${key}-"]`)).toBeTruthy()
      expect(container.querySelector(`.bs-tile pattern[id^="${key}-"]`)).toBeTruthy()
    }
    await click('Freckles')
    expect([...container.querySelectorAll('button')].find(b => b.textContent === 'Wisdom')?.disabled).toBe(true)
    await act(async () => root.unmount())
  })

  it('does not preview option tiles on hover until clicked', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    await act(async () => {
      root.render(<BotlingStudio defaultValue="v1:pebble:clay:c=8b5cf6" />)
    })

    const stageSvg = () => container.querySelector('.bs-stage svg[data-bot]') as SVGSVGElement
    expect(stageSvg().dataset.v).toBe('pebble')

    const tiles = [...container.querySelectorAll('.bs-editor .bs-tile')] as HTMLButtonElement[]
    const otherTile = tiles.find(b => !b.classList.contains('active'))!
    await act(async () => {
      otherTile.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
      otherTile.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }))
    })
    expect(stageSvg().dataset.v).toBe('pebble')

    await act(async () => {
      otherTile.click()
    })
    expect(stageSvg().dataset.v).not.toBe('pebble')

    await act(async () => {
      root.unmount()
    })
  })

  it('omits the viewport mood audition bar and duplicate Happy feeling pill while supporting legacy em=happy', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(<BotlingStudio defaultValue="v1:pebble:clay:em=happy,c=8b5cf6" />)
    })

    expect(container.querySelector('.bs-audition')).toBeNull()

    const eyesTab = [...container.querySelectorAll('.bs-rail-btn')].find(b => b.textContent?.trim() === 'Eyes') as HTMLButtonElement
    await act(async () => {
      eyesTab.click()
    })

    const pills = [...container.querySelectorAll('.bs-pills .bs-pill')].map(b => b.textContent?.trim())
    expect(pills).toEqual(['Lively', 'Calm', 'Wink', 'Curious', 'Sleepy'])
    expect(container.textContent).toContain('Calm smiling eyes')

    await act(async () => {
      root.unmount()
    })
  })

  it('syncs controlled name prop into the viewport name input', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const onNameChange = vi.fn()

    await act(async () => {
      root.render(<BotlingStudio name="Poppy" onNameChange={onNameChange} />)
    })

    const input = container.querySelector('.bs-name-input') as HTMLInputElement
    expect(input.value).toBe('Poppy')

    await act(async () => {
      root.render(<BotlingStudio name="Mochi" onNameChange={onNameChange} />)
    })
    expect(input.value).toBe('Mochi')

    const dice = container.querySelector('.bs-name-dice') as HTMLButtonElement
    await act(async () => {
      dice.click()
    })
    expect(onNameChange).toHaveBeenCalledTimes(1)
    expect(onNameChange.mock.calls[0]?.[0]).not.toBe('Mochi')

    await act(async () => {
      root.unmount()
    })
  })

  it('supports showDnaBar={false} and standalone <BotlingDnaBar /> paste-to-load and copy actions', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })

    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const onDnaChange = vi.fn()
    const initialDna = 'v1:pebble:clay:c=8b5cf6'
    const pastedDna = 'v1:orb:gloss:em=wink,c=3b82f6'

    await act(async () => {
      root.render(
        <>
          <BotlingStudio defaultValue={initialDna} showDnaBar={false} />
          <BotlingDnaBar dna={initialDna} name="Mochi" onDnaChange={onDnaChange} />
        </>
      )
    })

    expect(container.querySelector('.botling-studio .bs-dna-bar')).toBeNull()
    const standaloneBar = container.querySelector('.bs-dna-bar')!
    expect(standaloneBar).not.toBeNull()

    const copyDnaBtn = [...standaloneBar.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Copy DNA') as HTMLButtonElement
    const copySvgBtn = [...standaloneBar.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Copy SVG') as HTMLButtonElement
    await act(async () => {
      copyDnaBtn.click()
    })
    expect(writeText).toHaveBeenCalledWith(initialDna)

    await act(async () => {
      copySvgBtn.click()
    })
    expect(writeText.mock.calls[1]?.[0]).toContain('<svg ')

    const dnaInput = standaloneBar.querySelector('.bs-dna-input') as HTMLInputElement
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      dnaInput.focus()
    })
    await act(async () => {
      nativeSetter.call(dnaInput, pastedDna)
      dnaInput.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      dnaInput.blur()
    })

    expect(onDnaChange).toHaveBeenCalledTimes(1)
    expect(onDnaChange.mock.calls[0]?.[0]).toBe(pastedDna)

    await act(async () => {
      root.unmount()
    })
    vi.unstubAllGlobals()
  })
})
