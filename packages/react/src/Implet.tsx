import { studioPack } from '@implets/core/studio-pack'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, type CSSProperties, type RefObject } from 'react'
import {
  registerPack, botPhaseOffset, encodeImpletDna, mountImpletSvg, renderImpletSvg, resolveImpletInput, type ImpletConfig,
  type ImpletMood, type ImpletPoseState
} from '@implets/core'

registerPack(studioPack)

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/** An SSR-stable id prefix that is safe to embed in SVG ids. */
export function useSvgId(prefix: string): string {
  const id = useId()
  return useMemo(() => prefix + id.replace(/[^A-Za-z0-9_-]/g, ''), [prefix, id])
}

export interface ImpletProps {
  /** Implet DNA string (`v2:...`) — takes precedence over `seed`. */
  dna?: string
  /** Deterministic seed (agent name, handle, repo) when `dna` is omitted. */
  seed?: string
  /** Direct partial config object (overrides `dna`/`seed`). */
  config?: Partial<ImpletConfig>
  /** Rendered pixel width & height (default: 64). */
  size?: number
  /** Active expression / work mood override. */
  mood?: ImpletMood
  /** Enable live blinking & gaze tracking (default: true). */
  animated?: boolean
  /** Point this Implet's gaze at a specific DOM element or viewport point. */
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

/** Viewport centre of a `lookAt` target, or null when there is nothing visible to look at. */
function lookPoint(target: ImpletProps['lookAt']): { x: number; y: number } | null {
  if (!target) return null
  const isElement = typeof Element !== 'undefined' && target instanceof Element
  if (!isElement && 'x' in target && 'y' in target && typeof target.x === 'number' && typeof target.y === 'number') return target
  const el = 'current' in target ? target.current : isElement ? target : null
  const r = el?.getBoundingClientRect()
  return r && (r.width > 0 || r.height > 0) ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null
}

export function Implet({
  dna, seed = 'implet', config, size = 64, mood, animated = true, lookAt = null, shy = false,
  sleepOnTabBlur = false, waveDelayMs = 0, lightX, lightY, exploded = false, className, style, title
}: ImpletProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null)
  const poseRef = useRef<ImpletPoseState>({ ax: 0, ay: 0, blink: 1 })
  const idPrefix = useSvgId('br')
  // The mounted runtime reads these every frame, so prop changes never re-mount the SVG.
  const lookAtRef = useRef(lookAt)
  const shyRef = useRef(shy)
  lookAtRef.current = lookAt
  shyRef.current = shy

  const input = config ?? dna ?? seed
  const canonicalKey = useMemo(() => encodeImpletDna(resolveImpletInput(input)), [input])
  // Keep the first phase so the blink/idle rhythm survives later edits to the look.
  const phase = useRef<number | null>(null)
  phase.current ??= botPhaseOffset(typeof input === 'string' ? input : canonicalKey)

  const svgMarkup = useMemo(
    () => renderImpletSvg(canonicalKey, { size, mood, animated, phase: phase.current!, lightX, lightY, idPrefix, ariaLabel: title }),
    [canonicalKey, size, mood, animated, lightX, lightY, idPrefix, title]
  )
  const innerHtml = useMemo(() => ({ __html: svgMarkup }), [svgMarkup])

  useIsomorphicLayoutEffect(() => {
    const svg = hostRef.current?.querySelector('svg[data-bot]') as SVGSVGElement | null | undefined
    if (!svg || !animated) return
    return mountImpletSvg(svg, {
      waveDelayMs,
      sleepOnTabBlur,
      poseState: poseRef.current,
      getShy: () => shyRef.current,
      getLookTarget: () => lookPoint(lookAtRef.current)
    })
  }, [svgMarkup, animated, waveDelayMs, sleepOnTabBlur])

  return (
    <span
      ref={hostRef}
      title={title}
      className={['implet-host', exploded ? 'implet-exploded' : '', className].filter(Boolean).join(' ')}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 0, verticalAlign: 'middle', ...style }}
      dangerouslySetInnerHTML={innerHtml}
    />
  )
}
