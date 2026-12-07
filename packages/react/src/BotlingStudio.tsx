import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Dices, Lock, MoreHorizontal, Undo2, Unlock } from 'lucide-react'
import {
  BODY_PRESETS,
  BOTLING_EYE_SHAPES,
  BOTLING_EYE_SHAPE_LABELS,
  BOTLING_EYE_SIZE_DEFAULT,
  BOTLING_EYE_SIZE_DEFAULT_IDX,
  BOTLING_EYE_SIZE_STEPS,
  BOTLING_EYE_SIZE_TAGS,
  BOTLING_FLAIRS,
  BOTLING_FLAIR_LABELS,
  BOTLING_GLASSES,
  BOTLING_GLASSES_LABELS,
  BOTLING_HAIR_TOPPERS,
  BOTLING_HAT_TOPPERS,
  BOTLING_ITEM_SCALE_DEFAULT_IDX,
  BOTLING_ITEM_SCALE_STEPS,
  BOTLING_NECKS,
  BOTLING_NECK_LABELS,
  BOTLING_TOPPERS,
  BOTLING_TOPPER_LABELS,
  BOTLING_VARIANTS,
  BOTLING_VARIANT_LABELS,
  CUTE_BOTLING_NAMES,
  DEFAULT_BOTLING_CONFIG,
  ITEM_PRESETS,
  autoColorForSlot,
  canonicalItemColor,
  encodeBotlingDna,
  getPackItemsForSlot,
  itemColorHex,
  labelForBodyColor,
  labelForItemColor,
  nearestStepIndex,
  normalizeHex,
  parseBotlingDna,
  parseCssColor,
  randomBotlingConfig,
  relativeLuminance,
  renderAccessoryThumbSvg,
  isHairTopper,
  isFacialHair,
  renderBotlingSvg,
  renderEyeGlyphSvg,
  resolveBotlingInput,
  type BotlingConfig,
  type BotlingEmotionMode,
  type BotlingSlot
} from '@botlings/core'
import { Botling } from './Botling.js'

type TabId = 'body' | 'eyes' | 'head' | 'face' | 'neck'
type BackdropId = 'soft' | 'light' | 'dark' | 'checker'
type ColorSlot = 'body' | BotlingSlot

const FEELING_OPTIONS: Array<{ id: BotlingEmotionMode; label: string; tip: string }> = [
  { id: 'auto', label: 'Lively', tip: 'Subtle blinks & occasional idle moods' },
  { id: 'none', label: 'Calm', tip: 'Pointer tracking & blinks only' },
  { id: 'wink', label: 'Wink', tip: 'Playful wink' },
  { id: 'curious', label: 'Curious', tip: 'Head tilt & widened eye' },
  { id: 'sleepy', label: 'Sleepy', tip: 'Half-lidded relaxed gaze' }
]

export interface BotlingDnaBarProps {
  /** Current Botling DNA string (`v1:...`). */
  dna: string
  /** Optional pre-resolved Botling config matching `dna`. */
  config?: BotlingConfig
  /** Optional Botling display name passed to `extraExportActions`. */
  name?: string
  /** Called when a valid DNA string is pasted/entered into the DNA input. */
  onDnaChange?: (nextDna: string, nextConfig: BotlingConfig) => void
  /** Optional custom actions rendered in the DNA bar (e.g. Download PNG, Share Link). */
  extraExportActions?: (ctx: { dna: string; config: BotlingConfig; name: string; svg: string }) => ReactNode
  /** Optional external status toast message. */
  toast?: string
  className?: string
}

export function BotlingDnaBar({
  dna,
  config,
  name = '',
  onDnaChange,
  extraExportActions,
  toast: externalToast = '',
  className
}: BotlingDnaBarProps) {
  const [dnaDraft, setDnaDraft] = useState('')
  const [dnaFocused, setDnaFocused] = useState(false)
  const [localToast, setLocalToast] = useState('')

  const reactBarId = useId()
  const barUid = useMemo(() => `db${reactBarId.replace(/[^A-Za-z0-9_-]/g, '')}`, [reactBarId])

  const resolvedConfig = useMemo(() => config ?? resolveBotlingInput(dna), [config, dna])
  const displayDna = dna || encodeBotlingDna(resolvedConfig)

  const staticExportSvg = useMemo(
    () => renderBotlingSvg(resolvedConfig, { size: 256, animated: false, idPrefix: `${barUid}-exp` }),
    [resolvedConfig, barUid]
  )

  useEffect(() => {
    if (externalToast) setLocalToast('')
  }, [externalToast])

  const flashToast = useCallback((msg: string) => {
    setLocalToast(msg)
    window.setTimeout(() => setLocalToast(prev => (prev === msg ? '' : prev)), 1600)
  }, [])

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
        aria-label="Botling DNA string"
        value={dnaFocused ? dnaDraft : displayDna}
        onFocus={() => {
          setDnaFocused(true)
          setDnaDraft(displayDna)
        }}
        onChange={e => setDnaDraft(e.target.value)}
        onBlur={() => {
          setDnaFocused(false)
          if (dnaDraft.trim() === displayDna) return
          const parsed = parseBotlingDna(dnaDraft)
          if (parsed) {
            onDnaChange?.(encodeBotlingDna(parsed), parsed)
            flashToast('Loaded Botling DNA')
          }
        }}
        onKeyDown={e => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
      />
      <button
        type="button"
        className="bs-btn"
        onClick={() => void copyText(displayDna, 'Copied Botling DNA!')}
      >
        Copy DNA
      </button>
      <button
        type="button"
        className="bs-btn primary"
        onClick={() => void copyText(staticExportSvg, 'Copied standalone SVG!')}
      >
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

export interface BotlingStudioProps {
  /** Controlled DNA string (`v1:...`). */
  value?: string
  /** Initial DNA string for uncontrolled mode. */
  defaultValue?: string
  /** Controlled Botling display name. */
  name?: string
  /** Initial Botling display name for uncontrolled mode. */
  defaultName?: string
  /** Called whenever the Botling DNA changes. */
  onChange?: (dna: string, config: BotlingConfig) => void
  /** Called when the Botling name changes. */
  onNameChange?: (name: string) => void
  /** Whether to render the bottom DNA & export bar inside the studio card (default: true). */
  showDnaBar?: boolean
  stageSize?: number
  showNameInput?: boolean
  /** Optional custom actions rendered in the bottom DNA bar (e.g. Download PNG, Share Link). */
  extraExportActions?: (ctx: { dna: string; config: BotlingConfig; name: string; svg: string }) => ReactNode
  /** Optional footer row rendered inside the main studio card directly below the DNA bar. */
  footerSlot?: ReactNode
  /** Optional stage extras (e.g. Exploded SVG toggle or Draggable Light in playground). */
  exploded?: boolean
  lightX?: number
  lightY?: number
  className?: string
}

function checkColor(hex: string): string {
  return relativeLuminance(parseCssColor(hex)) < 0.32 ? '#ffffff' : '#141720'
}

function pickCuteName(current: string): string {
  const pool = CUTE_BOTLING_NAMES.filter(n => n.toLowerCase() !== current.trim().toLowerCase())
  return pool[Math.floor(Math.random() * pool.length)] ?? 'Mochi'
}

interface SizeSliderProps {
  steps: readonly number[]
  value: number
  defaultIdx: number
  tags?: readonly string[]
  disabled?: boolean
  ariaLabel: string
  onCommitStart: () => void
  onChange: (next: number) => void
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
}: SizeSliderProps) {
  const idx = nearestStepIndex(value, steps)
  const fmt = (i: number) => (tags ? tags[i] : `${Math.round(steps[i] * 100)}%`)
  const pct = (idx / Math.max(1, steps.length - 1)) * 100
  const pushedRef = useRef(false)

  return (
    <div className="bs-slider">
      <span className="bs-slider-end">{fmt(0)}</span>
      <div className="bs-slider-track-wrap">
        <div className="bs-slider-track">
          <div className="bs-slider-fill" style={{ width: `${pct}%` }} />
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
            const nextIdx = Number(e.target.value)
            onChange(steps[nextIdx] ?? steps[defaultIdx])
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
          if (idx === defaultIdx) return
          onCommitStart()
          onChange(steps[defaultIdx])
        }}
      >
        {fmt(idx)}
      </button>
    </div>
  )
}

export function BotlingStudio({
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
  exploded = false,
  lightX,
  lightY,
  className
}: BotlingStudioProps) {
  const initialConfig = useMemo<BotlingConfig>(() => {
    const parsed = parseBotlingDna(value ?? defaultValue)
    if (parsed) return parsed
    return {
      ...DEFAULT_BOTLING_CONFIG,
      variant: 'pebble',
      finish: 'clay',
      color: '#8b5cf6',
      eyeShape: 'round',
      eyeSize: BOTLING_EYE_SIZE_DEFAULT,
      topper: 'bow-hair',
      topperColor: 'espresso',
      glasses: 'cat',
      glassesColor: 'rose',
      neck: 'pearls',
      flair: 'earrings'
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [config, setConfig] = useState<BotlingConfig>(initialConfig)
  const [internalName, setInternalName] = useState(defaultName)
  const name = controlledName !== undefined ? controlledName : internalName
  const setName = (next: string) => {
    if (controlledName === undefined) setInternalName(next)
    onNameChange?.(next)
  }
  const [tab, setTab] = useState<TabId>('body')
  const [headFilter, setHeadFilter] = useState<'all' | 'hair' | 'hats'>('all')
  const [backdrop, setBackdrop] = useState<BackdropId>('soft')
  const [locks, setLocks] = useState<Record<TabId, boolean>>({
    body: false,
    eyes: false,
    head: false,
    face: false,
    neck: false
  })
  const [openMenu, setOpenMenu] = useState(false)
  const [openColorSlot, setOpenColorSlot] = useState<ColorSlot | null>(null)
  const [undoStack, setUndoStack] = useState<BotlingConfig[]>([])
  const [toast, setToast] = useState('')
  const [hexDraft, setHexDraft] = useState('')
  const [hexFocused, setHexFocused] = useState(false)

  const reactStudioId = useId()
  const studioUid = useMemo(() => `st${reactStudioId.replace(/[^A-Za-z0-9_-]/g, '')}`, [reactStudioId])
  const rootRef = useRef<HTMLDivElement | null>(null)
  const configRef = useRef<BotlingConfig>(config)
  configRef.current = config
  const undoStackRef = useRef<BotlingConfig[]>(undoStack)
  undoStackRef.current = undoStack

  const rememberedRef = useRef<Record<BotlingSlot, { color: string; scale: number }>>({
    topper: { color: initialConfig.topperColor, scale: initialConfig.topperScale },
    glasses: { color: initialConfig.glassesColor, scale: initialConfig.glassesScale },
    neck: { color: initialConfig.neckColor, scale: initialConfig.neckScale },
    flair: { color: initialConfig.flairColor, scale: initialConfig.flairScale }
  })

  useEffect(() => {
    if (value) {
      const parsed = parseBotlingDna(value)
      if (parsed) {
        configRef.current = parsed
        setConfig(parsed)
      }
    }
  }, [value])

  const dna = useMemo(() => encodeBotlingDna(config), [config])

  const flashToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(prev => (prev === msg ? '' : prev)), 1600)
  }, [])

  const pushUndo = useCallback(() => {
    const nextStack = [...undoStackRef.current.slice(-29), configRef.current]
    undoStackRef.current = nextStack
    setUndoStack(nextStack)
  }, [])

  const updateConfig = useCallback(
    (updater: (prev: BotlingConfig) => BotlingConfig) => {
      const next = updater(configRef.current)
      configRef.current = next
      setConfig(next)
      onChange?.(encodeBotlingDna(next), next)
    },
    [onChange]
  )

  const handleUndo = useCallback(() => {
    const cur = undoStackRef.current
    if (!cur.length) return
    const last = cur[cur.length - 1]
    const nextStack = cur.slice(0, -1)
    undoStackRef.current = nextStack
    setUndoStack(nextStack)
    configRef.current = last
    setConfig(last)
    onChange?.(encodeBotlingDna(last), last)
    flashToast('Undid last change')
  }, [onChange, flashToast])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openColorSlot) setOpenColorSlot(null)
        else if (openMenu) setOpenMenu(false)
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const active = document.activeElement as HTMLElement | null
        const tag = active?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active?.isContentEditable) return
        const root = rootRef.current
        if (active && active !== document.body && root && !root.contains(active)) return
        e.preventDefault()
        handleUndo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openColorSlot, openMenu, handleUndo])

  const colorsOnBot = useMemo(() => {
    const out: Array<{ hex: string; label: string }> = []
    const push = (hex: string | undefined, label: string) => {
      const h = normalizeHex(hex)
      if (!h || out.some(x => x.hex === h)) return
      out.push({ hex: h, label })
    }
    push(config.color, 'Body')
    if (config.topper) push(itemColorHex(config.topperColor) ?? autoColorForSlot('topper', config.color, config), 'Head')
    if (config.glasses) push(itemColorHex(config.glassesColor) ?? autoColorForSlot('glasses', config.color, config), 'Glasses')
    if (config.neck) push(itemColorHex(config.neckColor) ?? autoColorForSlot('neck', config.color, config), 'Neck')
    if (config.flair) push(itemColorHex(config.flairColor) ?? autoColorForSlot('flair', config.color, config), 'Flair')
    return out
  }, [config])

  const selectSlotItem = (slot: BotlingSlot, itemId: string) => {
    if (config[slot] === itemId) return
    pushUndo()
    updateConfig(prev => {
      const colorKey = `${slot}Color` as const
      const scaleKey = `${slot}Scale` as const
      if (!itemId) {
        rememberedRef.current[slot] = { color: prev[colorKey], scale: prev[scaleKey] }
        return { ...prev, [slot]: '' }
      }
      const restored = !prev[slot] ? rememberedRef.current[slot] : null
      return {
        ...prev,
        [slot]: itemId,
        ...(restored ? { [colorKey]: restored.color, [scaleKey]: restored.scale } : {})
      }
    })
  }

  const randomize = () => {
    const rand = randomBotlingConfig()
    pushUndo()
    updateConfig(prev => ({
      ...prev,
      ...(!locks.body
        ? {
            variant: rand.variant,
            finish: rand.finish,
            color: rand.color
          }
        : {}),
      ...(!locks.eyes
        ? {
            eyeSize: rand.eyeSize,
            eyeShape: rand.eyeShape,
            feeling: rand.feeling
          }
        : {}),
      ...(!locks.head
        ? {
            topper: rand.topper,
            topperColor: rand.topperColor,
            topperWisdom: rand.topperWisdom,
            topperScale: rand.topperScale
          }
        : {}),
      ...(!locks.face
        ? {
            glasses: rand.glasses,
            glassesColor: rand.glassesColor,
            glassesScale: rand.glassesScale,
            glassesTint: rand.glassesTint,
            flair: rand.flair,
            flairColor: rand.flairColor,
            flairWisdom: rand.flairWisdom,
            flairScale: rand.flairScale
          }
        : {}),
      ...(!locks.neck
        ? {
            neck: rand.neck,
            neckColor: rand.neckColor,
            neckScale: rand.neckScale
          }
        : {})
    }))
  }

  const renderColorControl = (slot: ColorSlot, disabled = false, compact = false) => {
    const isBody = slot === 'body'
    const rawColor = isBody ? config.color : config[`${slot}Color`]
    const isAuto = !isBody && (!rawColor || rawColor === 'auto')
    const autoHex = isBody ? config.color : autoColorForSlot(slot, config.color, config)
    const resolvedHex = isBody ? config.color : (itemColorHex(rawColor) ?? autoHex)
    const isOpen = openColorSlot === slot

    const setSlotColor = (nextVal: string) => {
      pushUndo()
      updateConfig(prev => {
        if (isBody) return { ...prev, color: nextVal }
        rememberedRef.current[slot].color = nextVal
        return { ...prev, [`${slot}Color`]: nextVal }
      })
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
          {!compact && <span>{isBody ? labelForBodyColor(config.color) : labelForItemColor(rawColor)}</span>}
          <span style={{ fontSize: 9, opacity: 0.65 }}>▾</span>
        </button>

        {isOpen && (
          <div className="bs-popover">
            <div className="bs-pop-head">
              <span>
                {slot === 'body'
                  ? 'Body color'
                  : slot === 'topper'
                    ? 'Hair & hat color'
                    : slot === 'glasses'
                      ? 'Glasses color'
                      : slot === 'neck'
                        ? 'Neck & gear color'
                        : 'Flair color'}
              </span>
              <button type="button" className="bs-btn" style={{ padding: '2px 7px', fontSize: 11 }} onClick={() => setOpenColorSlot(null)}>
                Done
              </button>
            </div>

            {!isBody && (
              <button
                type="button"
                className={`bs-pop-auto${isAuto ? ' active' : ''}`}
                onClick={() => setSlotColor('auto')}
              >
                <span className="bs-chip-dot is-auto" style={{ background: autoHex }} />
                <span style={{ flex: 1, fontSize: 11.5, fontWeight: 600 }}>Auto</span>
                {isAuto && <span>✓</span>}
              </button>
            )}

            {colorsOnBot.length > 0 && (
              <div>
                <div className="bs-pop-sec-lbl">On this bot</div>
                <div className="bs-swatches-inline">
                  {colorsOnBot.map(entry => {
                    const active = !isAuto && normalizeHex(resolvedHex) === entry.hex
                    return (
                      <button
                        key={entry.hex}
                        type="button"
                        className={`bs-swatch${active ? ' active' : ''}`}
                        style={{ background: entry.hex, color: checkColor(entry.hex) }}
                        title={`${entry.label} (${entry.hex.toUpperCase()})`}
                        onClick={() => setSlotColor(isBody ? entry.hex : canonicalItemColor(entry.hex))}
                      >
                        {active ? '✓' : ''}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div>
              <div className="bs-pop-sec-lbl">Presets</div>
              <div className={`bs-swatches ${isBody ? 'cols-6' : 'cols-5'}`}>
                {(isBody ? BODY_PRESETS : ITEM_PRESETS).map((pr: { readonly name: string; readonly hex: string; readonly id?: string }) => {
                  const active = !isAuto && normalizeHex(resolvedHex) === pr.hex.toLowerCase()
                  return (
                    <button
                      key={pr.hex}
                      type="button"
                      className={`bs-swatch${active ? ' active' : ''}`}
                      style={{ background: pr.hex, color: checkColor(pr.hex) }}
                      title={pr.name}
                      onClick={() => setSlotColor(isBody ? pr.hex : pr.id ?? pr.hex)}
                    >
                      {active ? '✓' : ''}
                    </button>
                  )
                })}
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
                  onChange={e => setSlotColor(isBody ? e.target.value : canonicalItemColor(e.target.value))}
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
                    const nextRaw = e.target.value
                    setHexDraft(nextRaw)
                    if (/^#?[0-9a-fA-F]{6}$/.test(nextRaw.trim())) {
                      const parsed = normalizeHex(nextRaw)
                      if (parsed) setSlotColor(isBody ? parsed : canonicalItemColor(parsed))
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

  const renderSlotHeader = (slot: BotlingSlot, title: string, activeLabel: string, extraControl?: ReactNode) => {
    const equipped = Boolean(config[slot])
    const scaleKey = `${slot}Scale` as const
    const wisdomKey = slot === 'topper' ? 'topperWisdom' : slot === 'flair' ? 'flairWisdom' : null
    const hasHair = slot === 'topper' ? isHairTopper(config.topper) : isFacialHair(config.flair)
    return (
      <div className="bs-slot-hdr">
        <div className="bs-slot-title-wrap">
          <span className="bs-slot-title">{title}</span>
          <span className="bs-slot-active">· {activeLabel}</span>
        </div>
        <div className={`bs-slot-controls${equipped ? '' : ' disabled'}`}>
          {extraControl}
          {renderColorControl(slot, !equipped, true)}
          {wisdomKey && (
            <button type="button" className="bs-wisdom" disabled={!hasHair}
              aria-pressed={hasHair && config[wisdomKey]}
              onClick={() => {
                pushUndo()
                updateConfig(prev => ({ ...prev, [wisdomKey]: !prev[wisdomKey] }))
              }}>
              Wisdom
            </button>
          )}
          <SizeSlider
            steps={BOTLING_ITEM_SCALE_STEPS}
            value={config[scaleKey]}
            defaultIdx={BOTLING_ITEM_SCALE_DEFAULT_IDX}
            disabled={!equipped}
            ariaLabel={`${title} size`}
            onCommitStart={pushUndo}
            onChange={v => {
              rememberedRef.current[slot].scale = v
              updateConfig(prev => ({ ...prev, [scaleKey]: v }))
            }}
          />
        </div>
      </div>
    )
  }

  const packToppers = getPackItemsForSlot('topper')
  const packGlasses = getPackItemsForSlot('glasses')
  const packNecks = getPackItemsForSlot('neck')
  const packFlairs = getPackItemsForSlot('flair')

  const bodyThumbs = useMemo(() => {
    const map: Record<string, string> = {}
    for (const v of BOTLING_VARIANTS) {
      map[v] = renderBotlingSvg(
        {
          variant: v,
          finish: config.finish,
          color: config.color,
          eyeSize: BOTLING_EYE_SIZE_DEFAULT,
          eyeShape: 'pill',
          feeling: 'none'
        },
        { size: 32, viewBox: '0 0 44 44', animated: false, idPrefix: `${studioUid}-body-${v}` }
      )
    }
    return map
  }, [config.finish, config.color, studioUid])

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
    [config.color, config.topper, config.topperWisdom, config.flairWisdom, config.topperColor, config.glassesColor, config.glassesTint, config.neckColor, config.flairColor]
  )

  return (
    <div
      ref={rootRef}
      className={['botling-studio', className].filter(Boolean).join(' ')}
      onClick={() => {
        if (openColorSlot) setOpenColorSlot(null)
        if (openMenu) setOpenMenu(false)
      }}
    >
      <div className="bs-grid">
        {/* Left Category Rail */}
        <div className="bs-rail">
          {(
            [
              ['body', 'Body'],
              ['eyes', 'Eyes'],
              ['head', 'Head'],
              ['face', 'Face'],
              ['neck', 'Neck']
            ] as const
          ).map(([id, lbl]) => (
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
                onClick={() => setLocks(prev => ({ ...prev, [id]: !prev[id] }))}
              >
                {locks[id] ? <Lock size={13} /> : <Unlock size={13} />}
              </button>
            </div>
          ))}
        </div>

        {/* Center Stage */}
        <div className="bs-stage-col">
          <div style={{ minHeight: `min(100cqi, ${stageSize + 8}px)` }} className={`bs-stage${backdrop !== 'soft' ? ` bg-${backdrop}` : ''}`}>
            <div className="bs-tl">
              <div className="bs-bg-dots" title="Stage backdrop">
                {(
                  [
                    ['soft', 'Soft studio'],
                    ['light', 'Light'],
                    ['dark', 'Dark'],
                    ['checker', 'Transparent grid']
                  ] as const
                ).map(([id, tip]) => (
                  <button
                    key={id}
                    type="button"
                    className={`bs-bg-dot d-${id}${backdrop === id ? ' active' : ''}`}
                    title={`Backdrop: ${tip}`}
                    onClick={() => setBackdrop(id)}
                  />
                ))}
              </div>
            </div>

            <div className="bs-tr">
              <button
                type="button"
                className="bs-btn icon"
                title={`Undo (${undoStack.length})`}
                disabled={undoStack.length === 0}
                onClick={handleUndo}
              >
                <Undo2 size={16} />
              </button>
              <button type="button" className="bs-btn icon" title="Randomize unlocked slots" onClick={randomize}>
                <Dices size={16} />
              </button>
              <div className="bs-menu-anchor" onClick={e => e.stopPropagation()}>
                <button
                  type="button"
                  className="bs-btn icon"
                  title="More actions"
                  onClick={() => {
                    setOpenColorSlot(null)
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
                      onClick={() => {
                        setOpenMenu(false)
                        pushUndo()
                        updateConfig(prev => ({ ...prev, topper: '', glasses: '', neck: '', flair: '' }))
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
                        pushUndo()
                        updateConfig(() => ({ ...DEFAULT_BOTLING_CONFIG }))
                        flashToast('Reset to default')
                      }}
                    >
                      Reset Botling
                    </button>
                  </div>
                )}
              </div>
            </div>

            {!showDnaBar && toast && (
              <span role="status" aria-live="polite" className="bs-preview-badge">
                {toast}
              </span>
            )}

            <div className="bs-stage-bot">
              <Botling
                config={config}
                size={stageSize}
                exploded={exploded}
                lightX={lightX}
                lightY={lightY}
              />
            </div>

            <div className="bs-bl">
              <div className="bs-roster-inset" title="Actual avatar size (34px)">
                <Botling config={config} size={34} animated={false} />
                <span>34px</span>
              </div>
            </div>

            {showNameInput && <div className="bs-br">
              <input
                type="text"
                className="bs-name-input"
                value={name}
                placeholder="Name…"
                aria-label="Botling name"
                onChange={e => setName(e.target.value)}
              />
              <button
                type="button"
                className="bs-name-dice"
                title="Suggest a cute Botling name"
                onClick={() => {
                  const next = pickCuteName(name)
                  setName(next)
                  flashToast(`Meet ${next}!`)
                }}
              >
                <Dices size={14} />
              </button>
            </div>}
          </div>
        </div>

        {/* Right Inspector */}
        <div className="bs-editor">
          {tab === 'body' && (
            <>
              <div className="bs-slot-hdr">
                <div className="bs-slot-title-wrap">
                  <span className="bs-slot-title">Body</span>
                  <span className="bs-slot-active">· {BOTLING_VARIANT_LABELS[config.variant]}</span>
                </div>
              </div>
              <div className="bs-tiles cols-6">
                {BOTLING_VARIANTS.map(v => (
                  <button
                    key={v}
                    type="button"
                    className={`bs-tile${config.variant === v ? ' active' : ''}`}
                    onClick={() => {
                      if (config.variant === v) return
                      pushUndo()
                      updateConfig(prev => ({ ...prev, variant: v }))
                    }}
                  >
                    <span dangerouslySetInnerHTML={{ __html: bodyThumbs[v] }} />
                    <span className="bs-tile-lbl">{BOTLING_VARIANT_LABELS[v]}</span>
                  </button>
                ))}
              </div>
              <div className="bs-body-foot">
                <div className="bs-seg">
                  {(
                    [
                      ['clay', 'Matte'],
                      ['gloss', 'Gloss']
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      className={`bs-seg-btn${config.finish === id ? ' active' : ''}`}
                      onClick={() => {
                        if (config.finish === id) return
                        pushUndo()
                        updateConfig(prev => ({ ...prev, finish: id }))
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                {renderColorControl('body', false, false)}
              </div>
            </>
          )}

          {tab === 'eyes' && (
            <>
              <div className="bs-slot-hdr">
                <div className="bs-slot-title-wrap">
                  <span className="bs-slot-title">Eyes</span>
                  <span className="bs-slot-active">· {BOTLING_EYE_SHAPE_LABELS[config.eyeShape]}</span>
                </div>
                <SizeSlider
                  steps={BOTLING_EYE_SIZE_STEPS}
                  value={config.eyeSize}
                  defaultIdx={BOTLING_EYE_SIZE_DEFAULT_IDX}
                  tags={BOTLING_EYE_SIZE_TAGS}
                  ariaLabel="Eye size"
                  onCommitStart={pushUndo}
                  onChange={v => updateConfig(prev => ({ ...prev, eyeSize: v }))}
                />
              </div>
              <div className="bs-tiles cols-6">
                {BOTLING_EYE_SHAPES.map(sh => (
                  <button
                    key={sh}
                    type="button"
                    className={`bs-tile${config.eyeShape === sh ? ' active' : ''}`}
                    onClick={() => {
                      if (config.eyeShape === sh) return
                      pushUndo()
                      updateConfig(prev => ({ ...prev, eyeShape: sh }))
                    }}
                  >
                    <span dangerouslySetInnerHTML={{ __html: renderEyeGlyphSvg(sh) }} />
                    <span className="bs-tile-lbl">{BOTLING_EYE_SHAPE_LABELS[sh]}</span>
                  </button>
                ))}
              </div>
              <div className="bs-divider" />
              <div className="bs-slot-hdr">
                <div className="bs-slot-title-wrap">
                  <span className="bs-slot-title">Feeling</span>
                  <span className="bs-slot-active">
                    · {FEELING_OPTIONS.find(f => f.id === config.feeling)?.tip ?? (config.feeling === 'happy' ? 'Calm smiling eyes' : '')}
                  </span>
                </div>
              </div>
              <div className="bs-pills">
                {FEELING_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`bs-pill${config.feeling === opt.id ? ' active' : ''}`}
                    style={{ padding: '5px 10px' }}
                    onClick={() => {
                      if (config.feeling === opt.id) return
                      pushUndo()
                      updateConfig(prev => ({ ...prev, feeling: opt.id }))
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'head' && (
            <>
              {renderSlotHeader(
                'topper',
                'Head',
                BOTLING_TOPPER_LABELS[config.topper] ??
                  packToppers.find(p => p.token === config.topper)?.item.label ??
                  'None'
              )}
              <div className="bs-seg" style={{ alignSelf: 'flex-start' }}>
                {(
                  [
                    ['all', `All (${BOTLING_TOPPERS.length + packToppers.length})`],
                    ['hair', `Hair (${BOTLING_HAIR_TOPPERS.length + packToppers.filter(p => p.item.category === 'hair').length})`],
                    ['hats', `Hats (${BOTLING_HAT_TOPPERS.length + packToppers.filter(p => p.item.category !== 'hair').length})`]
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    className={`bs-seg-btn${headFilter === id ? ' active' : ''}`}
                    onClick={() => setHeadFilter(id)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="bs-tiles cols-6">
                {[
                  { id: '', label: 'None' },
                  ...(headFilter === 'hair'
                    ? [
                        ...BOTLING_HAIR_TOPPERS.map(id => ({ id, label: BOTLING_TOPPER_LABELS[id] })),
                        ...packToppers.filter(p => p.item.category === 'hair').map(p => ({ id: p.token, label: p.item.label }))
                      ]
                    : headFilter === 'hats'
                      ? [
                          ...BOTLING_HAT_TOPPERS.map(id => ({ id, label: BOTLING_TOPPER_LABELS[id] })),
                          ...packToppers.filter(p => p.item.category !== 'hair').map(p => ({ id: p.token, label: p.item.label }))
                        ]
                      : [
                          ...BOTLING_TOPPERS.map(id => ({ id, label: BOTLING_TOPPER_LABELS[id] })),
                          ...packToppers.map(p => ({ id: p.token, label: p.item.label }))
                        ])
                ].map(item => (
                  <button
                    key={item.id || 'none'}
                    type="button"
                    className={`bs-tile${config.topper === item.id ? ' active' : ''}`}
                    onClick={() => selectSlotItem('topper', item.id)}
                  >
                    {item.id ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: renderAccessoryThumbSvg('topper', item.id, slotThumbCfg, 32, `${studioUid}-t-${item.id}`)
                        }}
                      />
                    ) : (
                      <span className="bs-none-glyph">∅</span>
                    )}
                    <span className="bs-tile-lbl">{item.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'face' && (
            <>
              {renderSlotHeader(
                'glasses',
                'Glasses',
                BOTLING_GLASSES_LABELS[config.glasses] ??
                  packGlasses.find(p => p.token === config.glasses)?.item.label ??
                  'None',
                <div className="bs-seg" role="group" aria-label="Lens style">
                  {(
                    [
                      ['clear', 'Clear'],
                      ['sun', 'Sun']
                    ] as const
                  ).map(([id, lbl]) => {
                    const effectiveTint =
                      config.glassesTint === 'auto'
                        ? config.glasses === 'shades'
                          ? 'sun'
                          : 'clear'
                        : config.glassesTint
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={!config.glasses}
                        className={`bs-seg-btn${effectiveTint === id ? ' active' : ''}`}
                        onClick={() => {
                          if (effectiveTint === id) return
                          pushUndo()
                          updateConfig(prev => ({ ...prev, glassesTint: id }))
                        }}
                      >
                        {lbl}
                      </button>
                    )
                  })}
                </div>
              )}
              <div className="bs-tiles cols-6">
                {[
                  { id: '', label: 'None' },
                  ...BOTLING_GLASSES.map(id => ({ id, label: BOTLING_GLASSES_LABELS[id] })),
                  ...packGlasses.map(p => ({ id: p.token, label: p.item.label }))
                ].map(item => (
                  <button
                    key={item.id || 'none'}
                    type="button"
                    className={`bs-tile${config.glasses === item.id ? ' active' : ''}`}
                    onClick={() => selectSlotItem('glasses', item.id)}
                  >
                    {item.id ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: renderAccessoryThumbSvg('glasses', item.id, slotThumbCfg, 32, `${studioUid}-g-${item.id}`)
                        }}
                      />
                    ) : (
                      <span className="bs-none-glyph">∅</span>
                    )}
                    <span className="bs-tile-lbl">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="bs-divider" />

              {renderSlotHeader(
                'flair',
                'Flair',
                BOTLING_FLAIR_LABELS[config.flair] ??
                  packFlairs.find(p => p.token === config.flair)?.item.label ??
                  'None'
              )}
              <div className="bs-tiles cols-5">
                {[
                  { id: '', label: 'None' },
                  ...BOTLING_FLAIRS.map(id => ({ id, label: BOTLING_FLAIR_LABELS[id] })),
                  ...packFlairs.map(p => ({ id: p.token, label: p.item.label }))
                ].map(item => (
                  <button
                    key={item.id || 'none'}
                    type="button"
                    className={`bs-tile${config.flair === item.id ? ' active' : ''}`}
                    onClick={() => selectSlotItem('flair', item.id)}
                  >
                    {item.id ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: renderAccessoryThumbSvg('flair', item.id, slotThumbCfg, 32, `${studioUid}-f-${item.id}`)
                        }}
                      />
                    ) : (
                      <span className="bs-none-glyph">∅</span>
                    )}
                    <span className="bs-tile-lbl">{item.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'neck' && (
            <>
              {renderSlotHeader(
                'neck',
                'Neck',
                BOTLING_NECK_LABELS[config.neck] ??
                  packNecks.find(p => p.token === config.neck)?.item.label ??
                  'None'
              )}
              <div className="bs-tiles cols-4">
                {[
                  { id: '', label: 'None' },
                  ...BOTLING_NECKS.map(id => ({ id, label: BOTLING_NECK_LABELS[id] })),
                  ...packNecks.map(p => ({ id: p.token, label: p.item.label }))
                ].map(item => (
                  <button
                    key={item.id || 'none'}
                    type="button"
                    className={`bs-tile${config.neck === item.id ? ' active' : ''}`}
                    onClick={() => selectSlotItem('neck', item.id)}
                  >
                    {item.id ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: renderAccessoryThumbSvg('neck', item.id, slotThumbCfg, 32, `${studioUid}-n-${item.id}`)
                        }}
                      />
                    ) : (
                      <span className="bs-none-glyph">∅</span>
                    )}
                    <span className="bs-tile-lbl">{item.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Live DNA & Export Bar */}
      {showDnaBar && (
        <BotlingDnaBar
          dna={dna}
          config={config}
          name={name}
          onDnaChange={(_nextDna, nextConfig) => {
            pushUndo()
            updateConfig(() => nextConfig)
          }}
          extraExportActions={extraExportActions}
          toast={toast}
        />
      )}

      {footerSlot && <div className="bs-footer-slot">{footerSlot}</div>}
    </div>
  )
}
