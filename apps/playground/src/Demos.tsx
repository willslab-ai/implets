import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { botlingFromSeed, CUTE_BOTLING_NAMES, encodeBotlingDna } from '@botlings/core'
import { Botling } from '@botlings/react'

export const normalizeHandle = (value: string) => value.trim().replace(/^@+/, '').toLowerCase()

export function HandleLookup({ initialHandle, onEdit }: { initialHandle: string; onEdit: (dna: string) => void }) {
  const [value, setValue] = useState(initialHandle)
  const [status, setStatus] = useState('')
  const handle = normalizeHandle(value)
  const dna = handle ? encodeBotlingDna(botlingFromSeed(handle)) : ''

  async function share() {
    const url = new URL(location.pathname, location.origin)
    url.searchParams.set('u', handle)
    try {
      await navigator.clipboard.writeText(url.href)
      setStatus('Link copied')
    } catch {
      setStatus(url.href)
    }
  }

  return (
    <section className="pg-section" id="handle">
      <h2 className="pg-sec-title">What's Your Botling?</h2>
      <p className="pg-sec-sub">
        Type any name or handle to generate its unique Botling — the same handle always creates the exact same character, ready to edit or share.
      </p>
      <div className="pg-demo-row">
        {dna ? <Botling dna={dna} size={176} /> : <span className="pg-handle-placeholder" aria-hidden="true">@</span>}
        <label className="pg-field">
          Username or handle
          <input
            value={value}
            placeholder="@octocat"
            autoCapitalize="none"
            spellCheck={false}
            onChange={e => {
              setValue(e.target.value)
              setStatus('')
            }}
          />
        </label>
      </div>
      <div className="pg-toggles">
        <button className="pg-chip-btn" disabled={!dna} onClick={() => onEdit(dna)}>
          Edit in Builder
        </button>
        <button className="pg-chip-btn" disabled={!dna} onClick={() => void share()}>
          Copy Share Link
        </button>
      </div>
      <span role="status">{status}</span>
    </section>
  )
}

export function LoginBuddy({ dna }: { dna: string }) {
  const [field, setField] = useState('')
  const caret = useRef<HTMLSpanElement>(null)
  const measure = useRef<HTMLSpanElement>(null)

  function track(input: HTMLInputElement) {
    if (!caret.current || !measure.current) return
    measure.current.textContent = input.value.slice(0, input.selectionStart ?? input.value.length)
    caret.current.style.left = `${Math.min(input.clientWidth - 8, Math.max(8, 10 + measure.current.offsetWidth - input.scrollLeft))}px`
  }

  return (
    <section className="pg-section" id="login-buddy">
      <h2 className="pg-sec-title">Shy Login Buddy</h2>
      <p className="pg-sec-sub">Try a made-up email and password. Watch where your buddy looks.</p>
      <div className="pg-demo-row">
        <Botling dna={dna} size={186} lookAt={field === 'email' ? caret : null} shy={field === 'password'} sleepOnTabBlur />
        <div className="pg-fields">
          <label className="pg-field">
            Demo email
            <span className="pg-email-track">
              <input
                inputMode="email"
                placeholder="Type a sample address"
                autoComplete="off"
                spellCheck={false}
                onFocus={e => {
                  setField('email')
                  track(e.currentTarget)
                }}
                onBlur={() => setField('')}
                onSelect={e => track(e.currentTarget)}
                onInput={e => track(e.currentTarget)}
                onScroll={e => track(e.currentTarget)}
              />
              <span aria-hidden="true" ref={measure} className="pg-text-measure" />
              <span aria-hidden="true" ref={caret} className="pg-caret-target" />
            </span>
          </label>
          <label className="pg-field">
            Demo password
            <input
              type="password"
              placeholder="Try a few characters"
              autoComplete="new-password"
              onFocus={() => setField('password')}
              onBlur={() => setField('')}
            />
          </label>
        </div>
      </div>
    </section>
  )
}

const shelf = CUTE_BOTLING_NAMES.slice(0, 12).map(name => ({ name, dna: encodeBotlingDna(botlingFromSeed(name)) }))
type Point = { x: number; y: number }

export function AdoptionWall({ onAdopt }: { onAdopt: (dna: string, name: string) => void }) {
  const [adopted, setAdopted] = useState<number | null>(null)
  const [drag, setDrag] = useState<{ index: number; start: Point; point: Point } | null>(null)
  const [reaction, setReaction] = useState<Point | null>(null)
  const wall = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function adopt(index: number, point: Point) {
    clearTimeout(timer.current)
    setAdopted(index)
    setReaction(point)
    onAdopt(shelf[index].dna, shelf[index].name)
    timer.current = window.setTimeout(() => setReaction(null), 1100)
  }

  function release(e: PointerEvent<HTMLButtonElement>) {
    if (!drag || !wall.current) return
    const r = wall.current.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      adopt(drag.index, { x: e.clientX, y: e.clientY })
    }
    setDrag(null)
  }

  return (
    <section id="gallery" className="pg-section">
      <h2 className="pg-sec-title">Adoption Wall</h2>
      <p className="pg-sec-sub">Pick a Botling or drag one off the shelf to adopt it in the builder.</p>
      <div ref={wall} className="pg-crowd-grid pg-shelf">
        {shelf.map((item, i) =>
          i === adopted ? (
            <div className="pg-vacancy" key={item.name}>
              Adopted
            </div>
          ) : (
            <button
              key={item.name}
              type="button"
              className="pg-crowd-cell"
              aria-label={`Adopt ${item.name}`}
              onPointerDown={e => {
                if (!e.isPrimary || e.button !== 0) return
                e.currentTarget.setPointerCapture(e.pointerId)
                const pt = { x: e.clientX, y: e.clientY }
                setDrag({ index: i, point: pt, start: pt })
              }}
              onPointerMove={e => {
                if (drag?.index === i) setDrag({ ...drag, point: { x: e.clientX, y: e.clientY } })
              }}
              onPointerUp={release}
              onPointerCancel={() => setDrag(null)}
              onClick={e => {
                const r = e.currentTarget.getBoundingClientRect()
                adopt(i, { x: r.left + r.width / 2, y: r.top - r.height })
              }}
            >
              <span
                style={
                  drag?.index === i
                    ? { position: 'relative', zIndex: 2, transform: `translate(${drag.point.x - drag.start.x}px, ${drag.point.y - drag.start.y}px)` }
                    : undefined
                }
              >
                <Botling
                  dna={item.dna}
                  size={104}
                  waveDelayMs={(i % 6) * 30}
                  lookAt={drag?.index === i ? null : drag?.point ?? reaction}
                  mood={reaction && i === (adopted === 11 ? 10 : 11) ? 'wink' : undefined}
                />
              </span>
              <span>{item.name}</span>
            </button>
          )
        )}
      </div>
      <div role="status">{adopted !== null && <a href="#builder">{shelf[adopted].name} is in your builder ↑</a>}</div>
    </section>
  )
}
