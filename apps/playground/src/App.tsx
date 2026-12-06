import { useMemo, useState } from 'react'
import { Download, Layers, Link2, Sun } from 'lucide-react'
import { Botling, BotlingStudio } from '@botlings/react'
import {
  type BotlingMood,
  CUTE_BOTLING_NAMES,
  botlingFromSeed,
  encodeBotlingDna,
  parseBotlingDna,
  renderBotlingSvg
} from '@botlings/core'

const GALLERY_SEEDS = CUTE_BOTLING_NAMES.slice(0, 24)
const DEFAULT_PLAYGROUND_DNA =
  'v1:pebble:clay:es=round,t=bow-hair,tc=espresso,g=cat,gc=rose,n=pearls,f=earrings,c=8b5cf6'

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function downloadPngFromSvg(svgMarkup: string, filename: string, size = 512) {
  const url = URL.createObjectURL(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('SVG image could not be loaded'))
      img.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.drawImage(img, 0, 0, size, size)
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('PNG encoding failed')
    downloadBlob(png, filename)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function App() {
  const initialDna = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    const parsed = parseBotlingDna(params.get('dna'))
    return parsed ? encodeBotlingDna(parsed) : DEFAULT_PLAYGROUND_DNA
  }, [])

  const [dna, setDna] = useState(initialDna)
  const canonicalDna = useMemo(() => {
    const parsed = parseBotlingDna(dna)
    return parsed ? encodeBotlingDna(parsed) : DEFAULT_PLAYGROUND_DNA
  }, [dna])
  const [exploded, setExploded] = useState(false)
  const [lightAngle, setLightAngle] = useState<number | null>(null)
  const [codeTab, setCodeTab] = useState<'react' | 'html' | 'ssr'>('react')
  const [pngError, setPngError] = useState('')
  const [copiedMsg, setCopiedMsg] = useState('')

  const [demoMood, setDemoMood] = useState<BotlingMood>('idle')
  const [demoShy, setDemoShy] = useState(false)

  const lightCoords = useMemo(() => {
    if (lightAngle === null) return { x: undefined, y: undefined }
    const rad = (lightAngle * Math.PI) / 180
    return { x: Math.cos(rad) * 0.72, y: Math.sin(rad) * 0.72 }
  }, [lightAngle])

  const svgMetrics = useMemo(() => {
    const svg = renderBotlingSvg(canonicalDna, { size: 256, animated: false })
    const nodes = (svg.match(/<(path|circle|ellipse|rect|line)\b/g) || []).length
    const kb = (new Blob([svg]).size / 1024).toFixed(1)
    return { nodes, kb }
  }, [canonicalDna])

  const gallery = useMemo(
    () =>
      GALLERY_SEEDS.map((name, i) => ({
        name,
        dna: encodeBotlingDna(botlingFromSeed(name)),
        delayMs: ((i % 8) + Math.floor(i / 8)) * 38
      })),
    []
  )

  const flash = (msg: string) => {
    setCopiedMsg(msg)
    window.setTimeout(() => setCopiedMsg(prev => (prev === msg ? '' : prev)), 1800)
  }

  const copyWithFeedback = async (text: string, okMsg: string) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      flash(okMsg)
    } catch {
      flash('Copy failed')
    }
  }

  const snippet = useMemo(() => {
    if (codeTab === 'react') {
      return `import { Botling } from '@botlings/react'\n\n<Botling dna="${canonicalDna}" mood="idle" size={64} />`
    }
    if (codeTab === 'html') {
      return `<script type="module" src="https://unpkg.com/@botlings/web-component@0.1.0/dist/standalone.js"></script>\n<botling-face dna="${canonicalDna}" mood="idle" size="64"></botling-face>`
    }
    return `import { renderBotlingSvg } from '@botlings/core'\n\nconst svg = renderBotlingSvg("${canonicalDna}", { size: 128 })`
  }, [codeTab, canonicalDna])

  return (
    <div className="pg-wrap">
      <header className="pg-nav">
        <div className="pg-brand">
          <Botling dna={canonicalDna} size={36} mood="idle" />
          <span className="pg-brand-title">Botlings Studio</span>
          <span className="pg-badge">v0.1 · pure SVG · 0 WebGL</span>
        </div>
        <nav className="pg-nav-links">
          <a href="#use-cases">Use Cases</a>
          <a href="#gallery">Gallery</a>
          <a href="#moods">Moods</a>
          <a href="#embed">Embed</a>
        </nav>
      </header>

      <BotlingStudio
        value={canonicalDna}
        onChange={nextDna => setDna(nextDna)}
        exploded={exploded}
        lightX={lightCoords.x}
        lightY={lightCoords.y}
        extraExportActions={({ dna: curDna, name, svg }) => (
          <>
            <button
              type="button"
              className="bs-btn"
              onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${name || 'botling'}.svg`)}
            >
              <Download size={13} /> SVG
            </button>
            <button
              type="button"
              className="bs-btn"
              onClick={async () => {
                setPngError('')
                try {
                  await downloadPngFromSvg(svg, `${name || 'botling'}.png`)
                } catch {
                  setPngError('PNG export failed. Try again or download the SVG.')
                }
              }}
            >
              <Download size={13} /> PNG
            </button>
            {pngError && <span role="alert">{pngError}</span>}
            <button
              type="button"
              className="bs-btn"
              onClick={() => {
                const url = `${window.location.origin}${window.location.pathname}?dna=${encodeURIComponent(curDna)}`
                void copyWithFeedback(url, 'Copied share link!')
              }}
            >
              <Link2 size={13} /> Share
            </button>
          </>
        )}
        footerSlot={
          <div className="pg-inspector-inline">
            <div className="pg-toggles">
              <button
                type="button"
                className={`pg-chip-btn${exploded ? ' active' : ''}`}
                onClick={() => setExploded(v => !v)}
              >
                <Layers size={14} />
                {exploded ? 'Collapse SVG Layers' : 'Show me the SVG (Explode)'}
              </button>
              <button
                type="button"
                className={`pg-chip-btn${lightAngle !== null ? ' active' : ''}`}
                onClick={() => setLightAngle(prev => (prev === null ? -135 : null))}
              >
                <Sun size={14} />
                {lightAngle !== null ? 'Reset 3D Light' : '3D Light Source'}
              </button>
              {lightAngle !== null && (
                <label className="pg-light-pad">
                  <span>Angle</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={lightAngle}
                    onChange={e => setLightAngle(Number(e.target.value))}
                  />
                  <span>{lightAngle}°</span>
                </label>
              )}
            </div>
            <span className="pg-stat">
              {svgMetrics.nodes} SVG nodes · {svgMetrics.kb} kB raw SVG
              {copiedMsg ? ` · ${copiedMsg}` : ''}
            </span>
          </div>
        }
      />

      <section id="use-cases" className="pg-section">
        <div className="pg-sec-head">
          <div>
            <h2 className="pg-sec-title">Where Your Botling Can Live</h2>
            <p className="pg-sec-sub">
              Everything you tweak above updates these mockups live — embed interactively in your own
              site or software, or export SVG/PNG anywhere images are supported.
            </p>
          </div>
        </div>
        <div className="pg-use-grid">
          <div className="pg-use-card">
            <div className="pg-use-mock pg-mock-web">
              <Botling dna={canonicalDna} size={46} mood="happy" />
              <div className="pg-mock-copy">
                <span className="pg-mock-pill">LIVE WIDGET</span>
                <strong>Welcome back!</strong>
                <span>Need help getting started?</span>
              </div>
            </div>
            <div className="pg-use-meta">
              <div className="pg-use-head">
                <h3>Websites &amp; Web Apps</h3>
                <span className="pg-use-tag">React · HTML</span>
              </div>
              <p>
                Drop an eye-tracking mascot into a portfolio, onboarding card, empty state, or help
                button with one tag.
              </p>
            </div>
          </div>

          <div className="pg-use-card">
            <div className="pg-use-mock pg-mock-chat">
              <Botling dna={canonicalDna} size={46} mood="think" />
              <div className="pg-mock-copy">
                <span className="pg-mock-pill pg-pill-pulse">THINKING…</span>
                <strong>Custom AI &amp; Open-Source UIs</strong>
                <span>Checking 12 files for edge cases</span>
              </div>
            </div>
            <div className="pg-use-meta">
              <div className="pg-use-head">
                <h3>Custom Apps &amp; Agents</h3>
                <span className="pg-use-tag">Mood Prop</span>
              </div>
              <p>
                For software you build or open-source UIs (not locked closed apps) — swap moods for
                thinking, working, or done.
              </p>
            </div>
          </div>

          <div className="pg-use-card">
            <div className="pg-use-mock pg-mock-doc">
              <Botling dna={canonicalDna} size={46} mood="idle" />
              <div className="pg-mock-copy">
                <span className="pg-mock-pill">README.md</span>
                <strong>my-cool-project</strong>
                <span>{svgMetrics.kb} kB vector · crisp at any zoom</span>
              </div>
            </div>
            <div className="pg-use-meta">
              <div className="pg-use-head">
                <h3>GitHub, Docs &amp; Slides</h3>
                <span className="pg-use-tag">SVG Export</span>
              </div>
              <p>
                Download the standalone SVG to paste into GitHub READMEs, documentation headers,
                Figma, or slide decks.
              </p>
            </div>
          </div>

          <div className="pg-use-card">
            <div className="pg-use-mock pg-mock-profile">
              <div className="pg-mock-avatar">
                <Botling dna={canonicalDna} size={44} mood="idle" />
                <span className="pg-online-dot" aria-hidden="true" />
              </div>
              <div className="pg-mock-copy">
                <span className="pg-mock-pill">512×512 PNG</span>
                <strong>@your-handle</strong>
                <span>Discord · Slack · X · GitHub</span>
              </div>
            </div>
            <div className="pg-use-meta">
              <div className="pg-use-head">
                <h3>Profile &amp; Bot Avatars</h3>
                <span className="pg-use-tag">PNG Export</span>
              </div>
              <p>
                Use the transparent PNG anywhere that only takes a static image — chat profiles,
                Slack bots, or custom GPT icons.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="pg-section">
        <div className="pg-sec-head">
          <div>
            <h2 className="pg-sec-title">Botling Gallery</h2>
            <p className="pg-sec-sub">
              Example characters generated from seed names — move your cursor or tap around to see
              them look your way. Tap any Botling to load it into the Studio above.
            </p>
          </div>
        </div>
        <div className="pg-crowd-grid">
          {gallery.map(item => (
            <button
              key={item.name}
              type="button"
              className="pg-crowd-cell"
              onClick={() => {
                setDna(item.dna)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <Botling dna={item.dna} size={56} waveDelayMs={item.delayMs} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="pg-two-col">
        <section id="moods" className="pg-section">
          <div className="pg-sec-head">
            <div>
              <h2 className="pg-sec-title">Live Moods &amp; Reactions</h2>
              <p className="pg-sec-sub">
                Switch states with a single prop when your app or assistant is idle, thinking,
                working, or celebrating.
              </p>
            </div>
          </div>
          <div className="pg-shy-card">
            <Botling
              dna={canonicalDna}
              size={112}
              mood={demoMood}
              shy={demoShy}
              sleepOnTabBlur
            />
            <div className="pg-toggles" style={{ flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'idle', label: 'Idle', shy: false },
                  { id: 'happy', label: 'Happy', shy: false },
                  { id: 'think', label: 'Thinking', shy: false },
                  { id: 'work', label: 'Working', shy: false },
                  { id: 'sleepy', label: 'Sleepy', shy: false },
                  { id: 'shy', label: 'Shy', shy: true }
                ] as const
              ).map(item => {
                const active = item.shy ? demoShy : !demoShy && demoMood === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`pg-chip-btn${active ? ' active' : ''}`}
                    onClick={() => {
                      if (item.shy) {
                        setDemoShy(true)
                      } else {
                        setDemoShy(false)
                        setDemoMood(item.id)
                      }
                    }}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        <section id="embed" className="pg-section">
          <div className="pg-sec-head">
            <div>
              <h2 className="pg-sec-title">Add to Any Website or App</h2>
              <p className="pg-sec-sub">
                Paste one snippet into React, plain HTML, or server-rendered SVG.
              </p>
            </div>
            <div className="pg-toggles">
              {(['react', 'html', 'ssr'] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  className={`pg-chip-btn${codeTab === t ? ' active' : ''}`}
                  onClick={() => setCodeTab(t)}
                >
                  {t === 'react' ? 'React' : t === 'html' ? 'HTML / Any' : 'Pure SVG'}
                </button>
              ))}
            </div>
          </div>
          <pre className="pg-code">
            <code>{snippet}</code>
          </pre>
          <button
            type="button"
            className="pg-chip-btn"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => void copyWithFeedback(snippet, `Copied ${codeTab.toUpperCase()} snippet!`)}
          >
            Copy Snippet
          </button>
        </section>
      </div>

      <footer className="pg-footer">
        Built through agentic collaboration by <strong>Will Cunningham</strong> ·{' '}
        <a href="https://willslab.ai" target="_blank" rel="noreferrer">
          WillsLab
        </a>{' '}
        · MIT License
      </footer>
    </div>
  )
}
