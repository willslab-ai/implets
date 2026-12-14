import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  backupBlob,
  defaults,
  downloadFile,
  editable,
  hostLinks,
  hostedIntent,
  kindFor,
  localWrite,
  makeDraft,
  normalizeName,
  printedPid,
  readBackup,
  readLocal,
  resetCorrupt,
  revisionLabel,
  storageKey,
  tagOf,
  type BioData,
  type PassportPublic,
  type Fields,
  type Kind,
  type SaveReply,
  type Snapshot
} from '@implets/passport'
import { Book, Card, Diff, labels, Mini, Modal, Pickers, Preview, type PreviewTab } from './PassportViews'
import { consumeEdit, type Bootstrap } from './passport-session'
import '@implets/passport/passport.css'
import './passport.css'

type Panel = 'sheet' | 'book' | 'card' | 'success' | 'recovery' | null
type Conflict = { current: Snapshot | null; original: Snapshot | null }
const fieldsOf = (data: Fields): Fields => ({
  displayName: data.displayName,
  dna: data.dna,
  coverStyle: data.coverStyle,
  pageStyle: data.pageStyle,
  signatureStyle: data.signatureStyle
})
const backup = (p: PassportPublic) => downloadFile(backupBlob(p), p.displayName.toLowerCase() + '.passport.json')
export function usePassport(
  boot: Bootstrap,
  dna: string,
  name: string,
  restore: (dna: string, name: string) => void
) {
  const enabled = boot.mode === 'standalone' || boot.mode === 'hosted',
    host = boot.host
  const [saved, setSaved] = useState(boot.saved),
    [local, setLocal] = useState(boot.local),
    [menu, setMenu] = useState(false)
  const [panel, setPanel] = useState<Panel>(null),
    [base, setBase] = useState<Snapshot | null>(saved)
  const [draft, setDraft] = useState<Fields>({ ...defaults, dna, displayName: name }),
    [previewTab, setPreviewTab] = useState<PreviewTab>('bio'),
    [facsimile, setFacsimile] = useState<PassportPublic | null>(null)
  const [msg, setMsg] = useState(''),
    [phase, setPhase] = useState(''),
    [mark, setMark] = useState<Kind>('issue')
  const pendingConflict = useRef<Conflict | null>(null)
  const [conflict, setConflict] = useState<Conflict | null>(null),
    [picks, setPicks] = useState<string[]>([])
  const [evicted, setEvicted] = useState(false),
    [reset, setReset] = useState(false)
  const [recoveryBackup, setRecoveryBackup] = useState<PassportPublic | null>(null)
  const [keepState, setKeepState] = useState<'idle' | 'busy' | 'saved' | 'unavailable'>('idle')
  const [showSignIn, setShowSignIn] = useState(false)
  useEffect(() => {
    if (panel !== 'sheet' || !host?.keep) return
    let active = true
    Promise.resolve().then(() => host.keep?.signInAvailable?.() ?? true)
      .then(value => { if (active) setShowSignIn(value) }, () => { if (active) setShowSignIn(false) })
    return () => { active = false }
  }, [panel, host])
  const [keepNote, setKeepNote] = useState('')
  const showKeep = panel === 'success' && mark === 'issue' && host?.keep && (keepState !== 'idle' || host.keep.available())
  async function keepPassport() {
    if (!host?.keep || keepState === 'busy') return
    setKeepState('busy')
    setKeepNote('')
    try {
      const result = await host.keep.run()
      setKeepState(result === 'already' ? 'saved' : result === 'cancelled' ? 'idle' : result)
    } catch (e) {
      setKeepNote(e instanceof Error && e.message === 'Tap again' ? 'Tap again' : 'Try again.')
      setKeepState('idle')
    }
  }
  const [incoming, setIncoming] = useState<PassportPublic | null>(null)
  const intent = useRef<ReturnType<typeof hostedIntent> | null>(null),
    busy = useRef(false)
  const opener = useRef<HTMLElement | null>(null)
  const file = useRef<HTMLInputElement>(null),
    importBase = useRef<Snapshot | null>(null)
  const changed = !!saved && (saved.passport.dna !== dna || saved.passport.displayName !== normalizeName(name))
  const cover = saved?.passport.coverStyle ?? defaults.coverStyle
  const writable = !!host || boot.canWrite
  const visible = facsimile ?? saved?.passport,
    locked = !!phase
  const state = useRef({ saved, base, panel, changed, draft, restore })
  state.current = { saved, base, panel, changed, draft, restore }
  function apply(next: Snapshot | null) {
    setSaved(next)
    if (next) restore(next.passport.dna, next.passport.displayName)
  }
  function open(trigger?: HTMLElement) {
    if (!enabled || busy.current) return
    opener.current = trigger ?? document.querySelector('.pp-btn')
    setMenu(false)
    setFacsimile(null)
    setRecoveryBackup(null)
    setMsg(pendingConflict.current ? 'This Passport changed in another tab or device' : '')
    setConflict(pendingConflict.current)
    setPicks([])
    setIncoming(null)
    if (!host && local.state !== 'ready') {
      setPanel('recovery')
      return
    }
    setBase(saved)
    setDraft(fieldsOf({ ...defaults, ...saved?.passport, dna, displayName: name.slice(0, 14) }))
    setPreviewTab('bio')
    setPanel('sheet')
  }
  useEffect(() => {
    consumeEdit()
    if (boot.edit && enabled) open()
    return () => intent.current?.dispose()
  }, [])
  useEffect(() => {
    if (!enabled) return
    if (host) return
    const listen = (e: StorageEvent) => {
      if (e.key !== storageKey && e.key !== null) return
      const next = readLocal(window),
        s = state.current
      setLocal(next)
      if (next.state !== 'ready') {
        setMsg('The stored Passport needs recovery.')
        return
      }
      if (!next.saved && s.saved) {
        setEvicted(true)
        setMsg(
          'The saved entry disappeared. It may have been evicted. Restore a backup or explicitly issue a new Passport.'
        )
      }
      const dirty = s.panel === 'sheet' && (s.base === null || kindFor(s.base, s.draft) !== null)
      if (dirty || (s.changed && !s.panel) || pendingConflict.current) {
        const mismatch = {
          current: next.saved,
          original: pendingConflict.current?.original ?? (dirty ? s.base : s.saved)
        }
        pendingConflict.current = mismatch
        if (s.panel === 'sheet') {
          setConflict(mismatch)
          setPicks([])
        }
        setMsg('This Passport changed in another tab or device')
        return
      } else {
        if (next.saved) s.restore(next.saved.passport.dna, next.saved.passport.displayName)
        setBase(next.saved)
        if (s.panel === 'sheet' && next.saved) setDraft(fieldsOf(next.saved.passport))
      }
      setSaved(next.saved)
    }
    window.addEventListener('storage', listen)
    return () => window.removeEventListener('storage', listen)
  }, [enabled, host])
  function close() {
    if (busy.current) return
    setPanel(null)
    setMsg('')
    setReset(false)
    setIncoming(null)
    setFacsimile(null)
    setConflict(null)
  }
  function settled(reply: SaveReply, kind: Kind, origin: Panel, expected: Snapshot | null) {
    busy.current = false
    setPhase('')
    if (!reply.ok) {
      setPanel('sheet')
      setMsg(reply.error.code + ' · ' + reply.error.message)
      if (reply.error.code === 'conflict') {
        const mismatch = { current: reply.error.current ?? null, original: expected }
        pendingConflict.current = mismatch
        setConflict(mismatch)
        setPicks([])
      }
      if (!host) setLocal(readLocal(window))
      return
    }
    pendingConflict.current = null
    apply(reply.snapshot)
    setBase(reply.snapshot)
    setDraft(fieldsOf(reply.snapshot.passport))
    setMark(kind)
    setMsg(origin === 'book' ? 'Style saved' : '')
    setConflict(null)
    setKeepState('idle')
    setKeepNote('')
    setPanel(origin === 'book' ? 'book' : 'success')
    setEvicted(false)
    window.dispatchEvent(
      new CustomEvent('implets:passport-save', { detail: { passport: reply.snapshot.passport, reason: kind } })
    )
  }
  async function save(expected = base, proposed = draft, origin: Panel = 'sheet') {
    if (!writable || busy.current || conflict || evicted) return
    try {
      const d = makeDraft(expected, proposed)
      busy.current = true
      setPhase('saving')
      setMsg('')
      if (host) {
        intent.current = hostedIntent(host, expected, d, result =>
          typeof result === 'string' ? setPhase(result) : settled(result, d.kind, origin, expected)
        )
        await intent.current.send()
      } else
        settled(await localWrite(window, expected, { draft: d }, setRecoveryBackup), d.kind, origin, expected)
    } catch (e) {
      busy.current = false
      setPhase('')
      setMsg(e instanceof Error ? e.message : 'Save unavailable')
    }
  }
  function booklet() {
    if (!panel) opener.current = document.querySelector('.bpchip')
    setMenu(false)
    if (host && saved) {
      try {
        location.assign(hostLinks(host, saved.passport.pid, location.href).owner)
      } catch {
        setPanel('sheet')
        setMsg('Host integration error · invalid booklet destinations')
      }
    } else if (visible) setPanel('book')
  }
  async function copyLink() {
    try {
      if (host && saved)
        await navigator.clipboard.writeText(hostLinks(host, saved.passport.pid, location.href).publicUrl)
      setMsg('Public link copied')
    } catch {
      setMsg('Public link unavailable')
    }
  }
  async function install(p: PassportPublic) {
    if (busy.current) return
    busy.current = true
    setPhase('saving')
    const r = await localWrite(window, importBase.current, { imported: p })
    busy.current = false
    setPhase('')
    setIncoming(null)
    if (!r.ok) {
      setMsg(r.error.message)
      if (r.error.code === 'conflict') setSaved(r.error.current ?? null)
      return
    }
    pendingConflict.current = null
    apply(r.snapshot)
    setBase(r.snapshot)
    setDraft(fieldsOf(r.snapshot.passport))
    setEvicted(false)
    setPanel('book')
    setMsg('Backup restored')
  }
  async function importFile(f: File) {
    if (host) return
    try {
      const p = await readBackup(f)
      if (p.registeredAt !== 'SELF-ISSUED' || !writable) {
        setFacsimile(p)
        setPanel('book')
        setMsg(
          p.registeredAt === 'SELF-ISSUED'
            ? 'Read-only backup · saving is unavailable.'
            : 'Issued by ' + p.registeredAt + '. Open it there to edit.'
        )
        return
      }
      if (importBase.current) {
        setIncoming(p)
        setPanel('sheet')
      } else await install(p)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Invalid backup')
    }
  }
  function chooseFile() {
    if (host) return
    importBase.current = pendingConflict.current ? pendingConflict.current.current : saved
    file.current?.click()
  }
  const normal = { ...draft, displayName: normalizeName(draft.displayName) },
    kind = kindFor(base, normal)
  const bio: BioData = {
    pid: '',
    createdAt: 0,
    revision: 1,
    stampCount: 0,
    registeredAt: host?.registrar ?? 'SELF-ISSUED',
    registrarCode: host?.registrarCode,
    ...base?.passport,
    ...normal
  }
  const currentCover = panel === 'sheet' ? draft.coverStyle : cover
  const heading =
    panel === 'book'
      ? facsimile
        ? 'Unverified facsimile'
        : 'My Passport'
      : panel === 'card'
        ? 'Share Passport card'
        : panel === 'recovery'
          ? 'Recover Passport'
          : panel === 'success'
            ? mark === 'theme'
              ? 'Style saved'
              : mark === 'issue'
                ? (saved ? saved.passport.displayName + ' is ready!' : 'Passport issued')
                : 'Passport updated'
            : base
              ? 'Edit Passport'
              : 'Create Passport'
  const fieldKeys = conflict
    ? editable.filter(k => !conflict.original || conflict.original.passport[k] !== normal[k])
    : []
  const dirtyId = conflict?.original?.passport.pid !== conflict?.current?.passport.pid
  function reload(next: Snapshot | null) {
    pendingConflict.current = null
    apply(next)
    setBase(next)
    setDraft(fieldsOf(next?.passport ?? { ...defaults, dna, displayName: name }))
    setConflict(null)
    setMsg('')
  }
  const chooseBackup = () => {
    const state = readLocal(window)
    if (state.state === 'ready' && state.saved) backup(state.saved.passport)
    else setMsg('No readable standalone backup available')
  }
  const wrap = (child: React.ReactNode) => <div className="passport pp-studio">{child}</div>
  return {
    nav: enabled
      ? wrap(
          <div className="pp-anchor" onKeyDown={e => {
            if (e.key === 'Escape') {
              setMenu(false)
              e.currentTarget.querySelector('button')?.focus()
            }
          }} onBlur={e => {
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false)
          }}>
            <button
              type="button"
              aria-label="Passport options"
              aria-expanded={menu}
              className="bpchip"
              onClick={() => setMenu(!menu)}
            >
              <ChevronDown size={16} />
            </button>
            {menu && (
              <div className="menu">
                <button onClick={e => open(e.currentTarget)}>
                  {saved ? 'Edit Passport' : 'Create Passport'}
                </button>
                {saved && <button onClick={booklet}>Open my booklet</button>}
                {saved && changed && (
                  <button
                    onClick={() => {
                      restore(saved.passport.dna, saved.passport.displayName)
                      setMenu(false)
                    }}
                  >
                    Revert to saved look and name
                  </button>
                )}
                {saved && host && <button onClick={() => void copyLink()}>Copy public link</button>}
                {host ? (
                  <button onClick={chooseBackup}>Export standalone backup</button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        open()
                        chooseFile()
                      }}
                    >
                      Import a Passport file
                    </button>
                    {saved && <button onClick={() => backup(saved.passport)}>Download backup</button>}
                  </>
                )}
                {msg && !panel && <p role="status">{msg}</p>}
              </div>
            )}
          </div>
        )
      : null,
    action: enabled ? (
      wrap(
        <button className={'pp-btn' + (saved ? ' ghost' : '')} aria-label={saved ? 'Edit Passport' : 'Create Passport'} onClick={e => open(e.currentTarget)}>
          <Mini cover={cover} width={18} />
          Passport
          {changed && <span className="flag">LOOK CHANGED</span>}
        </button>
      )
    ) : boot.mode === 'error' ? (
      <span role="alert">Passport host integration error</span>
    ) : null,
    surface: enabled
      ? wrap(
          <>
            {!host && (
              <input
                ref={file}
                hidden
                type="file"
                accept=".json,application/json"
                onChange={e => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) void importFile(f)
                }}
              />
            )}
            {evicted && !panel && (
              <p role="alert">
                The saved Passport may have been evicted. Restore a backup or explicitly issue a new Passport.
              </p>
            )}
            {panel && (
              <Modal
                opener={opener.current}
                label={heading}
                onClose={close}
                locked={locked}
                wide={panel === 'book'}
              >
                <div className="sh-top">
                  <Mini cover={currentCover} width={30} />
                  <h3>{heading}</h3>
                  <button className="btn" onClick={close} disabled={locked} aria-label="Close Passport">
                    ×
                  </button>
                </div>
                {msg && (
                  <p role="status" className="pp-message">
                    {msg}
                  </p>
                )}
                {panel === 'recovery' ? (
                  <div className="sh-form">
                    <p>
                      {local.state === 'corrupt'
                        ? 'This Passport is unreadable. Download the raw file before resetting.'
                        : 'Browser storage is inaccessible. Saving is unavailable.'}
                    </p>
                    {local.state === 'unavailable' && (
                      <>
                        <button onClick={chooseFile}>View a backup file</button>
                        <button
                          onClick={() => {
                            setLocal(readLocal(window))
                            close()
                          }}
                        >
                          Retry storage
                        </button>
                      </>
                    )}
                    {local.state === 'corrupt' && (
                      <>
                        <button
                          onClick={() => {
                            downloadFile(new Blob([local.raw]), 'passport-recovery.json')
                            setReset(true)
                          }}
                        >
                          Download raw file
                        </button>
                        {reset && (
                          <button
                            onClick={async () => {
                              try {
                                await resetCorrupt(window, local.raw)
                                setLocal(readLocal(window))
                                setSaved(null)
                                setPanel(null)
                              } catch {
                                setMsg('Reset failed. Original bytes retained.')
                              }
                            }}
                          >
                            Confirm reset of unreadable Passport
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ) : panel === 'book' && visible ? (
                  <Book
                    data={visible}
                    opts={{
                      owner: !facsimile && writable,
                      studioHref: facsimile || !writable ? undefined : '?edit=passport#builder',
                      onShare: () => setPanel('card'),
                      onStyleChange: styles => {
                        if (!saved || busy.current) return
                        const proposed = { ...fieldsOf(saved.passport), ...styles }
                        setBase(saved)
                        setDraft(proposed)
                        void save(saved, proposed, 'book')
                      }
                    }}
                  />
                ) : panel === 'card' && visible ? (
                  <Card data={visible} hosted={!!host} onCopyLink={host ? () => void copyLink() : undefined} />
                ) : panel === 'success' && saved ? (
                  <div className="sh-body">
                    <Preview
                      key="saved-preview"
                      bio={saved.passport}
                      mark={mark === 'issue' ? 'ISSUED' : mark === 'update' ? 'AMENDED' : undefined}
                    />
                    <section className="sh-form acts" data-keep={showKeep || undefined}>
                      <strong>
                        {saved.passport.displayName} · {printedPid(saved.passport.pid)}
                      </strong>
                      {mark === 'issue' && (
                        <p>
                          {host
                            ? (host.next?.blurb ?? 'Your Implet now has an official identity on ' + host.registrar.toLowerCase() + '.')
                            : 'Your Passport lives in this browser. Save a backup so you never lose it.'}
                        </p>
                      )}
                      {host?.next ? (
                        <a className="btn pri" href={host.next.href}>
                          {host.next.label} →
                        </a>
                      ) : (
                        !host && (
                          <button className="btn pri" onClick={() => backup(saved.passport)}>
                            Download backup
                          </button>
                        )
                      )}
                      {showKeep && (keepState === 'unavailable'
                        ? <span role="status">Passkeys aren't available here</span>
                        : <button className="btn" disabled={keepState !== 'idle'} onClick={keepPassport}>
                            {keepState === 'saved' ? '✓ Saved with a passkey' : host.keep!.label}
                          </button>)}
                      {keepNote && <span role="status">{keepNote}</span>}
                      <button className={'btn' + (host && !host.next ? ' pri' : '')} onClick={booklet}>
                        {host && mark === 'issue' && (!showKeep || keepState === 'unavailable') ? 'See my Passport · save your key' : 'See my Passport'}
                      </button>
                      <div className="acts-row">
                        <button className="btn lnk" onClick={() => setPanel('card')}>
                          Share ↗
                        </button>
                        <button className="btn lnk" onClick={close}>
                          Close
                        </button>
                      </div>
                    </section>
                  </div>
                ) : (
                  <div className="sh-body">
                    <Preview bio={bio} tab={previewTab} onTabChange={setPreviewTab} />
                    <form
                      className="sh-form"
                      onSubmit={e => {
                        e.preventDefault()
                        if (!incoming && !locked && normal.displayName.length >= 2 && kind) void save()
                      }}
                    >
                      <label>
                        <span className="fl">Callsign · 2–14 characters</span>
                        <span className="inp">
                          <input
                            name="callsign"
                            maxLength={14}
                            value={draft.displayName}
                            disabled={locked || !!incoming}
                            onChange={e => setDraft({ ...draft, displayName: e.target.value })}
                          />
                          <span className="tg">· {tagOf(base?.passport.pid ?? '')}</span>
                        </span>
                      </label>
                      {!writable && (
                        <p>
                          Saving requires Web Locks or IndexedDB. You can still open your booklet and download a
                          backup.
                        </p>
                      )}
                      {normal.displayName.length < 2 && <span>Enter at least 2 characters.</span>}
                      <fieldset disabled={locked || !!incoming}>
                        <Pickers
                          fields={draft}
                          onChange={next => {
                            if (next.coverStyle !== draft.coverStyle && previewTab === 'bio') setPreviewTab('cover')
                            else if (
                              (next.pageStyle !== draft.pageStyle || next.signatureStyle !== draft.signatureStyle) &&
                              previewTab === 'cover'
                            )
                              setPreviewTab('bio')
                            setDraft(next)
                          }}
                        />
                      </fieldset>
                      <div>
                        <div className="fl">Registered at · locked</div>
                        <div className="inp locked">{bio.registeredAt}</div>
                      </div>
                      {base && <Diff from={base.passport} to={normal} />}
                      {!host && !locked && (
                        <button type="button" className="btn" onClick={chooseFile}>
                          Import a Passport file
                        </button>
                      )}
                      {host && !base && (
                        <a href={host.restoreHref} className="lnk">
                          {showSignIn ? 'Already have a Passport? Sign in →' : 'Already have a Passport? Pair or restore →'}
                        </a>
                      )}
                      {incoming && (
                        <div className="diff">
                          Replace the local identity with {incoming.displayName} · {incoming.pid}?
                          <button type="button" onClick={() => void install(incoming)}>
                            Confirm replacement
                          </button>
                          <button type="button" onClick={() => setIncoming(null)}>
                            Keep current identity
                          </button>
                        </div>
                      )}
                      {evicted && (
                        <button
                          type="button"
                          onClick={() => {
                            pendingConflict.current = null
                            setEvicted(false)
                            setBase(null)
                            setSaved(null)
                            setConflict(null)
                          }}
                        >
                          Issue a new Passport instead
                        </button>
                      )}
                      {conflict && (
                        <div className="diff">
                          <strong>This Passport changed in another tab or device</strong>
                          {conflict.current && (
                            <>
                              <p>
                                Saved · {conflict.current.passport.displayName} · {conflict.current.passport.pid}
                              </p>
                              <Diff from={conflict.current.passport} to={normal} />
                            </>
                          )}
                          <button type="button" onClick={() => reload(conflict.current)}>
                            {dirtyId ? 'Choose current identity' : 'Reload saved version'}
                          </button>
                          {!dirtyId && conflict.current && (
                            <>
                              {fieldKeys.map(k => (
                                <label key={k}>
                                  <input
                                    type="checkbox"
                                    checked={picks.includes(k)}
                                    onChange={e =>
                                      setPicks(e.target.checked ? [...picks, k] : picks.filter(v => v !== k))
                                    }
                                  />
                                  {labels[k]}
                                </label>
                              ))}
                              <button
                                type="button"
                                disabled={!picks.length}
                                onClick={() => {
                                  const now = conflict.current!
                                  pendingConflict.current = null
                                  setBase(now)
                                  setSaved(now)
                                  setDraft({
                                    ...fieldsOf(now.passport),
                                    ...Object.fromEntries(
                                      editable.filter(k => picks.includes(k)).map(k => [k, normal[k]])
                                    )
                                  })
                                  setConflict(null)
                                  setMsg('Review your changes before saving.')
                                }}
                              >
                                Review my changes
                              </button>
                            </>
                          )}
                        </div>
                      )}
                      {!host && msg && (recoveryBackup || saved) && (
                        <button type="button" onClick={() => backup(recoveryBackup ?? saved!.passport)}>
                          Download backup
                        </button>
                      )}
                      <div className="sh-act">
                        {phase === 'checking' || phase === 'retry' ? (
                          <>
                            <span>Checking whether your Passport was saved</span>
                            <button type="button" onClick={() => void intent.current?.check()}>
                              Check again
                            </button>
                            {phase === 'retry' && (
                              <button type="button" onClick={() => void intent.current?.send()}>
                                Retry identical save
                              </button>
                            )}
                          </>
                        ) : (
                          <button
                            className="btn pri"
                            disabled={
                              !writable ||
                              locked ||
                              !!conflict ||
                              !!incoming ||
                              evicted ||
                              !kind ||
                              normal.displayName.length < 2
                            }
                          >
                            {phase === 'saving'
                              ? 'Saving…'
                              : kind === 'issue'
                                ? 'Issue Passport'
                                : kind === 'theme'
                                  ? 'Save style · stays ' + revisionLabel(base!.passport.revision)
                                  : kind === 'update'
                                    ? 'Update Passport · ' +
                                      revisionLabel(base!.passport.revision) +
                                      ' → ' +
                                      revisionLabel(Math.min(9999, base!.passport.revision + 1))
                                    : 'No changes yet'}
                          </button>
                        )}
                        <button type="button" className="btn" disabled={locked} onClick={close}>
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </Modal>
            )}
          </>
        )
      : null
  }
}
