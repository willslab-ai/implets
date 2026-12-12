import { studioPack } from '@implets/core/studio-pack'
import {
  botPhaseOffset,
  listPacks,
  mountImpletSvg,
  registerPack,
  renderImpletSvg,
  unregisterPack,
  type ImpletMood
} from '@implets/core'

registerPack(studioPack)

export { listPacks, registerPack, unregisterPack }

const BaseHTMLElement =
  typeof HTMLElement !== 'undefined' ? HTMLElement : (class {} as unknown as typeof HTMLElement)

function parseFiniteAttr(el: HTMLElement, name: string): number | undefined {
  if (!el.hasAttribute(name)) return undefined
  const raw = el.getAttribute(name)
  if (raw === null || raw.trim() === '') return undefined
  const n = Number(raw)
  return Number.isFinite(n) ? n : undefined
}

export class ImpletFaceElement extends BaseHTMLElement {
  static observedAttributes = ['dna', 'seed', 'mood', 'size', 'static', 'shy', 'wave-delay', 'light-x', 'light-y', 'aria-label']

  private cleanup: (() => void) | null = null
  private lookTargetEl: Element | null = null
  private shyOverride = false

  constructor() {
    super()
    if (typeof this.attachShadow === 'function') {
      this.attachShadow({ mode: 'open' })
    }
  }

  connectedCallback() {
    this.render()
  }

  disconnectedCallback() {
    this.cleanup?.()
    this.cleanup = null
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render()
  }

  /** Point this Implet's gaze at any DOM element (pass null to resume pointer tracking). */
  lookAt(target: Element | null) {
    this.lookTargetEl = target
  }

  /** Toggle shy eyes-shut look-away mode programmatically (e.g. password field focus). */
  setShy(shy: boolean) {
    this.shyOverride = shy
  }

  private render() {
    this.cleanup?.()
    this.cleanup = null
    if (!this.shadowRoot) return

    const dna = this.getAttribute('dna')
    const seed = this.getAttribute('seed') || 'implet'
    const mood = (this.getAttribute('mood') as ImpletMood | null) ?? undefined
    const parsedSize = parseFiniteAttr(this, 'size')
    const size = Math.max(16, parsedSize ?? 64)
    const isStatic = this.hasAttribute('static')
    const waveDelayMs = Math.max(0, parseFiniteAttr(this, 'wave-delay') ?? 0)
    const lightX = parseFiniteAttr(this, 'light-x')
    const lightY = parseFiniteAttr(this, 'light-y')
    const ariaLabel = this.getAttribute('aria-label') ?? undefined

    const svgHtml = renderImpletSvg(dna || seed, {
      size,
      mood,
      animated: !isStatic,
      phase: botPhaseOffset(dna || seed),
      lightX,
      lightY,
      ariaLabel
    })

    this.shadowRoot.innerHTML = `<style>:host{display:inline-flex;align-items:center;justify-content:center;line-height:0;vertical-align:middle}svg{display:block;overflow:visible}</style>${svgHtml}`

    if (!isStatic) {
      const svg = this.shadowRoot.querySelector('svg[data-bot]') as SVGSVGElement | null
      if (svg) {
        this.cleanup = mountImpletSvg(svg, {
          waveDelayMs,
          sleepOnTabBlur: true,
          getShy: () => this.shyOverride || this.hasAttribute('shy'),
          getLookTarget: () => {
            if (!this.lookTargetEl) return null
            const r = this.lookTargetEl.getBoundingClientRect()
            return r.width > 0 || r.height > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null
          }
        })
      }
    }
  }
}

export function defineImpletElement(tagName = 'implet-face') {
  if (typeof HTMLElement !== 'undefined' && typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, ImpletFaceElement)
  }
}

defineImpletElement()
