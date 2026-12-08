import { parseBotlingDna, renderBotlingSvg } from '@botlings/core'
import { buildLabel, gearLabel, paths, rotations, signaturePaths, titleLines } from './art.js'
import { foilPaths } from './foil.js'
import {
  mrz,
  normalizeName,
  printedPid,
  project,
  revisionLabel,
  tagOf,
  topFour,
  utcDate,
  type BotportPublic,
  type CoverStyle,
  type PageStyle,
  type PublicFace,
  type SignatureStyle
} from './model.js'

export type Box = { x: number; y: number; width: number; height: number }
export type FontToken = 'heading' | 'label' | 'data' | 'mrz'
export type CardOp = { box: Box } & (
  | { kind: 'background'; cover: CoverStyle; paper: PageStyle }
  | { kind: 'portrait'; dna: string; mutedBody: boolean }
  | { kind: 'art'; art: 'crest' | 'seal' | 'rosette'; theme: CoverStyle }
  | { kind: 'text'; text: string; font: FontToken; tracking: number }
  | { kind: 'callsign'; name: string; tag: string; fontPx: number }
  | { kind: 'signature'; style: SignatureStyle; name: string; scale: number }
  | { kind: 'issuedSeal'; date: string; degrees: number }
  | { kind: 'more'; count: number }
  | { kind: 'rule'; weightPx: number }
  | { kind: 'mrzStrip'; lines: readonly [string, string] }
  | { kind: 'stamp'; face: PublicFace; degrees: number }
)
export type PaintResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: 'context' | 'portrait' | 'tainted' | 'encode'; message: string }
const box = (x: number, y: number, width: number, height: number): Box => ({ x, y, width, height })
const label = (text: string, font: FontToken, b: Box, tracking = 0): CardOp => ({
  kind: 'text',
  text,
  font,
  tracking,
  box: b
})
export function layoutShareCard(input: unknown, registryResolved = false): CardOp[] {
  const p = project(input, registryResolved),
    cfg = parseBotlingDna(p.dna)!,
    top = topFour(p.stamps)
  const ops: CardOp[] = [
    { kind: 'background', cover: p.coverStyle, paper: p.pageStyle, box: box(0, 0, 1080, 1350) },
    { kind: 'art', art: 'crest', theme: p.coverStyle, box: box(58, 26, 104, 104) },
    label('BOTPORT', 'heading', box(186, 23, 430, 77), 10),
    label('OFFICIAL BOTLING PASSPORT', 'label', box(188, 103, 440, 24), 3),
    label('BOTPORT NO.', 'label', box(720, 40, 305, 26), 2),
    label(printedPid(p.pid), 'data', box(720, 75, 305, 45), 1),
    { kind: 'art', art: 'rosette', theme: p.coverStyle, box: box(230, 138, 620, 620) },
    { kind: 'portrait', dna: p.dna, mutedBody: false, box: box(290, 198, 500, 500) },
    { kind: 'portrait', dna: p.dna, mutedBody: true, box: box(898, 208, 96, 96) },
    { kind: 'art', art: 'seal', theme: p.coverStyle, box: box(690, 548, 150, 150) },
    label('REGISTERED AT', 'label', box(70, 206, 325, 26), 2),
    label(p.registeredAt, 'data', box(70, 238, 365, 36)),
    {
      kind: 'callsign',
      name: p.displayName.toUpperCase(),
      tag: '· ' + tagOf(p.pid),
      fontPx: 128,
      box: box(40, 730, 1000, 132)
    },
    {
      kind: 'signature',
      name: p.displayName,
      style: p.signatureStyle,
      scale: 2.6,
      box: box(190, 862, 700, 122)
    },
    { kind: 'rule', weightPx: 2, box: box(50, 984, 980, 2) },
    label('BUILD / GEAR', 'label', box(70, 1001, 320, 24), 2),
    label(
      buildLabel(cfg).split(' · ')[0] + ' · ' + gearLabel(cfg).split(' · ')[0],
      'data',
      box(70, 1032, 320, 42)
    ),
    label('ISSUED · REV', 'label', box(424, 1001, 335, 24), 2),
    label(utcDate(p.createdAt) + ' · ' + revisionLabel(p.revision), 'data', box(424, 1032, 335, 42)),
    label('STAMPS', 'label', box(810, 1001, 200, 24), 2),
    label(
      String(p.stampCount) + (p.worldsCount !== undefined ? ' · ' + p.worldsCount + 'W' : ''),
      'data',
      box(810, 1032, 200, 42)
    )
  ]
  const more = p.stampCount - top.length,
    stripWidth = top.length * 148 + (more ? 124 : 0),
    left = (1080 - stripWidth) / 2
  if (!top.length) {
    ops.push(
      { kind: 'issuedSeal', date: utcDate(p.createdAt), degrees: -8, box: box(307, 1109, 124, 124) },
      label('FRESH ISSUE', 'data', box(450, 1135, 360, 34)),
      label('READY FOR FIRST STAMP', 'label', box(450, 1177, 360, 28), 2)
    )
  }
  top.forEach(({ sig: _, ...face }, i) =>
    ops.push({ kind: 'stamp', face, degrees: rotations[i], box: box(left + 2 + i * 148, 1113, 144, 119) })
  )
  if (more) ops.push({ kind: 'more', count: more, box: box(left + top.length * 148, 1139, 124, 55) })
  ops.push({ kind: 'mrzStrip', lines: mrz(p), box: box(0, 1246, 1080, 104) })
  return ops
}
type Ctx = CanvasRenderingContext2D
type Font = (family: string, size: number, weight?: number) => string
const heading = 'Space Grotesk',
  mono = 'JetBrains Mono'
const scriptFonts = {
  clean: ['Caveat', 27, -3, 600],
  diplomat: ['Sacramento', 30, -5, 400],
  flourish: ['Herr Von Muellerhoff', 38, -6, 400],
  doodle: ['Caveat', 23, -3, 600],
  scribble: ['Herr Von Muellerhoff', 34, 0, 400]
} as const
const radians = (deg: number) => (deg * Math.PI) / 180
const palette = {
  cream: ['#faf7f0', '#f2ece0', '#10213d', '#1d4ed8', '#ffffff', '#1e293b'],
  ice: ['#f6faff', '#e7f0fc', '#0f172a', '#2563eb', '#0f172a', '#93c5fd'],
  obsidian: ['#0d1424', '#090e19', '#f1f5f9', '#60a5fa', '#0f172a', '#bfdbfe']
}
const covers = {
  obsidian: ['#0d1629', '#60a5fa'],
  'navy-gold': ['#10203e', '#f3cf7a'],
  'emerald-gold': ['#0b2a20', '#f3cf7a'],
  'arctic-slate': ['#253247', '#e2e8f0']
}
async function fontsFor(ops: CardOp[], doc: Document): Promise<Font> {
  const text =
    ops
      .flatMap(op =>
        op.kind === 'text'
          ? [op.text]
          : op.kind === 'callsign'
            ? [op.name, op.tag]
            : op.kind === 'mrzStrip'
              ? [...op.lines]
              : op.kind === 'stamp'
                ? [
                    op.face.title,
                    op.face.meta ?? '',
                    op.face.category ?? '',
                    op.face.issuer.toUpperCase(),
                    utcDate(op.face.earnedAt)
                  ]
                : []
      )
      .join(' ') + ' ISSUED VERIFIED LOCAL 0123456789'
  const runs: Array<[string, number, string]> = [
    [heading, 700, text],
    [mono, 600, text],
    [mono, 700, text]
  ]
  for (const op of ops)
    if (op.kind === 'signature') runs.push([scriptFonts[op.style][0], scriptFonts[op.style][3], op.name])
  const loaded = new Set<string>()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      Promise.all(
        runs.map(async ([family, w, run]) => {
          try {
            if ((await doc.fonts.load(w + ' 32px "' + family + '"', run)).length) loaded.add(family + w)
          } catch {
            /* Use measured fallback. */
          }
        })
      ),
      new Promise(resolve => {
        timer = setTimeout(resolve, 5000)
      })
    ])
  } finally {
    clearTimeout(timer)
  }
  const ready = new Set(loaded)
  return (family, px, w = 700) =>
    w +
    ' ' +
    px +
    'px ' +
    (ready.has(family + w)
      ? '"' + family + '"'
      : family === mono
        ? 'monospace'
        : family === heading
          ? 'sans-serif'
          : 'cursive')
}
function runWidth(ctx: Ctx, text: string, tracking: number) {
  return (
    Array.from(text).reduce((w, c) => w + ctx.measureText(c).width, 0) + Math.max(0, text.length - 1) * tracking
  )
}
function tracked(ctx: Ctx, text: string, x: number, y: number, gap: number) {
  for (const c of text) {
    ctx.fillText(c, x, y)
    x += ctx.measureText(c).width + gap
  }
}
function fitLine(
  ctx: Ctx,
  font: Font,
  b: Box,
  text: string,
  family: string,
  px: number,
  gap = 0,
  align = 'left'
) {
  ctx.font = font(family, px)
  const w = runWidth(ctx, text, gap)
  ctx.save()
  const scale = Math.min(1, (b.width - 2) / Math.max(1, w))
  ctx.translate(b.x + (align === 'center' ? (b.width - w * scale) / 2 : 1), b.y + b.height * 0.77)
  ctx.scale(scale, 1)
  tracked(ctx, text, 0, 0, gap)
  ctx.restore()
}
function metrics(ctx: Ctx, text: string, px: number) {
  const m = ctx.measureText(text)
  return {
    l: -(m.actualBoundingBoxLeft ?? px * 0.1),
    r: m.actualBoundingBoxRight ?? m.width + px * 0.1,
    t: -(m.actualBoundingBoxAscent ?? px),
    b: m.actualBoundingBoxDescent ?? px * 0.35,
    advance: m.width
  }
}
export function rotatedBounds(l: number, t: number, r: number, b: number, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const corners = [
    [l, t],
    [r, t],
    [l, b],
    [r, b]
  ].map(([x, y]) => [c * x - s * y, s * x + c * y])
  return {
    left: Math.min(...corners.map(v => v[0])),
    right: Math.max(...corners.map(v => v[0])),
    top: Math.min(...corners.map(v => v[1])),
    bottom: Math.max(...corners.map(v => v[1]))
  }
}
function signature(ctx: Ctx, op: Extract<CardOp, { kind: 'signature' }>, font: Font) {
  const { style, name, scale: k } = op,
    [family, em, deg, w] = scriptFonts[style],
    px = em * k
  ctx.font = font(family, px, w)
  const m = metrics(ctx, name, px),
    size = 18 * k,
    angle = radians(deg),
    stretch = style === 'flourish' ? 1.1 : 1
  const fx = m.advance + 0.18 * px,
    fy = (m.t + m.b - size) / 2
  const scribbleBounds = () => {
    ctx.font = font(family, 34, w)
    const ink = metrics(ctx, name[0].toUpperCase(), 34),
      sx = (114 * k) / 120,
      sy = (42 * k) / 44
    return {
      left: Math.min(0, 8 + ink.l) * sx,
      top: Math.min(0, 31 + ink.t) * sy,
      right: Math.max(120, 8 + ink.r) * sx,
      bottom: Math.max(44, 31 + ink.b) * sy
    }
  }
  const bound =
    style === 'scribble'
      ? scribbleBounds()
      : rotatedBounds(
          m.l * stretch,
          Math.min(m.t, style === 'doodle' ? fy : m.t),
          Math.max(m.r, style === 'doodle' ? fx + size : m.r) * stretch,
          Math.max(m.b, style === 'doodle' ? fy + size : m.b),
          angle
        )
  const width = bound.right - bound.left,
    height = bound.bottom - bound.top
  const short = name.length <= 6
  const bandH = short ? Math.max(op.box.height, Math.ceil(height) + 2) : op.box.height
  const bandW = short ? Math.max(op.box.width, Math.ceil(width) + 2) : op.box.width
  const scale = Math.min(1, (bandW - 2) / Math.max(width, 1), (bandH - 2) / Math.max(height, 1))
  const top = op.box.y + op.box.height - bandH
  const paint = () => {
    ctx.save()
    ctx.translate(
      540 - (scale * (bound.left + bound.right)) / 2,
      top + bandH / 2 - (scale * (bound.top + bound.bottom)) / 2
    )
    ctx.scale(scale, scale)
    ctx.rotate(angle)
    ctx.scale(stretch, 1)
    ctx.font = font(family, px, w)
    ctx.strokeStyle = ctx.fillStyle
    if (style === 'scribble') {
      ctx.scale((114 * k) / 120, (42 * k) / 44)
      ctx.font = font(family, 34, w)
      ctx.fillText(name[0].toUpperCase(), 8, 31)
      const { d, under } = signaturePaths(name)
      ctx.lineWidth = 1.65
      ctx.stroke(new Path2D(d))
      ctx.lineWidth = 1.15
      ctx.stroke(new Path2D(under))
    } else {
      ctx.fillText(name, 0, 0)
      if (style === 'doodle') {
        ctx.translate(fx, fy)
        ctx.scale(size / 24, size / 24)
        ctx.lineWidth = 1.8
        const face = new Path2D()
        face.roundRect(3, 4, 18, 16, 7)
        ctx.stroke(face)
        for (const x of [9.2, 14.8]) {
          ctx.beginPath()
          ctx.arc(x, 11.5, 1.4, 0, 2 * Math.PI)
          ctx.fill()
        }
        ctx.stroke(new Path2D('M9.5 15Q12 17 14.5 15'))
      }
    }
    ctx.restore()
  }
  return { top, paint }
}
export function nameFontSize(advances: readonly number[], tagWidth: number, available: number, maxPx: number) {
  const width = advances.reduce((total, next) => total + next, 0)
  return Math.max(1, Math.min(maxPx, Math.floor(((available - tagWidth - 18) / Math.max(1, width)) * maxPx)))
}
function callsign(
  ctx: Ctx,
  op: Extract<CardOp, { kind: 'callsign' }>,
  font: Font,
  bottom: number,
  accent: string
) {
  ctx.font = font(mono, 52)
  const tagW = runWidth(ctx, op.tag, 1.5),
    tagInk = metrics(ctx, op.tag, 52)
  ctx.font = font(heading, op.fontPx)
  let px = nameFontSize(
    Array.from(op.name, c => ctx.measureText(c).width),
    tagW,
    op.box.width - 2,
    op.fontPx
  )
  for (; px > 1; px--) {
    ctx.font = font(heading, px)
    const n = metrics(ctx, op.name, px),
      width = Math.max(n.r, n.advance) - Math.min(0, n.l) + 18 + tagW
    const t = Math.min(n.t, tagInk.t),
      b = Math.max(n.b, tagInk.b)
    if (width <= op.box.width - 2 && b - t <= bottom - op.box.y - 2) {
      const x = 540 - width / 2 - Math.min(0, n.l),
        y = (bottom + op.box.y - t - b) / 2
      ctx.fillText(op.name, x, y)
      ctx.fillStyle = accent
      ctx.font = font(mono, 52)
      tracked(ctx, op.tag, x + Math.max(n.r, n.advance) + 18, y, 1.5)
      break
    }
  }
}
function foil(ctx: Ctx, op: Extract<CardOp, { kind: 'art' }>, color: string) {
  const { x, y, width, height } = op.box
  ctx.save()
  ctx.translate(x, y)
  if (op.art === 'rosette') {
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.14
    for (let r = 30; r < 310; r += 28) {
      ctx.beginPath()
      ctx.ellipse(310, 310, r, r * 0.96, 0.22, 0, 2 * Math.PI)
      ctx.stroke()
    }
  } else {
    const key = op.art === 'seal' ? 'seal' : op.theme,
      native = key === 'seal' ? 64 : 120
    ctx.scale(width / (key === 'navy-gold' ? 130 : native), height / native)
    const g = ctx.createLinearGradient(0, 0, native, native)
    g.addColorStop(0, key === 'seal' ? '#38bdf8' : '#f8fafc')
    g.addColorStop(0.55, color)
    g.addColorStop(1, key === 'seal' ? '#34d399' : '#e0e7ff')
    for (const part of foilPaths[key]) {
      ctx.save()
      if (part.rotate) {
        const [degrees, cx, cy] = part.rotate
        ctx.translate(cx, cy)
        ctx.rotate(radians(degrees))
        ctx.translate(-cx, -cy)
      }
      ctx.globalAlpha = part.opacity ?? 1
      const path = new Path2D(part.path)
      if (part.fill) {
        ctx.fillStyle = part.fill === 'foil' ? g : part.fill
        ctx.fill(path)
      }
      if (part.weight) {
        ctx.lineWidth = part.weight
        ctx.strokeStyle = g
        ctx.setLineDash(part.dash ?? [])
        ctx.stroke(path)
      }
      ctx.restore()
    }
  }
  ctx.restore()
}
const star =
  new Array(10)
    .fill(0)
    .map((_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        r = i % 2 ? 0.23 : 0.52
      return (i ? 'L' : 'M') + Math.cos(a) * r + ' ' + Math.sin(a) * r
    })
    .join('') + 'Z'
function stamp(ctx: Ctx, op: Extract<CardOp, { kind: 'stamp' }>, font: Font, dark: boolean) {
  const s = op.face,
    b = op.box
  ctx.translate(b.x + b.width / 2, b.y + b.height / 2)
  ctx.rotate(radians(op.degrees))
  ctx.scale(b.width / 140, b.height / 116)
  ctx.translate(-70, -58)
  const ink = {
    cobalt: ['#1d4ed8', '#60a5fa'],
    teal: ['#0f766e', '#2dd4bf'],
    gold: ['#b45309', '#fbbf24'],
    sky: ['#0369a1', '#38bdf8'],
    mint: ['#047857', '#34d399'],
    rose: ['#be123c', '#fb7185']
  }[s.ink][Number(dark)]
  ctx.fillStyle = ctx.strokeStyle = ink
  const path = new Path2D(paths[s.shape])
  ctx.globalAlpha = 0.06
  ctx.fill(path)
  ctx.globalAlpha = s.tier === 'local' ? 0.82 : 1
  ctx.lineWidth = 2.3
  ctx.setLineDash(s.tier === 'local' ? [6, 4] : [])
  ctx.stroke(path)
  ctx.save()
  ctx.translate(70, 58)
  ctx.scale(0.89, 0.89)
  ctx.translate(-70, -58)
  ctx.lineWidth = 1.25
  ctx.setLineDash(s.tier === 'ranked' ? [3, 2] : [])
  ctx.stroke(path)
  ctx.restore()
  function line(text: string, y: number, px: number, width: number, family = mono) {
    text = text.toUpperCase()
    ctx.font = font(family, px)
    const advances = Array.from(text, c => (c === '★' ? px : ctx.measureText(c).width))
    const total = advances.reduce((a, b) => a + b, 0)
    ctx.save()
    ctx.translate(70, y)
    ctx.scale(Math.min(1, width / Math.max(1, total)), 1)
    let x = -total / 2
    Array.from(text).forEach((c, i) => {
      if (c === '★') {
        ctx.save()
        ctx.translate(x + px / 2, -px * 0.4)
        ctx.scale(px, px)
        ctx.fill(new Path2D(star))
        ctx.restore()
      } else ctx.fillText(c, x, 0)
      x += advances[i]
    })
    ctx.restore()
  }
  line(s.category ?? '', 32, 6.7, 70)
  const lines = titleLines(s.title)
  lines.forEach((l, i) => line(l, (lines.length === 1 ? 58 : 51) + 12 * i, 12, 88, heading))
  line(s.meta ?? '', 73, 7.3, 88)
  line(s.issuer, 84, 6.7, 74)
  line(
    (s.tier === 'verified' ? 'VERIFIED · ' : s.tier === 'local' ? 'UNVERIFIED · ' : '') + utcDate(s.earnedAt),
    93,
    5.7,
    59
  )
}
class PaintFailure extends Error {
  constructor(
    readonly code: 'context' | 'portrait' | 'tainted',
    message: string
  ) {
    super(message)
  }
}
async function portrait(ctx: Ctx, op: Extract<CardOp, { kind: 'portrait' }>) {
  const b = op.box,
    doc = ctx.canvas.ownerDocument
  const markup = renderBotlingSvg(op.dna, {
    size: b.width,
    animated: false,
    mutedBody: op.mutedBody,
    idPrefix: 'card' + crypto.getRandomValues(new Uint32Array(1))[0]
  })
  const svg = new DOMParser().parseFromString(markup, 'image/svg+xml')
  if (
    svg.documentElement.namespaceURI !== 'http://www.w3.org/2000/svg' ||
    svg.doctype ||
    Array.from(svg.childNodes).some(node => node.nodeType === 7) ||
    svg.querySelector('parsererror,script,foreignObject,image,style,animate,animateTransform,set') ||
    Array.from(svg.querySelectorAll('*')).some(el =>
      Array.from(el.attributes).some(a => {
        if (/^on/i.test(a.localName) || a.name === 'xml:base' || a.localName === 'src') return true
        if (a.localName === 'href') return !/^#[\w.-]+$/.test(a.value)
        const withoutFragments = a.value.replace(/url\(\s*(['"]?)#[\w.-]+\1\s*\)/gi, '')
        return /url\s*\(|@import|\\\\/i.test(withoutFragments)
      })
    )
  )
    throw new PaintFailure('portrait', 'Portrait contains an unsupported resource')
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    await new Promise<void>((ok, fail) => {
      image.onload = () => ok()
      image.onerror = () => fail(new PaintFailure('portrait', 'Portrait decode failed'))
      image.src = url
    })
    const scratch = doc.createElement('canvas')
    scratch.width = b.width
    scratch.height = b.height
    const sc = scratch.getContext('2d')
    if (!sc) throw new PaintFailure('context', 'Canvas unavailable')
    sc.drawImage(image, 0, 0, b.width, b.height)
    try {
      sc.getImageData(0, 0, 1, 1)
    } catch {
      throw new PaintFailure('tainted', 'Portrait pixels unavailable')
    }
    ctx.globalAlpha = op.mutedBody ? 0.22 : 1
    ctx.drawImage(scratch, b.x, b.y)
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function paintShareCard(ops: CardOp[], canvas: HTMLCanvasElement): Promise<PaintResult<void>> {
  try {
    canvas.width = 1080
    canvas.height = 1350
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new PaintFailure('context', 'Canvas unavailable')
    const font = await fontsFor(ops, canvas.ownerDocument),
      bg = ops.find(o => o.kind === 'background')!
    const [base, end, fg, accent, mrzBg, mrzFg] = palette[bg.paper],
      [leather, metal] = covers[bg.cover]
    const sig = ops.find(op => op.kind === 'signature'),
      fitted = sig && signature(ctx, sig, font)
    for (const op of ops) {
      ctx.save()
      try {
        const b = op.box
        ctx.fillStyle = fg
        switch (op.kind) {
          case 'background': {
            const paper = ctx.createLinearGradient(0, 0, 1080, 1350)
            paper.addColorStop(0, base)
            paper.addColorStop(1, end)
            ctx.fillStyle = paper
            ctx.fillRect(0, 0, 1080, 1350)
            ctx.save()
            ctx.strokeStyle = accent
            ctx.globalAlpha = 0.06
            ctx.lineWidth = 2
            for (let r = 32; r < 1660; r += 34) {
              ctx.beginPath()
              ctx.arc(842, 405, r, 0, 2 * Math.PI)
              ctx.stroke()
            }
            ctx.restore()
            const g = ctx.createLinearGradient(0, 0, 1080, 156)
            g.addColorStop(0, leather)
            g.addColorStop(0.65, '#080f19')
            g.addColorStop(1, leather)
            ctx.fillStyle = g
            ctx.fillRect(0, 0, 1080, 156)
            ctx.fillStyle = metal
            ctx.fillRect(0, 153, 1080, 3)
            break
          }
          case 'portrait':
            await portrait(ctx, op)
            break
          case 'art':
            foil(ctx, op, op.art === 'rosette' ? accent : op.art === 'seal' ? '#3b82f6' : metal)
            break
          case 'text':
            ctx.fillStyle = b.y < 156 ? metal : op.font === 'label' ? accent : fg
            fitLine(ctx, font, b, op.text, op.font === 'heading' ? heading : mono, b.height * 0.78, op.tracking)
            break
          case 'signature':
            ctx.fillStyle = { cream: '#163063', ice: '#1e40af', obsidian: '#93c5fd' }[bg.paper]
            fitted?.paint()
            break
          case 'callsign':
            callsign(ctx, op, font, fitted?.top ?? 862, accent)
            break
          case 'rule':
            ctx.fillStyle = accent
            ctx.fillRect(b.x, b.y, b.width, op.weightPx)
            break
          case 'stamp':
            stamp(ctx, op, font, bg.paper === 'obsidian')
            break
          case 'more':
            fitLine(ctx, font, b, '+' + op.count, mono, 35, 0, 'center')
            break
          case 'issuedSeal':
            ctx.translate(b.x + b.width / 2, b.y + b.height / 2)
            ctx.rotate(radians(op.degrees))
            ctx.strokeStyle = ctx.fillStyle = accent
            ctx.lineWidth = 2.3
            for (const r of [56, 49]) {
              ctx.beginPath()
              ctx.arc(0, 0, r, 0, 2 * Math.PI)
              ctx.stroke()
              ctx.setLineDash([3, 3])
            }
            fitLine(ctx, font, box(-48, -23, 96, 27), 'ISSUED', heading, 19, 1, 'center')
            fitLine(ctx, font, box(-43, 6, 86, 18), op.date, mono, 10, 0, 'center')
            break
          case 'mrzStrip':
            ctx.fillStyle = mrzBg
            ctx.fillRect(b.x, b.y, b.width, b.height)
            ctx.fillStyle = mrzFg
            op.lines.forEach((l, i) =>
              fitLine(ctx, font, box(40, 1256 + 40 * i, 1000, 38), l, mono, 25, 4, 'center')
            )
            break
        }
      } finally {
        ctx.restore()
      }
    }
    return { ok: true, value: undefined }
  } catch (error) {
    return {
      ok: false,
      code: error instanceof PaintFailure ? error.code : 'context',
      message: error instanceof Error ? error.message : 'Unable to paint card'
    }
  }
}
export async function exportShareCardPng(
  data: BotportPublic,
  registryResolved = false
): Promise<PaintResult<Blob>> {
  try {
    const canvas = document.createElement('canvas'),
      paint = await paintShareCard(layoutShareCard(data, registryResolved), canvas)
    if (!paint.ok) return paint
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    return blob ? { ok: true, value: blob } : { ok: false, code: 'encode', message: 'PNG encoding failed' }
  } catch {
    return { ok: false, code: 'encode', message: 'PNG encoding failed' }
  }
}
export const cardFilename = (name: string) =>
  (normalizeName(name)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'botling') + '-botport.png'
export function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  try {
    Object.assign(document.createElement('a'), { href: url, download: name }).click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}
export async function sharePreparedFile(file: File) {
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] })
      return
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return
  }
  downloadFile(file, file.name)
}
