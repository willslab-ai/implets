import { useEffect, useMemo, useState } from 'react'
import { Download, Layers, Link2, Sun } from 'lucide-react'
import { Botling, BotlingDnaBar, BotlingStudio } from '@botlings/react'
import {
  CUTE_BOTLING_NAMES,
  botlingFromSeed,
  encodeBotlingDna,
  parseBotlingDna,
  randomBotlingConfig,
  renderBotlingSvg,
  type BotlingMood
} from '@botlings/core'
import { AdoptionWall, HandleLookup, LoginBuddy, normalizeHandle } from './Demos'

import { bootstrap, workingEvents } from './botport-session'
import { useBotport } from './useBotport'

const randomCuteName = () =>
  CUTE_BOTLING_NAMES[Math.max(0, Math.min(CUTE_BOTLING_NAMES.length - 1, Math.floor(Math.random() * CUTE_BOTLING_NAMES.length)))] ?? 'Poppy'

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  Object.assign(document.createElement('a'), { href: url, download: filename }).click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function downloadPngFromSvg(svgMarkup: string, filename: string, size = 512) {
  const url = URL.createObjectURL(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    await new Promise<void>((res, rej) => {
      img.onload = () => res()
      img.onerror = () => rej(new Error('SVG load failed'))
      img.src = url
    })
    const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.drawImage(img, 0, 0, size, size)
    const png = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/png'))
    if (!png) throw new Error('PNG encoding failed')
    downloadBlob(png, filename)
  } finally {
    URL.revokeObjectURL(url)
  }
}

const MOOD_ITEMS = [
  ['idle', 'Idle'],
  ['happy', 'Happy'],
  ['cozy', 'Cozy'],
  ['wink', 'Wink'],
  ['curious', 'Curious'],
  ['think', 'Thinking'],
  ['work', 'Working'],
  ['sleepy', 'Sleepy'],
  ['asleep', 'Asleep'],
  ['alert', 'Alert'],
  ['worried', 'Worried'],
  ['skeptical', 'Skeptical'],
  ['mischievous', 'Mischievous'],
  ['deadpan', 'Deadpan'],
  ['bashful', 'Bashful'],
  ['shy', 'Shy']
] as const

const CODE_TABS = [
  ['react', 'React'],
  ['html', 'HTML / Any'],
  ['ssr', 'Pure SVG']
] as const

export function App() {
  const [boot] = useState(bootstrap)
  const [initialState] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const handle = normalizeHandle(params.get('u') ?? '')
    const parsed = parseBotlingDna(params.get('dna'))
    if (parsed) return { handle, dna: encodeBotlingDna(parsed), name: boot.saved?.botport.displayName ?? randomCuteName() }
    if (handle) return { handle, dna: encodeBotlingDna(botlingFromSeed(handle)), name: boot.saved?.botport.displayName ?? handle }
    if (boot.saved) return { handle: '', dna: boot.saved.botport.dna, name: boot.saved.botport.displayName }
    return { handle: '', dna: encodeBotlingDna(randomBotlingConfig()), name: randomCuteName() }
  })

  const [dna, setDna] = useState(initialState.dna)
  const [botlingName, setBotlingName] = useState(initialState.name)
  const canonicalDna = useMemo(() => {
    const parsed = parseBotlingDna(dna)
    return parsed ? encodeBotlingDna(parsed) : initialState.dna
  }, [dna, initialState.dna])

  const [events] = useState(workingEvents)
  useEffect(() => () => events.cancel(), [events])
  const notify = (look:string, name:string) => {
    if (boot.mode === 'standalone' || boot.mode === 'hosted') events.change(look,name)
  }
  const changeDna = (look:string) => { setDna(look); notify(look,botlingName) }
  const changeName = (name:string) => { setBotlingName(name); notify(canonicalDna,name) }
  const botport = useBotport(boot, canonicalDna, botlingName, (look,name) => {
    events.cancel(); setDna(look); setBotlingName(name)
  })

  const [exploded, setExploded] = useState(false)
  const [lightAngle, setLightAngle] = useState<number | null>(null)
  const [codeTab, setCodeTab] = useState<'react' | 'html' | 'ssr'>('react')
  const [pngError, setPngError] = useState('')
  const [copiedMsg, setCopiedMsg] = useState('')
  const [shareMsg, setShareMsg] = useState('')
  const [demoMood, setDemoMood] = useState<BotlingMood>('idle')
  const [demoShy, setDemoShy] = useState(false)

  const lightRad = lightAngle === null ? null : (lightAngle * Math.PI) / 180
  const lightX = lightRad === null ? undefined : Math.cos(lightRad) * 0.72
  const lightY = lightRad === null ? undefined : Math.sin(lightRad) * 0.72

  const svgMetrics = useMemo(() => {
    const svg = renderBotlingSvg(canonicalDna, { size: 256, animated: false })
    return {
      nodes: (svg.match(/<(path|circle|ellipse|rect|line)\b/g) || []).length,
      kb: (new Blob([svg]).size / 1024).toFixed(1)
    }
  }, [canonicalDna])

  const copyWithFeedback = async (text: string, okMsg: string, target: 'copy' | 'share' = 'copy') => {
    const setter = target === 'share' ? setShareMsg : setCopiedMsg
    const flash = (msg: string) => {
      setter(msg)
      window.setTimeout(() => setter(prev => (prev === msg ? '' : prev)), 1800)
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      flash(okMsg)
    } catch {
      flash('Copy failed')
    }
  }

  const snippet =
    codeTab === 'react'
      ? `import { Botling } from '@botlings/react'\n\n<Botling dna="${canonicalDna}" mood="idle" size={64} />`
      : codeTab === 'html'
        ? `<script type="module" src="https://cdn.jsdelivr.net/npm/@botlings/web-component@0.3.0/dist/standalone.js"></script>\n<botling-face dna="${canonicalDna}" mood="idle" size="64"></botling-face>`
        : `import { renderBotlingSvg } from '@botlings/core'\n\nconst svg = renderBotlingSvg("${canonicalDna}", { size: 128 })`

  const useCases = [
    {
      cls: 'pg-mock-web',
      mood: 'happy' as BotlingMood,
      pill: 'LIVE WIDGET',
      head: 'Welcome back!',
      sub: 'Need help getting started?',
      title: 'Websites & Web Apps',
      tag: 'React · HTML',
      desc: 'Drop an eye-tracking mascot into a portfolio, onboarding card, empty state, or help button with one tag.'
    },
    {
      cls: 'pg-mock-chat',
      mood: 'think' as BotlingMood,
      pill: 'THINKING…',
      pulse: true,
      head: 'Custom AI & Open-Source UIs',
      sub: 'Checking 12 files for edge cases',
      title: 'Custom Apps & Agents',
      tag: 'Mood Prop',
      desc: 'For software you build or open-source UIs (not locked closed apps) — swap moods for thinking, working, or done.'
    },
    {
      cls: 'pg-mock-doc',
      mood: 'idle' as BotlingMood,
      pill: 'README.md',
      head: 'my-cool-project',
      sub: `${svgMetrics.kb} kB vector · crisp at any zoom`,
      title: 'GitHub, Docs & Slides',
      tag: 'SVG Export',
      desc: 'Download the standalone SVG to paste into GitHub READMEs, documentation headers, Figma, or slide decks.'
    },
    {
      cls: 'pg-mock-profile',
      mood: 'idle' as BotlingMood,
      profile: true,
      pill: '512×512 PNG',
      head: '@your-handle',
      sub: 'Discord · Slack · X · GitHub',
      title: 'Profile & Bot Avatars',
      tag: 'PNG Export',
      desc: 'Use the transparent PNG anywhere that only takes a static image — chat profiles, Slack bots, or custom GPT icons.'
    }
  ]

  return (
    <div className="pg-wrap">
      <header className="pg-nav">
        <div className="pg-brand">
          <Botling dna={canonicalDna} size={60} mood="idle" />
          <span className="pg-brand-title">Botlings</span>
          <span className="pg-badge">v0.2 · pure SVG · 0 WebGL</span>
        </div>
        <nav className="pg-nav-links">
          <a href="#use-cases">Use Cases</a>
          <a href="#gallery">Adopt</a>
          <a href="#moods">Moods</a>
          <a href="#embed">Embed</a>
          {botport.nav}
        </nav>
      </header>

      <section id="builder" aria-label="Botling builder">
        <BotlingStudio
          value={canonicalDna}
          name={botlingName}
          onChange={changeDna}
          onNameChange={changeName}
          showDnaBar={false}
          exploded={exploded}
          lightX={lightX}
          lightY={lightY}
          footerSlot={
            <div className="pg-inspector-inline">
              <div className="pg-toggles">
                <button type="button" className={`pg-chip-btn${exploded ? ' active' : ''}`} onClick={() => setExploded(v => !v)}>
                  <Layers size={14} />
                  {exploded ? 'Collapse SVG Layers' : 'Show me the SVG (Explode)'}
                </button>
                <button
                  type="button"
                  className={`pg-chip-btn${lightAngle !== null ? ' active' : ''}`}
                  onClick={() => setLightAngle(p => (p === null ? -135 : null))}
                >
                  <Sun size={14} />
                  {lightAngle !== null ? 'Reset 3D Light' : '3D Light Source'}
                </button>
                {lightAngle !== null && (
                  <label className="pg-light-pad">
                    <span>Angle</span>
                    <input type="range" min={-180} max={180} value={lightAngle} onChange={e => setLightAngle(Number(e.target.value))} />
                    <span>{lightAngle}°</span>
                  </label>
                )}
              </div>
              {botport.footer}
              <span className="pg-stat">
                {svgMetrics.nodes} SVG nodes · {svgMetrics.kb} kB raw SVG{copiedMsg ? ` · ${copiedMsg}` : ''}
              </span>
            </div>
          }
        />
      </section>

      {botport.surface}
      <section id="use-cases" className="pg-section">
        <div className="pg-sec-head">
          <div>
            <h2 className="pg-sec-title">Where Your Botling Can Live</h2>
            <p className="pg-sec-sub">
              Everything you tweak above updates these mockups live — embed interactively in your own site or software, or export SVG/PNG anywhere images are supported.
            </p>
          </div>
        </div>
        <div className="pg-use-grid">
          {useCases.map(c => (
            <div className="pg-use-card" key={c.title}>
              <div className={`pg-use-mock ${c.cls}`}>
                {c.profile ? (
                  <div className="pg-mock-avatar">
                    <Botling dna={canonicalDna} size={98} mood={c.mood} />
                    <span className="pg-online-dot" aria-hidden="true" />
                  </div>
                ) : (
                  <Botling dna={canonicalDna} size={110} mood={c.mood} />
                )}
                <div className="pg-mock-copy">
                  <span className={`pg-mock-pill${c.pulse ? ' pg-pill-pulse' : ''}`}>{c.pill}</span>
                  <strong>{c.head}</strong>
                  <span>{c.sub}</span>
                </div>
              </div>
              <div className="pg-use-meta">
                <div className="pg-use-head">
                  <h3>{c.title}</h3>
                  <span className="pg-use-tag">{c.tag}</span>
                </div>
                <p>{c.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <BotlingDnaBar
          dna={canonicalDna}
          name={botlingName}
          onDnaChange={changeDna}
          toast={shareMsg}
          extraExportActions={({ dna: curDna, name, svg }) => (
            <>
              <button type="button" className="bs-btn" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${name || 'botling'}.svg`)}>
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
                onClick={() => void copyWithFeedback(`${window.location.origin}${window.location.pathname}?dna=${encodeURIComponent(curDna)}`, 'Copied share link!', 'share')}
              >
                <Link2 size={13} /> Share
              </button>
            </>
          )}
        />
      </section>

      <div className="pg-two-col">
        <HandleLookup
          initialHandle={initialState.handle}
          onEdit={next => {
            changeDna(next)
            document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' })
          }}
        />
        <LoginBuddy dna={canonicalDna} />
      </div>

      <AdoptionWall
        onAdopt={(nextDna, nextName) => {
          setDna(nextDna)
          if (boot.mode === 'off') setBotlingName(nextName)
          notify(nextDna,botlingName)
        }}
      />

      <div className="pg-two-col">
        <section id="moods" className="pg-section">
          <div className="pg-sec-head">
            <div>
              <h2 className="pg-sec-title">Live Moods &amp; Reactions</h2>
              <p className="pg-sec-sub">Switch states with a single prop when your app or assistant is idle, thinking, working, or celebrating.</p>
            </div>
          </div>
          <div className="pg-shy-card">
            <Botling dna={canonicalDna} size={216} mood={demoMood} shy={demoShy} sleepOnTabBlur />
            <div className="pg-toggles" style={{ flexWrap: 'wrap' }}>
              {MOOD_ITEMS.map(([id, label]) => {
                const isShy = id === 'shy'
                const active = isShy ? demoShy : !demoShy && demoMood === id
                return (
                  <button
                    key={id}
                    type="button"
                    className={`pg-chip-btn${active ? ' active' : ''}`}
                    onClick={() => {
                      if (isShy) {
                        setDemoShy(true)
                      } else {
                        setDemoShy(false)
                        setDemoMood(id)
                      }
                    }}
                  >
                    {label}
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
              <p className="pg-sec-sub">Paste one snippet into React, plain HTML, or server-rendered SVG.</p>
            </div>
            <div className="pg-toggles">
              {CODE_TABS.map(([id, lbl]) => (
                <button key={id} type="button" className={`pg-chip-btn${codeTab === id ? ' active' : ''}`} onClick={() => setCodeTab(id)}>
                  {lbl}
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
