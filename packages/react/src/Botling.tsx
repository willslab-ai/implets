import { useEffect, useId, useLayoutEffect, useMemo, useRef, type CSSProperties, type RefObject } from 'react'
import {
  botPhaseOffset,
  encodeBotlingDna,
  mountBotlingSvg,
  renderBotlingSvg,
  resolveBotlingInput,
  type BotlingConfig,
  type BotlingMood,
  type BotlingPoseState
} from '@botlings/core'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export interface BotlingProps {
  /** Botling DNA string (`v1:...`) — takes precedence over `seed`. */
  dna?: string
  /** Deterministic seed (agent name, handle, repo) when `dna` is omitted. */
  seed?: string
  /** Direct partial config object (overrides `dna`/`seed`). */
  config?: Partial<BotlingConfig>
  /** Rendered pixel width & height (default: 64). */
  size?: number
  /** Active expression / work mood override. */
  mood?: BotlingMood
  /** Enable live blinking & gaze tracking (default: true). */
  animated?: boolean
  /** Point this Botling's gaze at a specific DOM element or viewport point. */
  lookAt?: RefObject<Element | null> | Element | { x: number; y: number } | null
  /** Close eyes and look away (e.g., password input focus). */
  shy?: boolean
  /** Fall asleep on hidden tab and startle awake on return. */
  sleepOnTabBlur?: boolean
  /** Optional pointer wave propagation delay in ms (for Crowd Waves demo). */
  waveDelayMs?: number
  /** Custom 3D key-light X/Y offset in [-1..1]. */
  lightX?: number
  lightY?: number
  /** Spread SVG layers apart in mid-air while keeping live gaze active. */
  exploded?: boolean
  className?: string
  style?: CSSProperties
  title?: string
}

export function Botling({
  dna,
  seed = 'botling',
  config,
  size = 64,
  mood,
  animated = true,
  lookAt = null,
  shy = false,
  sleepOnTabBlur = false,
  waveDelayMs = 0,
  lightX,
  lightY,
  exploded = false,
  className,
  style,
  title
}: BotlingProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null)
  const poseRef = useRef<BotlingPoseState>({ ax: 0, ay: 0, blink: 1 })
  const reactId = useId()
  const idPrefix = useMemo(() => `br${reactId.replace(/[^A-Za-z0-9_-]/g, '')}`, [reactId])
  const lookAtRef = useRef(lookAt)
  const shyRef = useRef(shy)
  lookAtRef.current = lookAt
  shyRef.current = shy

  const input = config ?? dna ?? seed
  const canonicalKey = useMemo(() => {
    const resolved = resolveBotlingInput(input)
    return encodeBotlingDna(resolved)
  }, [input])
  const initialPhaseRef = useRef<number | null>(null)
  if (initialPhaseRef.current === null) {
    initialPhaseRef.current = botPhaseOffset(typeof input === 'string' ? input : canonicalKey)
  }
  const phase = initialPhaseRef.current

  const svgMarkup = useMemo(
    () =>
      renderBotlingSvg(canonicalKey, {
        size,
        mood,
        animated,
        phase,
        lightX,
        lightY,
        idPrefix,
        ariaLabel: title
      }),
    [canonicalKey, size, mood, animated, phase, lightX, lightY, idPrefix, title]
  )

  const innerHtml = useMemo(() => ({ __html: svgMarkup }), [svgMarkup])
  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current
    if (!host) return
    const svg = host.querySelector('svg[data-bot]') as SVGSVGElement | null
    if (!svg || !animated) return

    return mountBotlingSvg(svg, {
      waveDelayMs,
      sleepOnTabBlur,
      poseState: poseRef.current,
      getShy: () => shyRef.current,
      getLookTarget: () => {
        const cur = lookAtRef.current
        if (!cur) return null
        const isElement = typeof Element !== 'undefined' && cur instanceof Element
        if (!isElement && 'x' in cur && 'y' in cur && typeof cur.x === 'number' && typeof cur.y === 'number') {
          return cur
        }
        const el = 'current' in cur ? cur.current : isElement ? cur : null
        if (!el) return null
        const r = el.getBoundingClientRect()
        return r.width > 0 || r.height > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null
      }
    })
  }, [svgMarkup, animated, waveDelayMs, sleepOnTabBlur])

  return (
    <span
      ref={hostRef}
      title={title}
      className={['botling-host', exploded ? 'botling-exploded' : '', className].filter(Boolean).join(' ')}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 0,
        verticalAlign: 'middle',
        ...style
      }}
      dangerouslySetInnerHTML={innerHtml}
    />
  )
}
