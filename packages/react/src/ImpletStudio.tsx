import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Dices, Lock, MoreHorizontal, Shuffle, Undo2, Unlock } from 'lucide-react'
import * as C from '@implets/core'
import type { ImpletConfig, ImpletSlot } from '@implets/core'
import { Implet, useSvgId } from './Implet.js'

type TabId = 'body' | 'eyes' | 'head' | 'face' | 'neck'
type BackdropId = 'soft' | 'light' | 'dark' | 'checker'
type ColorSlot = 'body' | ImpletSlot
type ExportActions = (ctx: { dna: string; config: ImpletConfig; name: string; svg: string }) => ReactNode

const TABS: readonly [TabId, string][] = [
  ['body', 'Body'],
  ['eyes', 'Eyes'],
  ['head', 'Head'],
  ['face', 'Face'],
  ['neck', 'Neck']
]

const BACKDROPS: readonly [BackdropId, string][] = [
  ['soft', 'Soft studio'],
  ['light', 'Light'],
  ['dark', 'Dark'],
  ['checker', 'Transparent grid']
]

const SLOT_POP_TITLES: Record<ColorSlot, string> = {
  body: 'Body color',
  topper: 'Hair & hat color',
  glasses: 'Glasses color',
  neck: 'Neck & gear color',
  flair: 'Flair color'
}

/** Config fields Randomize rerolls together; locking a tab keeps its group. */
const LOCK_FIELDS: Record<TabId, readonly (keyof ImpletConfig)[]> = {
  body: ['variant', 'finish', 'color'],
  eyes: ['eyeSize', 'eyeShape'],
  head: ['topper', 'topperColor', 'topperWisdom', 'topperScale'],
  face: ['glasses', 'glassesColor', 'glassesScale', 'glassesTint', 'flair', 'flairColor', 'flairWisdom', 'flairScale'],
  neck: ['neck', 'neckColor', 'neckScale']
}

const STUDIO_DEFAULT: ImpletConfig = {
  ...C.DEFAULT_IMPLET_CONFIG,
  eyeShape: 'round',
  topper: 'bow-hair',
  topperColor: 'espresso',
  glasses: 'cat',
  glassesColor: 'rose',
  neck: 'pearls',
  flair: 'earrings'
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
  style
}: {
  options: readonly [T, string][]
  value: T
  onSelect: (v: T) => void
  disabled?: boolean
  ariaLabel?: string
  style?: CSSProperties
}) {
  return (
    <div className="bs-seg" role={ariaLabel ? 'group' : undefined} aria-label={ariaLabel} style={style}>
      {options.map(([id, lbl]) => (
        <button
          key={id}
          type="button"
          disabled={disabled}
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
  cols,
  items,
  activeId,
  onSelect
}: {
  cols: number
  items: Array<{ id: string; label: string; svg?: string }>
  activeId: string
  onSelect: (id: string) => void
}) {
  return (
    <div className={`bs-tiles cols-${cols}`}>
      {items.map(item => (
        <button
          key={item.id || 'none'}
          type="button"
          className={`bs-tile${activeId === item.id ? ' active' : ''}`}
          onClick={() => onSelect(item.id)}
        >
          {item.svg ? <span dangerouslySetInnerHTML={{ __html: item.svg }} /> : <span className="bs-none-glyph">∅</span>}
          <span className="bs-tile-lbl">{item.label}</span>
        </button>
      ))}
    </div>
  )
}

export interface ImpletDnaBarProps {
  /** Current Implet DNA string (`v1:...`). */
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
  /** Controlled DNA string (`v1:...`). */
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
  const [headFilter, setHeadFilter] = useState<'all' | 'hair' | 'hats'>('all')
  const [backdrop, setBackdrop] = useState<BackdropId>('soft')
  const [locks, setLocks] = useState<Record<TabId, boolean>>({ body: false, eyes: false, head: false, face: false, neck: false })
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

  const rememberedRef = useRef<Record<ImpletSlot, { color: string; scale: number }>>({
    topper: { color: initialConfig.topperColor, scale: initialConfig.topperScale },
    glasses: { color: initialConfig.glassesColor, scale: initialConfig.glassesScale },
    neck: { color: initialConfig.neckColor, scale: initialConfig.neckScale },
    flair: { color: initialConfig.flairColor, scale: initialConfig.flairScale }
  })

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
    for (const [slot, lbl] of [['topper', 'Head'], ['glasses', 'Glasses'], ['neck', 'Neck'], ['flair', 'Flair']] as const) {
      if (config[slot]) push(C.itemColorHex(config[`${slot}Color`]) ?? C.autoColorForSlot(slot, config.color, config), lbl)
    }
    return out
  }, [config])

  const selectSlotItem = (slot: ImpletSlot, itemId: string) => {
    if (config[slot] === itemId) return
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
          onClick={() => setSlotColor(val)}
        >
          {active ? '✓' : ''}
        </button>
      )
    }

    return (
      <div className="bs-color-wrap" onClick={e => e.stopPropagation()}>
        <button
          type="button"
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
              <span>{SLOT_POP_TITLES[slot]}</span>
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

  const slotThumbCfg = useMemo(
    () => ({
      color: config.color,
      topper: config.topper,
      topperColor: config.topperColor,
      topperWisdom: config.topperWisdom,
      flairWisdom: config.flairWisdom,
      glassesColor: config.glassesColor,
      glassesTint: config.glassesTint,
      neckColor: config.neckColor,
      flairColor: config.flairColor
    }),
    [
      config.color,
      config.topper,
      config.topperWisdom,
      config.flairWisdom,
      config.topperColor,
      config.glassesColor,
      config.glassesTint,
      config.neckColor,
      config.flairColor
    ]
  )

  const bodyItems = useMemo(
    () =>
      C.IMPLET_VARIANTS.map(v => ({
        id: v,
        label: C.IMPLET_VARIANT_LABELS[v],
        svg: C.renderImpletSvg(
          { variant: v, finish: config.finish, color: config.color, eyeSize: C.IMPLET_EYE_SIZE_DEFAULT, eyeShape: 'pill' },
          { size: 32, viewBox: '0 0 44 44', animated: false, idPrefix: `${studioUid}-body-${v}` }
        )
      })),
    [config.finish, config.color, studioUid]
  )

  const renderSlotSection = (
    slot: ImpletSlot,
    title: string,
    baseIds: readonly string[],
    labels: Record<string, string>,
    cols: number,
    prefix: string,
    filterBar?: ReactNode,
    extraControl?: ReactNode,
    overrideItems?: Array<{ id: string; label: string }>
  ) => {
    const packItems = C.getPackItemsForSlot(slot)
    const activeLabel = labels[config[slot]] ?? packItems.find(p => p.token === config[slot])?.item.label ?? 'None'
    const equipped = Boolean(config[slot])
    const scaleKey = `${slot}Scale` as const
    const wisdomKey = slot === 'topper' ? 'topperWisdom' : slot === 'flair' ? 'flairWisdom' : null
    const hasHair = slot === 'topper' ? C.isHairTopper(config.topper) : C.isFacialHair(config.flair)
    const list =
      overrideItems ?? [
        { id: '', label: 'None' },
        ...baseIds.map(id => ({ id, label: labels[id] })),
        ...packItems.map(p => ({ id: p.token, label: p.item.label }))
      ]

    return (
      <>
        <div className="bs-slot-hdr">
          <div className="bs-slot-title-wrap">
            <span className="bs-slot-title">{title}</span>
            <span className="bs-slot-active">· {activeLabel}</span>
          </div>
          <div className={`bs-slot-controls${equipped ? '' : ' disabled'}`}>
            {extraControl}
            {renderColorControl(slot, !equipped, true)}
            {wisdomKey && (
              <button
                type="button"
                className="bs-wisdom"
                disabled={!hasHair}
                aria-pressed={hasHair && config[wisdomKey]}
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
        {filterBar}
        <TileGrid
          cols={cols}
          activeId={config[slot]}
          onSelect={id => selectSlotItem(slot, id)}
          items={list.map(i => ({
            ...i,
            svg: i.id ? C.renderAccessoryThumbSvg(slot, i.id, slotThumbCfg, 32, `${studioUid}-${prefix}-${i.id}`) : undefined
          }))}
        />
      </>
    )
  }

  const packToppers = C.getPackItemsForSlot('topper')
  const headBase = headFilter === 'hair' ? C.IMPLET_HAIR_TOPPERS : headFilter === 'hats' ? C.IMPLET_HAT_TOPPERS : C.IMPLET_TOPPERS
  const headPack = headFilter === 'all' ? packToppers : packToppers.filter(p => (headFilter === 'hair') === (p.item.category === 'hair'))
  const headItems = [
    { id: '', label: 'None' },
    ...headBase.map(id => ({ id, label: C.IMPLET_TOPPER_LABELS[id] })),
    ...headPack.map(p => ({ id: p.token, label: p.item.label }))
  ]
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
        <div className="bs-rail">
          {TABS.map(([id, lbl]) => (
            <div className="bs-rail-row" key={id}>
              <button
                type="button"
                className={`bs-rail-btn${tab === id ? ' active' : ''}`}
                onClick={() => {
                  setOpenColorSlot(null)
                  setTab(id)
                }}
              >
                {lbl}
              </button>
              <button
                type="button"
                className={`bs-lock-btn${locks[id] ? ' locked' : ''}`}
                aria-pressed={locks[id]}
                aria-label={locks[id] ? `Unlock ${lbl}` : `Lock ${lbl} during Randomize`}
                title={locks[id] ? `Unlock ${lbl}` : `Lock ${lbl} during Randomize`}
                onClick={() => setLocks(p => ({ ...p, [id]: !p[id] }))}
              >
                {locks[id] ? <Lock size={13} /> : <Unlock size={13} />}
              </button>
            </div>
          ))}
        </div>

        <div className="bs-stage-col">
          <div style={{ minHeight: `min(100cqi, ${stageSize + 8}px)` }} className={`bs-stage${backdrop !== 'soft' ? ` bg-${backdrop}` : ''}`}>
            <div className="bs-tl">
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
                  />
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
                        commit(p => ({ ...p, topper: '', glasses: '', neck: '', flair: '' }))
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
                      flashToast(`Meet ${next}!`)
                    }}
                  >
                    <Shuffle size={14} />
                  </button>
                  <span className="bs-br-sep" aria-hidden="true" />
                </>
              )}
              <button type="button" className="bs-name-dice bs-look-dice" title="Randomize the look (unlocked slots)" aria-label="Randomize look" onClick={randomize}>
                <Dices size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="bs-editor">
          {tab === 'body' && (
            <>
              <div className="bs-slot-hdr">
                <div className="bs-slot-title-wrap">
                  <span className="bs-slot-title">Body</span>
                  <span className="bs-slot-active">· {C.IMPLET_VARIANT_LABELS[config.variant]}</span>
                </div>
              </div>
              <TileGrid
                cols={6}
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
                {renderColorControl('body', false, false)}
              </div>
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
                cols={6}
                activeId={config.eyeShape}
                onSelect={sh => {
                  if (config.eyeShape !== sh) commit(p => ({ ...p, eyeShape: sh as ImpletConfig['eyeShape'] }))
                }}
                items={C.IMPLET_EYE_SHAPES.map(sh => ({
                  id: sh,
                  label: C.IMPLET_EYE_SHAPE_LABELS[sh],
                  svg: C.renderEyeGlyphSvg(sh)
                }))}
              />
            </>
          )}
          {tab === 'head' &&
            renderSlotSection(
              'topper',
              'Head',
              C.IMPLET_TOPPERS,
              C.IMPLET_TOPPER_LABELS,
              6,
              't',
              <SegControl
                style={{ alignSelf: 'flex-start' }}
                value={headFilter}
                onSelect={setHeadFilter}
                options={[
                  ['all', `All (${C.IMPLET_TOPPERS.length + packToppers.length})`],
                  ['hair', `Hair (${C.IMPLET_HAIR_TOPPERS.length + packToppers.filter(p => p.item.category === 'hair').length})`],
                  ['hats', `Hats (${C.IMPLET_HAT_TOPPERS.length + packToppers.filter(p => p.item.category !== 'hair').length})`]
                ]}
              />,
              undefined,
              headItems
            )}
          {tab === 'face' && (
            <>
              {renderSlotSection(
                'glasses',
                'Glasses',
                C.IMPLET_GLASSES,
                C.IMPLET_GLASSES_LABELS,
                6,
                'g',
                undefined,
                <SegControl
                  ariaLabel="Lens style"
                  disabled={!config.glasses}
                  value={effectiveTint}
                  options={[['clear', 'Clear'], ['sun', 'Sun']]}
                  onSelect={id => {
                    if (effectiveTint !== id) commit(p => ({ ...p, glassesTint: id }))
                  }}
                />
              )}
              <div className="bs-divider" />
              {renderSlotSection('flair', 'Flair', C.IMPLET_FLAIRS, C.IMPLET_FLAIR_LABELS, 5, 'f')}
            </>
          )}
          {tab === 'neck' && renderSlotSection('neck', 'Neck', C.IMPLET_NECKS, C.IMPLET_NECK_LABELS, 4, 'n')}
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
