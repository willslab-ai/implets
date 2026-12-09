import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Implet } from '@implets/react'
import {
  editable,
  mrz,
  renderSignature,
  renderCrest,
  cardFilename,
  covers,
  downloadFile,
  exportShareCardPng,
  layoutShareCard,
  mountPassport,
  paintShareCard,
  papers,
  renderPassportMiniCover,
  renderPassportCover,
  renderDraftBio,
  sharePreparedFile,
  signatures,
  type BioData,
  type PassportPublic,
  type BookletOptions,
  type CoverStyle,
  type Fields,
  type Styles
} from '@implets/passport'

export const labels: Record<string, string> = {
  coverStyle: 'Cover',
  pageStyle: 'Interior',
  signatureStyle: 'Signature',
  dna: 'Look',
  displayName: 'Name',
  obsidian: 'Obsidian',
  'navy-gold': 'Midnight',
  'emerald-gold': 'Emerald',
  'arctic-slate': 'Arctic',
  cream: 'Cream',
  ice: 'Ice',
  clean: 'Clean',
  diplomat: 'Diplomat',
  flourish: 'High Art',
  scribble: 'Scribble',
  doodle: 'Doodle'
}
export function Mini({ cover, width }: { cover: CoverStyle; width: number }) {
  return <span aria-hidden dangerouslySetInnerHTML={{ __html: renderPassportMiniCover(cover, width) }} />
}
export function Modal({
  children,
  onClose,
  label,
  opener,
  wide = false,
  locked = false
}: {
  children: ReactNode
  opener: HTMLElement | null
  onClose: () => void
  label: string
  wide?: boolean
  locked?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!,
      previous = opener ?? (document.activeElement as HTMLElement | null)
    el.showModal()
    const callsign = el.querySelector<HTMLInputElement>('input[name="callsign"]')
    callsign?.focus()
    const vp = window.visualViewport
    const size = () => {
      if (!vp) return
      el.style.setProperty('--visual-top', vp.offsetTop + 'px')
      el.style.setProperty('--visual-height', vp.height + 'px')
      if (document.activeElement === callsign && vp.height < innerHeight * 0.85) {
        el.querySelector('details')?.removeAttribute('open')
        callsign?.scrollIntoView({ block: 'nearest' })
      }
    }
    size()
    vp?.addEventListener('resize', size)
    vp?.addEventListener('scroll', size)
    return () => {
      vp?.removeEventListener('resize', size)
      vp?.removeEventListener('scroll', size)
      el.close()
      ;(previous?.isConnected ? previous : document.querySelector<HTMLElement>('.bpchip'))?.focus({
        preventScroll: true
      })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={'pp-dialog' + (wide ? ' pp-wide' : '')}
      aria-label={label}
      onKeyDown={e => {
        if (e.key !== 'Tab') return
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'a[href],button,input,select,summary,textarea,[tabindex="0"]'
          )
        ).filter(
          el =>
            !el.matches(':disabled') &&
            el.getClientRects().length > 0 &&
            !el.closest('details:not([open]) > :not(summary)')
        )
        const first = controls[0],
          last = controls.at(-1)
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }}
      onCancel={e => {
        e.preventDefault()
        if (!locked) onClose()
      }}
    >
      {children}
    </dialog>
  )
}
export function Book({ data, opts }: { data: PassportPublic; opts: BookletOptions }) {
  const ref = useRef<HTMLDivElement>(null),
    book = useRef<ReturnType<typeof mountPassport> | null>(null)
  const initial = useRef({ data, opts })
  useEffect(() => {
    book.current = mountPassport(ref.current!, initial.current.data, initial.current.opts)
    ref.current!.querySelector<HTMLElement>('.pp-reader')?.focus()
    return () => book.current?.destroy()
  }, [])
  useEffect(() => {
    book.current?.update(data, opts)
  }, [data, opts])
  return <div ref={ref} />
}
export function Card({ data, hosted, onCopyLink }: { data: PassportPublic; hosted: boolean; onCopyLink?: () => void }) {
  const [file, setFile] = useState<File | null>(null),
    [url, setUrl] = useState(''),
    [error, setError] = useState('')
  useEffect(() => {
    let active = true,
      uri = ''
    setFile(null)
    setUrl('')
    setError('')
    void exportShareCardPng(data, hosted).then(result => {
      if (!active) return
      if (!result.ok) {
        setError(result.message)
        return
      }
      const f = new File([result.value], cardFilename(data.displayName), { type: 'image/png' })
      uri = URL.createObjectURL(f)
      setUrl(uri)
      setFile(f)
    })
    return () => {
      active = false
      if (uri) URL.revokeObjectURL(uri)
    }
  }, [data, hosted])
  return (
    <div className="pp-card">
      {url ? (
        <img src={url} alt={data.displayName + ' Passport share card'} />
      ) : (
        <p role="status">{error || 'Preparing card…'}</p>
      )}
      <div>
        <button className="btn" disabled={!file} onClick={() => file && downloadFile(file, file.name)}>
          Download PNG
        </button>
        <button className="btn" disabled={!file} onClick={() => file && void sharePreparedFile(file)}>
          Share card
        </button>
        {onCopyLink && (
          <button className="btn" onClick={onCopyLink}>
            Copy public link
          </button>
        )}
      </div>
    </div>
  )
}
function CardPreview({ bio }: { bio: BioData }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const scratch = document.createElement('canvas')
    let active = true
    // One temporary, valid layout identity supplies geometry. Replace every printed placeholder before painting.
    const ops = layoutShareCard({
      ...bio,
      v: 1,
      pid: bio.pid || '0000000000',
      displayName: bio.displayName.length >= 2 ? bio.displayName : 'Implet'
    })
    if (!bio.pid)
      for (const op of ops) {
        if (op.kind === 'mrzStrip') op.lines = mrz(bio)
        if (op.kind === 'callsign') {
          op.tag = '· ···'
          op.name = bio.displayName.toUpperCase()
        }
        if (op.kind === 'text' && op.text === 'IP-0000-0000') op.text = 'IP-····-····'
        if (op.kind === 'text' && op.text.includes('01 JAN 70')) op.text = 'ON ISSUE · R01'
        if (op.kind === 'issuedSeal') op.date = 'ON ISSUE'
      }
    void paintShareCard(ops, scratch).then(result => {
      if (active && result.ok) ref.current?.getContext('2d')?.drawImage(scratch, 0, 0)
    })
    return () => {
      active = false
    }
  }, [bio])
  return <canvas ref={ref} width={1080} height={1350} aria-label="Share card preview" />
}
export function Preview({ bio, mark }: { bio: BioData; mark?: string }) {
  const [tab, setTab] = useState('bio'),
    [mobile, setMobile] = useState(() => matchMedia('(max-width:640px)').matches)
  useEffect(() => {
    const m = matchMedia('(max-width:640px)'),
      change = () => setMobile(m.matches)
    m.addEventListener('change', change)
    return () => m.removeEventListener('change', change)
  }, [])
  const content = (
    <>
      <div className="seg">
        {['cover', 'bio', 'card'].map(t => (
          <button key={t} type="button" className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="prev-stage">
        {tab === 'card' ? (
          <CardPreview bio={bio} />
        ) : (
          <div
            className="pp-preview-art"
            dangerouslySetInnerHTML={{
              __html: tab === 'cover' ? renderPassportCover(bio.coverStyle) : renderDraftBio(bio)
            }}
          />
        )}
        {mark && tab === 'bio' && <strong className="issued-stamp">{mark}</strong>}
      </div>
    </>
  )
  return (
    <div className="sh-prev tray">
      {mobile ? (
        <details>
          <summary>Preview · {bio.displayName || 'Passport'}</summary>
          {content}
        </details>
      ) : (
        content
      )}
    </div>
  )
}
export function Pickers({ fields, onChange }: { fields: Fields; onChange: (value: Fields) => void }) {
  const sets = [
    ['coverStyle', covers, 'covers', 'cv'],
    ['pageStyle', papers, 'pages', 'pg'],
    ['signatureStyle', signatures, 'sigs', 'sg']
  ] as const
  return (
    <>
      {sets.map(([k, items, cls, prefix]) => (
        <div key={k}>
          <div className="fl">{labels[k]}</div>
          <div className="opt-tray tray">
            <div className={cls}>
              {items.map(v => (
                <button
                  type="button"
                  aria-label={labels[k] + ' ' + labels[v]}
                  aria-pressed={fields[k] === v}
                  key={v}
                  className={prefix + '-btn' + (fields[k] === v ? ' on' : '')}
                  onClick={() => onChange({ ...fields, [k]: v })}
                >
                  {k === 'coverStyle' ? (
                    <span className={`mini cv-${v}`}>
                      <span dangerouslySetInnerHTML={{ __html: renderCrest(v as CoverStyle) }} />
                      <b className="foil">PASSPORT</b>
                    </span>
                  ) : k === 'pageStyle' ? (
                    <div className={'sw paper ip-' + v} />
                  ) : (
                    <div
                      className={'pv paper ip-' + fields.pageStyle}
                      dangerouslySetInnerHTML={{
                        __html: renderSignature(v as Styles['signatureStyle'], fields.displayName, 0.63)
                      }}
                    />
                  )}
                  <span>{labels[v]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </>
  )
}
export function Diff({ from, to }: { from: Fields; to: Fields }) {
  const changes = editable.filter(k => to[k] !== from[k])
  return changes.length ? (
    <div className="diff">
      {changes.map(k =>
        k === 'dna' ? (
          <div className="ba" key={k}>
            <figure>
              <Implet dna={from.dna} size={44} />
              Saved look
            </figure>{' '}
            →{' '}
            <figure>
              <Implet dna={to.dna} size={44} />
              Proposed look
            </figure>
          </div>
        ) : (
          <div key={k}>
            {labels[k]}: {from[k]} → {to[k]}
          </div>
        )
      )}
    </div>
  ) : null
}
