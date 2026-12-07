import { useMemo, useState } from 'react'
import { Download, Layers, Link2, Sun } from 'lucide-react'
import { Botling, BotlingDnaBar, BotlingStudio } from '@botlings/react'
import {
  CUTE_BOTLING_NAMES,
  type BotlingMood,
  botlingFromSeed,
  encodeBotlingDna,
  parseBotlingDna,
  randomBotlingConfig,
  renderBotlingSvg
} from '@botlings/core'

import { AdoptionWall, HandleLookup, LoginBuddy, normalizeHandle } from './Demos'

function randomCuteName(): string {
  const idx = Math.max(
    0,
    Math.min(CUTE_BOTLING_NAMES.length - 1, Math.floor(Math.random() * CUTE_BOTLING_NAMES.length))
  )
  return CUTE_BOTLING_NAMES[idx] ?? 'Poppy'
}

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
  const [initialState] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const handle = normalizeHandle(params.get('u') ?? '')
    const parsed = parseBotlingDna(params.get('dna'))
    if (parsed) {
      return { handle, dna: encodeBotlingDna(parsed), name: randomCuteName() }
    }
    if (handle) {
      return { handle, dna: encodeBotlingDna(botlingFromSeed(handle)), name: handle }
    }
    return { handle: '', dna: encodeBotlingDna(randomBotlingConfig()), name: randomCuteName() }
  })

  const [dna, setDna] = useState(initialState.dna)
  const [botlingName, setBotlingName] = useState(initialState.name)
  const canonicalDna = useMemo(() => {
    const parsed = parseBotlingDna(dna)
    return parsed ? encodeBotlingDna(parsed) : initialState.dna
  }, [dna, initialState.dna])
  const [exploded, setExploded] = useState(false)
  const [lightAngle, setLightAngle] = useState<number | null>(null)
  const [codeTab, setCodeTab] = useState<'react' | 'html' | 'ssr'>('react')
  const [pngError, setPngError] = useState('')
  const [copiedMsg, setCopiedMsg] = useState('')
  const [shareMsg, setShareMsg] = useState('')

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

  const flash = (msg: string, target: 'copy' | 'share' = 'copy') => {
    const setter = target === 'share' ? setShareMsg : setCopiedMsg
    setter(msg)
    window.setTimeout(() => setter(prev => (prev === msg ? '' : prev)), 1800)
  }

  const copyWithFeedback = async (text: string, okMsg: string, target: 'copy' | 'share' = 'copy') => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      flash(okMsg, target)
    } catch {
      flash('Copy failed', target)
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
          <Botling dna={canonicalDna} size={60} mood="idle" />
          <span className="pg-brand-title">Botlings</span>
          <span className="pg-badge">v0.1 · pure SVG · 0 WebGL</span>
        </div>
        <nav className="pg-nav-links">
          <a href="#use-cases">Use Cases</a>
          <a href="#gallery">Adopt</a>
          <a href="#moods">Moods</a>
          <a href="#embed">Embed</a>
        </nav>
      </header>

      <section id="builder" aria-label="Botling builder">
      <BotlingStudio
        value={canonicalDna}
        name={botlingName}
        onChange={nextDna => setDna(nextDna)}
        onNameChange={setBotlingName}
        showDnaBar={false}
        exploded={exploded}
        lightX={lightCoords.x}
        lightY={lightCoords.y}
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
      </section>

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
              <Botling dna={canonicalDna} size={110} mood="happy" />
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
              <Botling dna={canonicalDna} size={110} mood="think" />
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
              <Botling dna={canonicalDna} size={110} mood="idle" />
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
                <Botling dna={canonicalDna} size={98} mood="idle" />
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
        <BotlingDnaBar
          dna={canonicalDna}
          name={botlingName}
          onDnaChange={nextDna => setDna(nextDna)}
          toast={shareMsg}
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
                  void copyWithFeedback(url, 'Copied share link!', 'share')
                }}
              >
                <Link2 size={13} /> Share
              </button>
            </>
          )}
        />
      </section>

      <div className="pg-two-col">
        <HandleLookup initialHandle={initialState.handle} onEdit={next => {
          setDna(next)
          document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' })
        }} />
        <LoginBuddy dna={canonicalDna} />
      </div>
      <AdoptionWall onAdopt={(nextDna, nextName) => {
        setDna(nextDna)
        setBotlingName(nextName)
      }} />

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
              size={216}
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
                  { id: 'alert', label: 'Alert', shy: false },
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
        Built by <strong>Will Cunningham</strong> ·{' '}
        <a href="https://willslab.ai" target="_blank" rel="noreferrer">
          WillsLab
        </a>{' '}
        · MIT License
      </footer>
    </div>
  )
}
