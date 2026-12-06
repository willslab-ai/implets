import { afterEach, describe, expect, it } from 'vitest'
import { clearPacks, registerPack } from '@botlings/core'
import './index.js'

afterEach(() => {
  document.body.innerHTML = ''
  clearPacks()
})

describe('@botlings/web-component', () => {
  it('blocks markup injection through the mood attribute and ignores non-numeric light attrs', () => {
    const el = document.createElement('botling-face')
    el.setAttribute('dna', 'v1:pebble:clay:c=8b5cf6')
    el.setAttribute('mood', '"><img src=x onerror=alert(1)>')
    el.setAttribute('light-x', 'not-a-number')
    el.setAttribute('static', '')
    document.body.appendChild(el)

    const html = el.shadowRoot?.innerHTML ?? ''
    expect(html).toContain('<svg ')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('NaN')
  })

  it('renders accessories registered via @botlings/core shared pack registry', () => {
    registerPack({
      id: 'holidays',
      name: 'Holidays',
      items: [
        {
          id: 'santa',
          slot: 'topper',
          label: 'Santa Hat',
          draw: () => ({ front: '<circle data-wc-pack="1" cx="22" cy="8" r="3" fill="#fff"/>' })
        }
      ]
    })

    const el = document.createElement('botling-face')
    el.setAttribute('dna', 'v1:pebble:clay:t=@holidays/santa,c=8b5cf6')
    el.setAttribute('static', '')
    document.body.appendChild(el)

    expect(el.shadowRoot?.innerHTML ?? '').toContain('data-wc-pack="1"')
  })
})
