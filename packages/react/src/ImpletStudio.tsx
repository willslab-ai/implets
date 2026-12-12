import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, Crown, Dices, Eye, Glasses, Image, Lock, MoreHorizontal, Shapes, Shirt, Shuffle, Undo2, Unlock } from 'lucide-react'
import * as C from '@implets/core'
import type { ImpletConfig, ImpletSlot } from '@implets/core'
import { Implet, useSvgId } from './Implet.js'

type TabId = 'body' | 'eyes' | 'head' | 'face' | 'extras'
type BackdropId = 'soft' | 'light' | 'dark' | 'checker'
type ColorSlot = 'body' | ImpletSlot
type ExportActions = (ctx: { dna: string; config: ImpletConfig; name: string; svg: string }) => ReactNode

const TABS: readonly [TabId, string][] = [
  ['body', 'Body'],
  ['eyes', 'Eyes'],
  ['head', 'Head'],
  ['face', 'Face'],
  ['extras', 'Extras']
]

const TAB_ICONS = { body: Shapes, eyes: Eye, head: Crown, face: Glasses, extras: Shirt }

const BACKDROPS: readonly [BackdropId, string][] = [
  ['soft', 'Soft studio'],
  ['light', 'Light'],
  ['dark', 'Dark'],
  ['checker', 'Transparent grid']
]

type CollectionTab = Exclude<TabId, 'body' | 'eyes'>
const COLLECTIONS: Record<CollectionTab, [string, ImpletSlot[]][]> = {
  head: [['Hats', ['topper']], ['Hair', ['hair']], ['Features', ['feature']]],
  face: [['Glasses', ['glasses']], ['Facial hair', ['flair']], ['Cheeks', ['cheeks']]],
  extras: [['Neckwear', ['neck']], ['Jewelry', ['pendant', 'earrings']], ['Audio', ['audio']],
    ['Wings', ['wings']], ['Effects', ['effect']]]
}
const TITLES: Record<ColorSlot, string> = {
  body: 'Body', hair: 'Hair', topper: 'Hat', feature: 'Feature', glasses: 'Glasses',
  flair: 'Facial hair', cheeks: 'Cheeks', neck: 'Neckwear', pendant: 'Necklace',
  earrings: 'Earrings', audio: 'Audio', wings: 'Wings', effect: 'Effect'
}
const fields = (tab: CollectionTab) => COLLECTIONS[tab].flatMap(([, slots]) =>
  slots.flatMap(slot => [slot, `${slot}Color`, `${slot}Scale`] as const))
const LOCK_FIELDS: Record<TabId, readonly (keyof ImpletConfig)[]> = {
  body: ['variant', 'finish', 'color'], eyes: ['eyeSize', 'eyeShape'],
  head: [...fields('head'), 'hairWisdom'], face: [...fields('face'), 'glassesTint', 'flairWisdom'],
  extras: fields('extras')
}

const STUDIO_DEFAULT: ImpletConfig = {
  ...C.DEFAULT_IMPLET_CONFIG,
  eyeShape: 'round',
  topper: 'bow-hair',
  hair: 'bob', hairColor: 'espresso',
  glasses: 'cat',
  glassesColor: 'rose',
  pendant: 'pearls',
  earrings: 'earrings'
}

const checkColor = (hex: string) => (C.relativeLuminance(C.parseCssColor(hex)) < 0.32 ? '#ffffff' : '#141720')

const pickCuteName = (cur: string) => {
  const pool = C.CUTE_IMPLET_NAMES.filter(n => n.toLowerCase() !== cur.trim().toLowerCase())
  return pool[Math.floor(Math.random() * pool.length)] ?? 'Mochi'
}

function useToast() {
  const [toast, setToast] = useState('')
  const flash = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(prev => (prev === msg ? '' : prev)), 1600)
  }, [])
  return [toast, flash, setToast] as const
}

function SegControl<T extends string>({
  options,
  value,
  onSelect,
  disabled,
  ariaLabel,
  marked,
  style
}: {
  options: readonly [T, string][]
  value: T
  onSelect: (v: T) => void
  disabled?: boolean
  ariaLabel?: string
  marked?: readonly T[]
  style?: CSSProperties
}) {
  return (
    <div className="bs-seg" role={ariaLabel ? 'group' : undefined} aria-label={ariaLabel} style={style}>
      {options.map(([id, lbl]) => (
        <button
          key={id}
          type="button"
          disabled={disabled}
          aria-pressed={value === id}
          data-equipped={marked?.includes(id) || undefined}
          className={`bs-seg-btn${value === id ? ' active' : ''}`}
          onClick={() => onSelect(id)}
        >
          {lbl}
        </button>
      ))}
    </div>
  )
}

function TileGrid({
  items,
  activeId,
  onSelect
}: {
  items: Array<{ id: string; label: string; svg: string }>
  activeId: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="bs-tiles">
      {items.map(item => (
        <button
          key={item.id || 'none'}
          type="button"
          className={`bs-tile${activeId === item.id ? ' active' : ''}`}
          aria-label={item.label}
          aria-pressed={activeId === item.id}
          onClick={() => onSelect(item.id)}
        >
          {activeId === item.id && <Check className="bs-check" size={16} aria-hidden />}
          <span aria-hidden dangerouslySetInnerHTML={{ __html: item.svg }} />
          <span className="bs-tile-lbl">{item.label}</span>
        </button>
      ))}
    </div>
  )
}

export interface ImpletDnaBarProps {
  /** Current Implet DNA string (`v2:...`). */
  dna: string
  /** Optional pre-resolved Implet config matching `dna`. */
  config?: ImpletConfig
  /** Optional Implet display name passed to `extraExportActions`. */
  name?: string
  /** Called when a valid DNA string is pasted/entered into the DNA input. */
  onDnaChange?: (nextDna: string, nextConfig: ImpletConfig) => void
  /** Optional custom actions rendered in the DNA bar (e.g. Download PNG, Share Link). */
  extraExportActions?: ExportActions
  /** Optional external status toast message. */
  toast?: string
  className?: string
}

export function ImpletDnaBar({
  dna,
  config,
  name = '',
  onDnaChange,
  extraExportActions,
  toast: externalToast = '',
  className
}: ImpletDnaBarProps) {
  const [dnaDraft, setDnaDraft] = useState('')
  const [dnaFocused, setDnaFocused] = useState(false)
  const [localToast, flashToast, setLocalToast] = useToast()
  const barUid = useSvgId('db')

  const resolvedConfig = useMemo(() => config ?? C.resolveImpletInput(dna), [config, dna])
  const displayDna = dna || C.encodeImpletDna(resolvedConfig)
  const staticExportSvg = useMemo(
    () => C.renderImpletSvg(resolvedConfig, { size: 256, animated: false, idPrefix: `${barUid}-exp` }),
    [resolvedConfig, barUid]
  )

  useEffect(() => {
    if (externalToast) setLocalToast('')
  }, [externalToast, setLocalToast])

  const copyText = useCallback(
    async (text: string, okMsg: string) => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
        await navigator.clipboard.writeText(text)
        flashToast(okMsg)
      } catch {
        flashToast('Copy failed — copy manually')
      }
    },
    [flashToast]
  )

  const shownToast = localToast || externalToast
  return (
    <div className={['bs-dna-bar', className].filter(Boolean).join(' ')}>
      <span className="bs-dna-tag">DNA</span>
      <input
        className="bs-dna-input"
        aria-label="Implet DNA string"
        value={dnaFocused ? dnaDraft : displayDna}
        onFocus={() => {
          setDnaFocused(true)
          setDnaDraft(displayDna)
        }}
        onChange={e => setDnaDraft(e.target.value)}
        onBlur={() => {
          setDnaFocused(false)
          if (dnaDraft.trim() === displayDna) return
          const parsed = C.parseImpletDna(dnaDraft)
          if (parsed) {
            onDnaChange?.(C.encodeImpletDna(parsed), parsed)
            flashToast('Loaded Implet DNA')
          }
        }}
        onKeyDown={e => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
      />
      <button type="button" className="bs-btn" onClick={() => void copyText(displayDna, 'Copied Implet DNA!')}>
        Copy DNA
      </button>
      <button type="button" className="bs-btn primary" onClick={() => void copyText(staticExportSvg, 'Copied standalone SVG!')}>
        Copy SVG
      </button>
      {extraExportActions?.({ dna: displayDna, config: resolvedConfig, name, svg: staticExportSvg })}
      {shownToast && (
        <span role="status" aria-live="polite" style={{ fontSize: 11, color: '#60a5fa', fontWeight: 600 }}>
          {shownToast}
        </span>
      )}
    </div>
  )
}

export interface ImpletStudioProps {
  /** Controlled DNA string (`v2:...`). */
  value?: string
  /** Initial DNA string for uncontrolled usage. */
  defaultValue?: string
  /** Controlled Implet display name. */
  name?: string
  /** Initial display name for uncontrolled usage. */
  defaultName?: string
  /** Called whenever the Implet config changes. */
  onChange?: (dna: string, config: ImpletConfig) => void
  /** Called whenever the Implet display name changes. */
  onNameChange?: (name: string) => void
  /** Show the built-in DNA & export footer bar (default: true). */
  showDnaBar?: boolean
  /** Stage Implet diameter in pixels (default: 436). */
  stageSize?: number
  /** Show the viewport name input & dice button (default: true). */
  showNameInput?: boolean
  /** Optional extra export actions rendered inside the DNA bar. */
  extraExportActions?: ExportActions
  /** Optional custom footer slot below the studio grid. */
  footerSlot?: ReactNode
  /** Optional content pinned to the top center of the stage, for a host's primary call to action. */
  stageSlot?: ReactNode
  /** Spread SVG layers apart in mid-air while keeping live gaze active. */
  exploded?: boolean
  /** Custom 3D key-light X/Y offset in [-1..1]. */
  lightX?: number
  lightY?: number
  className?: string
}

function SizeSlider({
  steps,
  value,
  defaultIdx,
  tags,
  disabled,
  ariaLabel,
  onCommitStart,
  onChange
}: {
  steps: readonly number[]
  value: number
  defaultIdx: number
  tags?: readonly string[]
  disabled?: boolean
  ariaLabel: string
  onCommitStart: () => void
  onChange: (next: number) => void
}) {
  const idx = C.nearestStepIndex(value, steps)
  const fmt = (i: number) => (tags ? tags[i] : `${Math.round(steps[i] * 100)}%`)
  const pushedRef = useRef(false)

  return (
    <div className="bs-slider">
      <span className="bs-slider-end">{fmt(0)}</span>
      <div className="bs-slider-track-wrap">
        <div className="bs-slider-track">
          <div className="bs-slider-fill" style={{ width: `${(idx / Math.max(1, steps.length - 1)) * 100}%` }} />
        </div>
        <input
          type="range"
          className="bs-slider-range"
          min={0}
          max={steps.length - 1}
          step={1}
          value={idx}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-valuetext={fmt(idx)}
          onPointerDown={() => {
            pushedRef.current = false
          }}
          onChange={e => {
            if (!pushedRef.current) {
              onCommitStart()
              pushedRef.current = true
            }
            onChange(steps[Number(e.target.value)] ?? steps[defaultIdx])
          }}
        />
      </div>
      <span className="bs-slider-end">{fmt(steps.length - 1)}</span>
      <button
        type="button"
        className={`bs-slider-badge${idx !== defaultIdx ? ' modified' : ''}`}
        disabled={disabled}
        title={`Chosen size (click to reset to ${fmt(defaultIdx)})`}
        onClick={() => {
          if (idx !== defaultIdx) {
            onCommitStart()
            onChange(steps[defaultIdx])
          }
        }}
      >
        {fmt(idx)}
      </button>
    </div>
  )
}

export function ImpletStudio({
  value,
  defaultValue,
  name: controlledName,
  defaultName = 'Poppy',
  onChange,
  onNameChange,
  showDnaBar = true,
  stageSize = 436,
  showNameInput = true,
  extraExportActions,
  footerSlot,
  stageSlot,
  exploded = false,
  lightX,
  lightY,
  className
}: ImpletStudioProps) {
  const initialConfig = useMemo<ImpletConfig>(() => C.parseImpletDna(value ?? defaultValue) ?? STUDIO_DEFAULT, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [config, setConfig] = useState<ImpletConfig>(initialConfig)
  const [internalName, setInternalName] = useState(defaultName)
  const name = controlledName !== undefined ? controlledName : internalName
  const setName = (next: string) => {
    if (controlledName === undefined) setInternalName(next)
    onNameChange?.(next)
  }

  const [tab, setTab] = useState<TabId>('body')
  const [filters, setFilters] = useState<Partial<Record<CollectionTab, string>>>({})
  const [backdrop, setBackdrop] = useState<BackdropId>('soft')
  const [locks, setLocks] = useState<Record<TabId, boolean>>({ body: false, eyes: false, head: false, face: false, extras: false })
  const [openMenu, setOpenMenu] = useState(false)
  const [openBackdrop, setOpenBackdrop] = useState(false)
  const [openColorSlot, setOpenColorSlot] = useState<ColorSlot | null>(null)
  const [undoStack, setUndoStack] = useState<ImpletConfig[]>([])
  const [toast, flashToast] = useToast()
  const [hexDraft, setHexDraft] = useState('')
  const [hexFocused, setHexFocused] = useState(false)

  const studioUid = useSvgId('st')
  const rootRef = useRef<HTMLDivElement | null>(null)
  const configRef = useRef(config)
  const undoStackRef = useRef(undoStack)
  configRef.current = config
  undoStackRef.current = undoStack

  const rememberedRef = useRef(Object.fromEntries(C.IMPLET_SLOTS.map(slot =>
    [slot, { color: initialConfig[`${slot}Color`], scale: initialConfig[`${slot}Scale`] }]
  )))

  useEffect(() => {
    const parsed = value ? C.parseImpletDna(value) : null
    if (parsed) {
      configRef.current = parsed
      setConfig(parsed)
    }
  }, [value])

  const dna = useMemo(() => C.encodeImpletDna(config), [config])

  const pushUndo = useCallback(() => {
    const next = [...undoStackRef.current.slice(-29), configRef.current]
    undoStackRef.current = next
    setUndoStack(next)
  }, [])

  const updateConfig = useCallback(
    (updater: (prev: ImpletConfig) => ImpletConfig) => {
      const next = updater(configRef.current)
      configRef.current = next
      setConfig(next)
      onChange?.(C.encodeImpletDna(next), next)
    },
    [onChange]
  )

  const commit = useCallback(
    (updater: (prev: ImpletConfig) => ImpletConfig) => {
      pushUndo()
      updateConfig(updater)
    },
    [pushUndo, updateConfig]
  )

  const handleUndo = useCallback(() => {
    const cur = undoStackRef.current
    if (!cur.length) return
    const last = cur[cur.length - 1]
    undoStackRef.current = cur.slice(0, -1)
    setUndoStack(undoStackRef.current)
    configRef.current = last
    setConfig(last)
    onChange?.(C.encodeImpletDna(last), last)
    flashToast('Undid last change')
  }, [onChange, flashToast])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openColorSlot) setOpenColorSlot(null)
        else if (openMenu) setOpenMenu(false)
        else if (openBackdrop) setOpenBackdrop(false)
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const active = document.activeElement as HTMLElement | null
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(active?.tagName ?? '') || active?.isContentEditable) return
        if (active && active !== document.body && rootRef.current && !rootRef.current.contains(active)) return
        e.preventDefault()
        handleUndo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openColorSlot, openMenu, openBackdrop, handleUndo])

  const colorsOnBot = useMemo(() => {
    const out: Array<{ hex: string; label: string }> = []
    const push = (hex: string | undefined, label: string) => {
      const h = C.normalizeHex(hex)
      if (h && !out.some(x => x.hex === h)) out.push({ hex: h, label })
    }
    push(config.color, 'Body')
    for (const slot of C.IMPLET_SLOTS) {
      if (config[slot]) push(C.itemColorHex(config[`${slot}Color`]) ?? C.autoColorForSlot(slot, config.color, config), TITLES[slot])
    }
    return out
  }, [config])

  const selectSlotItem = (slot: ImpletSlot, itemId: string) => {
    if (config[slot] === itemId) itemId = ''
    commit(prev => {
      const ck = `${slot}Color` as const
      const sk = `${slot}Scale` as const
      if (!itemId) {
        rememberedRef.current[slot] = { color: prev[ck], scale: prev[sk] }
        return { ...prev, [slot]: '' }
      }
      const restored = !prev[slot] ? rememberedRef.current[slot] : null
      return { ...prev, [slot]: itemId, ...(restored ? { [ck]: restored.color, [sk]: restored.scale } : {}) }
    })
  }

  const randomize = () => {
    const rand = C.randomImpletConfig()
    commit(prev => {
      const next = { ...prev }
      for (const [tabId] of TABS) {
        if (!locks[tabId]) {
          for (const k of LOCK_FIELDS[tabId]) (next as Record<string, unknown>)[k] = rand[k]
        }
      }
      return next
    })
  }

  const renderColorControl = (slot: ColorSlot, disabled = false, compact = false) => {
    const isBody = slot === 'body'
    const rawColor = isBody ? config.color : config[`${slot}Color`]
    const isAuto = !isBody && (!rawColor || rawColor === 'auto')
    const autoHex = isBody ? config.color : C.autoColorForSlot(slot, config.color, config)
    const resolvedHex = isBody ? config.color : (C.itemColorHex(rawColor) ?? autoHex)
    const isOpen = openColorSlot === slot

    const setSlotColor = (nextVal: string) =>
      commit(prev => {
        if (isBody) return { ...prev, color: nextVal }
        rememberedRef.current[slot].color = nextVal
        return { ...prev, [`${slot}Color`]: nextVal }
      })

    const swatch = (hex: string, title: string, val: string) => {
      const active = !isAuto && C.normalizeHex(resolvedHex) === hex.toLowerCase()
      return (
        <button
          key={hex}
          type="button"
          className={`bs-swatch${active ? ' active' : ''}`}
          style={{ background: hex, color: checkColor(hex) }}
          title={title}
          aria-label={title}
          aria-pressed={active}
          disabled={disabled}
          onClick={() => setSlotColor(val)}
        >
          {active ? '✓' : ''}
        </button>
      )
    }

    return (
      <div className="bs-color-wrap" onClick={e => e.stopPropagation()}>
        <div className="bs-quick-colors" role="group" aria-label={TITLES[slot] + ' color'}>
          {['#8b5cf6', '#3b82f6', '#14b8a6', '#10b981', '#f59e0b', '#f97316', '#f43f5e', '#1f2430'].map(hex =>
            swatch(hex, C.labelForBodyColor(hex), isBody ? hex : C.canonicalItemColor(hex))
          )}
        </div>
        <button
          type="button"
          aria-label={`More ${TITLES[slot].toLowerCase()} color options`}
          aria-expanded={isOpen}
          className="bs-color-chip"
          disabled={disabled}
          onClick={() => {
            setOpenMenu(false)
            setOpenColorSlot(isOpen ? null : slot)
          }}
        >
          <span className={`bs-chip-dot${isAuto ? ' is-auto' : ''}`} style={{ background: resolvedHex }} />
          {!compact && <span>{isBody ? C.labelForBodyColor(config.color) : C.labelForItemColor(rawColor)}</span>}
          <span style={{ fontSize: 9, opacity: 0.65 }}>▾</span>
        </button>
        {isOpen && (
          <div className="bs-popover">
            <div className="bs-pop-head">
              <span>{TITLES[slot] + ' color'}</span>
              <button type="button" className="bs-btn" style={{ padding: '2px 7px', fontSize: 11 }} onClick={() => setOpenColorSlot(null)}>
                Done
              </button>
            </div>
            {!isBody && (
              <button type="button" className={`bs-pop-auto${isAuto ? ' active' : ''}`} onClick={() => setSlotColor('auto')}>
                <span className="bs-chip-dot is-auto" style={{ background: autoHex }} />
                <span style={{ flex: 1, fontSize: 11.5, fontWeight: 600 }}>Auto</span>
                {isAuto && <span>✓</span>}
              </button>
            )}
            {colorsOnBot.length > 0 && (
              <div>
                <div className="bs-pop-sec-lbl">On this bot</div>
                <div className="bs-swatches-inline">
                  {colorsOnBot.map(e => swatch(e.hex, `${e.label} (${e.hex.toUpperCase()})`, isBody ? e.hex : C.canonicalItemColor(e.hex)))}
                </div>
              </div>
            )}
            <div>
              <div className="bs-pop-sec-lbl">Presets</div>
              <div className={`bs-swatches ${isBody ? 'cols-6' : 'cols-5'}`}>
                {(isBody ? C.BODY_PRESETS : C.ITEM_PRESETS).map((pr: { readonly name: string; readonly hex: string; readonly id?: string }) =>
                  swatch(pr.hex, pr.name, isBody ? pr.hex : pr.id ?? pr.hex)
                )}
              </div>
            </div>
            <div>
              <div className="bs-pop-sec-lbl">Custom color</div>
              <div className="bs-hex-row">
                <input
                  type="color"
                  className="bs-color-well"
                  aria-label="Custom color picker"
                  value={resolvedHex}
                  onChange={e => setSlotColor(isBody ? e.target.value : C.canonicalItemColor(e.target.value))}
                />
                <input
                  type="text"
                  className="bs-hex-input"
                  aria-label="Custom hex color"
                  value={hexFocused ? hexDraft : resolvedHex.toUpperCase()}
                  maxLength={7}
                  onFocus={() => {
                    setHexFocused(true)
                    setHexDraft(resolvedHex.toUpperCase())
                  }}
                  onBlur={() => setHexFocused(false)}
                  onChange={e => {
                    setHexDraft(e.target.value)
                    if (/^#?[0-9a-fA-F]{6}$/.test(e.target.value.trim())) {
                      const p = C.normalizeHex(e.target.value)
                      if (p) setSlotColor(isBody ? p : C.canonicalItemColor(p))
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Use the same resolved look as selecting a tile, including the last unequipped size.
  const preview = (patch: Partial<ImpletConfig>, id: string) =>
    C.renderImpletSvg({ ...config, ...patch }, {
      size: 82, animated: false, lightX, lightY, idPrefix: `${studioUid}-${id}`
    })
  const bodyItems = tab === 'body' ? C.IMPLET_VARIANTS.map(v => ({
    id: v, label: C.IMPLET_VARIANT_LABELS[v], svg: preview({ variant: v }, `body-${v}`)
  })) : []

  const renderSlotSection = (slot: ImpletSlot, select: () => void) => {
    const title = TITLES[slot]
    const ids: readonly string[] = Object.values(C.IMPLET_CATALOG).find(([key]) => key === slot)![1]
    const list = [
      ...ids.map(id => ({ id, label: C.IMPLET_ITEM_LABELS[id] })),
      ...C.getPackItemsForSlot(slot).map(p => ({ id: p.token, label: p.item.label }))
    ]
    const equipped = Boolean(config[slot])
    const scaleKey = `${slot}Scale` as const
    const wisdomKey = slot === 'hair' ? 'hairWisdom' : slot === 'flair' ? 'flairWisdom' : null
    const remembered = rememberedRef.current[slot]
    const activeLabel = list.find(item => item.id === config[slot])?.label
    return (
      <div className="bs-collection" key={slot}>
        {(equipped || slot === 'pendant' || slot === 'earrings') && (
          <div className="bs-slot-hdr">
            <div className="bs-slot-title-wrap">
              <span className="bs-slot-title">{title}</span>
              {activeLabel && <span className="bs-slot-active">· {activeLabel}</span>}
            </div>
            <div className={`bs-slot-controls${equipped ? '' : ' disabled'}`}>
              {slot === 'glasses' && <SegControl ariaLabel="Lens style" value={effectiveTint}
                options={[['clear', 'Clear'], ['sun', 'Sun']]}
                onSelect={id => { if (effectiveTint !== id) commit(p => ({ ...p, glassesTint: id })) }} />}
              {wisdomKey && (
                <button
                  type="button"
                  className="bs-wisdom"
                  aria-pressed={config[wisdomKey]}
                  onClick={() => commit(p => ({ ...p, [wisdomKey]: !p[wisdomKey] }))}
                >
                  Wisdom
                </button>
              )}
              <SizeSlider
                steps={C.IMPLET_ITEM_SCALE_STEPS}
                value={config[scaleKey]}
                defaultIdx={C.IMPLET_ITEM_SCALE_DEFAULT_IDX}
                disabled={!equipped}
                ariaLabel={`${title} size`}
                onCommitStart={pushUndo}
                onChange={v => {
                  rememberedRef.current[slot].scale = v
                  updateConfig(p => ({ ...p, [scaleKey]: v }))
                }}
              />
            </div>
          </div>
        )}
        <TileGrid
          activeId={config[slot]}
          onSelect={id => { select(); selectSlotItem(slot, id) }}
          items={list.map(i => ({
            ...i,
            svg: preview({
              [slot]: i.id,
              ...(!equipped ? { [scaleKey]: remembered.scale, [`${slot}Color`]: remembered.color } : {})
            }, `${slot}-${i.id.replace(/[^a-z0-9-]/g, '-')}`)
          }))}
        />
        {equipped && renderColorControl(slot, false, true)}
      </div>
    )
  }

  const renderCollections = (key: CollectionTab) => {
    const collections = COLLECTIONS[key]
    const worn = collections.filter(([, slots]) => slots.some(slot => config[slot]))
    const current = collections.find(([name]) => name === filters[key]) ?? worn[0] ?? collections[0]
    const select = (name: string) => {
      setOpenColorSlot(null)
      setFilters(prev => ({ ...prev, [key]: name }))
    }
    return (
      <>
        <SegControl ariaLabel="Collection" value={current[0]} marked={worn.map(([name]) => name)}
          options={collections.map(([name]) => [name, name])} onSelect={select} />
        {current[1].map(slot => renderSlotSection(slot, () => select(current[0])))}
      </>
    )
  }
  const effectiveTint = config.glassesTint === 'auto' ? (config.glasses === 'shades' || config.glasses === 'aviator' ? 'sun' : 'clear') : config.glassesTint

  return (
    <div
      ref={rootRef}
      className={['implet-studio', className].filter(Boolean).join(' ')}
      onClick={() => {
        if (openColorSlot) setOpenColorSlot(null)
        if (openMenu) setOpenMenu(false)
        if (openBackdrop) setOpenBackdrop(false)
      }}
    >
      <div className="bs-grid">
        <div className="bs-stage-col">
          <div className={`bs-stage${backdrop !== 'soft' ? ` bg-${backdrop}` : ''}`}>
            <div className="bs-tl">
              <button type="button" className="bs-btn icon" title="Undo" aria-label="Undo last change" disabled={!undoStack.length} onClick={handleUndo}>
                <Undo2 size={16} />
              </button>
              <div className={`bs-bg-dots${openBackdrop ? ' open' : ''}`} role="group" aria-label="Stage backdrop" onClick={e => e.stopPropagation()}>
                {(openBackdrop ? BACKDROPS : BACKDROPS.filter(([id]) => id === backdrop)).map(([id, tip]) => (
                  <button
                    key={id}
                    type="button"
                    className={`bs-bg-dot d-${id}${backdrop === id ? ' active' : ''}`}
                    title={openBackdrop ? `Backdrop: ${tip}` : `Backdrop: ${tip} (change)`}
                    aria-label={openBackdrop ? `Backdrop: ${tip}` : `Change backdrop (now ${tip})`}
                    aria-expanded={openBackdrop ? undefined : false}
                    aria-pressed={openBackdrop ? backdrop === id : undefined}
                    onClick={() => {
                      if (!openBackdrop) {
                        setOpenMenu(false)
                        setOpenColorSlot(null)
                        setOpenBackdrop(true)
                        return
                      }
                      setBackdrop(id)
                      setOpenBackdrop(false)
                    }}
                  >{!openBackdrop && <Image size={16} />}</button>
                ))}
              </div>
            </div>
            <div className="bs-tr">
              <div className="bs-menu-anchor" onClick={e => e.stopPropagation()}>
                <button
                  type="button"
                  className="bs-btn icon"
                  title="More actions"
                  onClick={() => {
                    setOpenColorSlot(null)
                    setOpenBackdrop(false)
                    setOpenMenu(v => !v)
                  }}
                >
                  <MoreHorizontal size={16} />
                </button>
                {openMenu && (
                  <div className="bs-menu">
                    <button
                      type="button"
                      className="bs-menu-item"
                      title="Undo (Ctrl/⌘+Z)"
                      disabled={!undoStack.length}
                      onClick={() => {
                        setOpenMenu(false)
                        handleUndo()
                      }}
                    >
                      <Undo2 size={14} /> Undo{undoStack.length ? ` (${undoStack.length})` : ''}
                    </button>
                    <button
                      type="button"
                      className="bs-menu-item"
                      onClick={() => {
                        setOpenMenu(false)
                        commit(p => ({ ...p, ...Object.fromEntries(C.IMPLET_SLOTS.map(slot => [slot, ''])) }))
                        flashToast('Cleared accessories')
                      }}
                    >
                      Clear accessories
                    </button>
                    <button
                      type="button"
                      className="bs-menu-item danger"
                      onClick={() => {
                        setOpenMenu(false)
                        commit(() => ({ ...C.DEFAULT_IMPLET_CONFIG }))
                        flashToast('Reset to default')
                      }}
                    >
                      Reset Implet
                    </button>
                  </div>
                )}
              </div>
            </div>
            {stageSlot && <div className="bs-tc">{stageSlot}</div>}
            {!showDnaBar && toast && (
              <span role="status" aria-live="polite" className="bs-preview-badge">
                {toast}
              </span>
            )}
            <div className="bs-stage-bot">
              <Implet config={config} size={stageSize} exploded={exploded} lightX={lightX} lightY={lightY} />
            </div>
            <div className="bs-bl">
              <div className="bs-roster-inset" title="Actual avatar size (34px)">
                <Implet config={config} size={34} animated={false} />
                <span>34px</span>
              </div>
            </div>
            <div className={`bs-br${showNameInput ? '' : ' bare'}`}>
              {showNameInput && (
                <>
                  <input
                    type="text"
                    className="bs-name-input"
                    value={name}
                    placeholder="Name…"
                    aria-label="Implet name"
                    onChange={e => setName(e.target.value)}
                  />
                  <button
                    type="button"
                    className="bs-name-dice"
                    title="Suggest a cute Implet name"
                    aria-label="Random name"
                    onClick={() => {
                      const next = pickCuteName(name)
                      setName(next)
                    }}
                  >
                    <Shuffle size={14} />
                  </button>
                  <span className="bs-br-sep" aria-hidden="true" />
                </>
              )}
              <button type="button" className="bs-name-dice bs-look-dice" title="Randomize the look (unlocked slots)" aria-label="Randomize look" onClick={randomize}>
                <Dices size={17} /><span>Surprise me</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bs-editor" data-tab={tab}>
          <div className="bs-rail" role="group" aria-label="Customize">
            {TABS.map(([id, label]) => {
              const Icon = TAB_ICONS[id]
              return (
                <button key={id} type="button" aria-pressed={tab === id}
                  className={`bs-rail-btn${tab === id ? ' active' : ''}`}
                  onClick={() => { setOpenColorSlot(null); setTab(id) }}>
                  <Icon size={19} />{label}{locks[id] && <Lock size={11} />}
                </button>
              )
            })}
          </div>
          <div className="bs-edit-tools">
            <button type="button" className="bs-lock-btn" aria-pressed={locks[tab]}
              title={`${locks[tab] ? 'Unlock' : 'Lock'} ${tab} during Randomize`}
              onClick={() => setLocks(p => ({ ...p, [tab]: !p[tab] }))}>
              {locks[tab] ? <Lock size={14} /> : <Unlock size={14} />}{locks[tab] ? 'Locked' : 'Lock'}
            </button>
          </div>
          {tab === 'body' && (
            <>
              <div className="bs-slot-hdr">
                <div className="bs-slot-title-wrap">
                  <span className="bs-slot-title">Body</span>
                  <span className="bs-slot-active">· {C.IMPLET_VARIANT_LABELS[config.variant]}</span>
                </div>
              </div>
              <TileGrid
                items={bodyItems}
                activeId={config.variant}
                onSelect={v => {
                  if (config.variant !== v) commit(p => ({ ...p, variant: v as ImpletConfig['variant'] }))
                }}
              />
              <div className="bs-body-foot">
                <SegControl
                  options={[['clay', 'Matte'], ['gloss', 'Gloss']]}
                  value={config.finish}
                  onSelect={id => {
                    if (config.finish !== id) commit(p => ({ ...p, finish: id }))
                  }}
                />
              </div>
              {renderColorControl('body', false, false)}
            </>
          )}
          {tab === 'eyes' && (
            <>
              <div className="bs-slot-hdr">
                <div className="bs-slot-title-wrap">
                  <span className="bs-slot-title">Eyes</span>
                  <span className="bs-slot-active">· {C.IMPLET_EYE_SHAPE_LABELS[config.eyeShape]}</span>
                </div>
                <SizeSlider
                  steps={C.IMPLET_EYE_SIZE_STEPS}
                  value={config.eyeSize}
                  defaultIdx={C.IMPLET_EYE_SIZE_DEFAULT_IDX}
                  tags={C.IMPLET_EYE_SIZE_TAGS}
                  ariaLabel="Eye size"
                  onCommitStart={pushUndo}
                  onChange={v => updateConfig(p => ({ ...p, eyeSize: v }))}
                />
              </div>
              <TileGrid
                activeId={config.eyeShape}
                onSelect={sh => {
                  if (config.eyeShape !== sh) commit(p => ({ ...p, eyeShape: sh as ImpletConfig['eyeShape'] }))
                }}
                items={C.IMPLET_EYE_SHAPES.map(sh => ({
                  id: sh,
                  label: C.IMPLET_EYE_SHAPE_LABELS[sh],
                  svg: preview({ eyeShape: sh }, `eye-${sh}`)
                }))}
              />
            </>
          )}
          {tab !== 'body' && tab !== 'eyes' && renderCollections(tab)}
        </div>
      </div>

      {showDnaBar && (
        <ImpletDnaBar
          dna={dna}
          config={config}
          name={name}
          onDnaChange={(_d, nextCfg) => commit(() => nextCfg)}
          extraExportActions={extraExportActions}
          toast={toast}
        />
      )}
      {footerSlot && <div className="bs-footer-slot">{footerSlot}</div>}
    </div>
  )
}
