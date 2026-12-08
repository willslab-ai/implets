import * as B from '@botlings/core'
import {
  covers,
  defaults,
  papers,
  signatures,
  integer,
  mrz,
  normalizeName,
  oneOf,
  printedPid,
  registrarCode,
  revisionLabel,
  tagOf,
  utcDate,
  type BotportPublic,
  type CoverStyle,
  type PublicFace,
  type SignatureStyle,
  type Styles
} from './model.js'

export const escapeText = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
export const rotations = [-6, 5, 4, -4] as const
export const paths = {
  hex: 'M32 6H108L135 58 108 110H32L5 58Z',
  circle: 'M125 58a55 55 0 1 1-110 0 55 55 0 1 1 110 0Z',
  rect: 'M12 9H128Q136 9 136 17V99Q136 107 128 107H12Q4 107 4 99V17Q4 9 12 9Z',
  seal:
    Array.from({ length: 40 }, (_, i) => {
      const a = (i * Math.PI) / 20,
        r = i % 2 ? 49 : 56
      return (i ? 'L' : 'M') + (70 + r * Math.sin(a)).toFixed(2) + ' ' + (58 - r * Math.cos(a)).toFixed(2)
    }).join('') + 'Z',
  banner: 'M6 17Q70 -1 134 17V99Q70 117 6 99Z'
}
export function titleLines(text: string) {
  const words = text.trim().split(/\s+/)
  if (text.length <= 12) return [text]
  if (words.length === 1) return [text.slice(0, 10), text.slice(10)]
  let cut = 1
  for (let i = 2; i < words.length; i++)
    if (
      Math.abs(words.slice(0, i).join(' ').length - text.length / 2) <
      Math.abs(words.slice(0, cut).join(' ').length - text.length / 2)
    )
      cut = i
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]
}
function hashStr(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
export function signaturePaths(name: string) {
  const h = hashStr(name.toLowerCase()),
    loops = Math.min(7, Math.max(3, name.length))
  let x = 30,
    d = 'M 26 30'
  for (let i = 0; i < loops; i++) {
    const bit = (h >>> (i * 3)) & 7,
      peak = i % 2 === 0 ? 8 + (bit % 10) : 24 + (bit % 12),
      step = 9 + (bit % 6)
    d += ` Q ${(x + step * 0.4).toFixed(1)} ${peak}, ${(x + step).toFixed(1)} ${(25 + (bit - 3) * 1.4).toFixed(1)}`
    x += step
  }
  d += ` Q ${x + 12} 14, ${Math.min(116, x + 18)} 23`
  const under = `M 14 37 Q ${Math.round(x * 0.55)} 31, ${Math.min(114, x + 10)} 35`
  return { d, under }
}
export const buildLabel = (c: B.BotlingConfig) =>
  `${B.BOTLING_VARIANT_LABELS[c.variant].toUpperCase()} · ${c.finish === 'gloss' ? 'GLOSS' : 'MATTE'}`
export function gearLabel(c: B.BotlingConfig) {
  const g = [
    c.topper && B.BOTLING_TOPPER_LABELS[c.topper as keyof typeof B.BOTLING_TOPPER_LABELS],
    c.glasses && B.BOTLING_GLASSES_LABELS[c.glasses as keyof typeof B.BOTLING_GLASSES_LABELS],
    c.neck && B.BOTLING_NECK_LABELS[c.neck as keyof typeof B.BOTLING_NECK_LABELS],
    c.flair && B.BOTLING_FLAIR_LABELS[c.flair as keyof typeof B.BOTLING_FLAIR_LABELS]
  ].filter(Boolean)
  return g.slice(0, 2).join(' · ').toUpperCase() || 'NONE'
}
export type BioData = Pick<
  BotportPublic,
  'pid' | 'dna' | 'displayName' | 'registeredAt' | 'createdAt' | 'revision' | 'stampCount'
> &
  Styles & { registrarCode?: string }
export function createArt() {
  const prefix = 'bp' + crypto.getRandomValues(new Uint32Array(2)).join('-')
  let counter = 0
  const uid = (part: string) => prefix + '-' + part + ++counter
  const esc = escapeText
  /* ---------- foil crests (exact prototype geometry, unique gradient ids) ---------- */
  function crest(cover: CoverStyle, w = 94) {
    const id = uid('cr'),
      g = `url(#${id})`
    const grad = (a: string, b: string, c: string, d: string) =>
      `<defs><linearGradient id="${id}" x1="12%" y1="8%" x2="88%" y2="92%"><stop offset="0%" stop-color="${a}"/><stop offset="38%" stop-color="${b}"/><stop offset="72%" stop-color="${c}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>`
    if (cover === 'navy-gold')
      return `<svg viewBox="0 0 130 120" width="${w}" height="${(w * 120) / 130}" fill="none" aria-hidden="true">${grad('#fef3c7', '#f3cf7a', '#c99332', '#fde68a')}
<path d="M35 95 C14 78, 12 42, 34 22" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/><path d="M95 95 C116 78, 118 42, 96 22" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/>
<g fill="${g}" opacity=".9"><ellipse cx="22" cy="76" rx="5.5" ry="2.2" transform="rotate(-38 22 76)"/><ellipse cx="18" cy="61" rx="5.8" ry="2.2" transform="rotate(-14 18 61)"/><ellipse cx="20" cy="45" rx="5.5" ry="2.2" transform="rotate(14 20 45)"/><ellipse cx="27" cy="31" rx="5.2" ry="2.1" transform="rotate(38 27 31)"/><ellipse cx="108" cy="76" rx="5.5" ry="2.2" transform="rotate(38 108 76)"/><ellipse cx="112" cy="61" rx="5.8" ry="2.2" transform="rotate(14 112 61)"/><ellipse cx="110" cy="45" rx="5.5" ry="2.2" transform="rotate(-14 110 45)"/><ellipse cx="103" cy="31" rx="5.2" ry="2.1" transform="rotate(-38 103 31)"/></g>
<path d="M65 24 L90 34 V62 C90 80, 77 92, 65 98 C53 92, 40 80, 40 62 V34 Z" stroke="${g}" stroke-width="1.9" fill="rgba(243,207,122,0.08)"/><rect x="48" y="44" width="34" height="32" rx="14" stroke="${g}" stroke-width="1.9"/><rect x="57" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/><rect x="68.2" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/>
<path d="M65 9 L67.2 14.2 L72.8 14.8 L68.5 18.4 L69.8 23.8 L65 21 L60.2 23.8 L61.5 18.4 L57.2 14.8 L62.8 14.2 Z" fill="${g}"/><path d="M44 102 Q65 110 86 102" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/></svg>`
    if (cover === 'emerald-gold')
      return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#fef3c7', '#f3cf7a', '#c99332', '#a7f3d0')}
<circle cx="60" cy="60" r="46" stroke="${g}" stroke-width="1.5"/><circle cx="60" cy="60" r="39" stroke="${g}" stroke-width=".9" stroke-dasharray="2 3" opacity=".7"/><ellipse cx="60" cy="60" rx="22" ry="46" stroke="${g}" stroke-width=".9" opacity=".45"/><line x1="14" y1="60" x2="106" y2="60" stroke="${g}" stroke-width=".9" opacity=".45"/>
<path d="M60 6 L63 14 L60 12 L57 14 Z M60 114 L63 106 L60 108 L57 106 Z M6 60 L14 57 L12 60 L14 63 Z M114 60 L106 57 L108 60 L106 63 Z" fill="${g}"/><circle cx="60" cy="60" r="26" fill="rgba(9,35,27,0.88)" stroke="${g}" stroke-width="1.6"/><rect x="43" y="44" width="34" height="32" rx="14" stroke="${g}" stroke-width="1.9"/><rect x="52" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/><rect x="63.2" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/></svg>`
    if (cover === 'arctic-slate')
      return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#ffffff', '#cbd5e1', '#94a3b8', '#f1f5f9')}
<polygon points="60,10 95,25 110,60 95,95 60,110 25,95 10,60 25,25" stroke="${g}" stroke-width="1.4" fill="rgba(255,255,255,0.03)"/><polygon points="60,19 89,31 101,60 89,89 60,101 31,89 19,60 31,31" stroke="${g}" stroke-width=".9" stroke-dasharray="3 3" opacity=".6"/><rect x="38" y="39" width="44" height="42" rx="17" stroke="${g}" stroke-width="2.1"/><rect x="49.5" y="54" width="6" height="10" rx="3" fill="${g}"/><rect x="64.5" y="54" width="6" height="10" rx="3" fill="${g}"/><path d="M60 27 L62 32 L60 31 L58 32 Z" fill="${g}"/></svg>`
    return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#e0f2fe', '#60a5fa', '#3b82f6', '#bfdbfe')}
<circle cx="60" cy="60" r="50" stroke="${g}" stroke-width="1.2" stroke-dasharray="2.5 3.5" opacity=".75"/><circle cx="60" cy="60" r="42" stroke="${g}" stroke-width="1.5"/><ellipse cx="60" cy="60" rx="52" ry="20" stroke="${g}" stroke-width="1" opacity=".45" transform="rotate(-24 60 60)"/><ellipse cx="60" cy="60" rx="52" ry="20" stroke="${g}" stroke-width="1" opacity=".45" transform="rotate(24 60 60)"/>
<rect x="37" y="38" width="46" height="44" rx="18" stroke="${g}" stroke-width="2.2" fill="rgba(59,130,246,0.10)"/><rect x="49" y="53" width="6.5" height="10.5" rx="3.2" fill="${g}"/><rect x="64.5" y="53" width="6.5" height="10.5" rx="3.2" fill="${g}"/><path d="M49 34 L52 26 L60 31 L68 26 L71 34 Z" stroke="${g}" stroke-width="1.7" stroke-linejoin="round" fill="rgba(96,165,250,0.18)"/>
<circle cx="60" cy="10" r="2" fill="${g}"/><circle cx="60" cy="110" r="2" fill="${g}"/><circle cx="10" cy="60" r="2" fill="${g}"/><circle cx="110" cy="60" r="2" fill="${g}"/></svg>`
  }
  const chip = (w = 30) =>
    `<svg viewBox="0 0 38 24" width="${w}" height="${(w * 24) / 38}" fill="none" aria-hidden="true" style="color:var(--cv-solid)"><rect x="1.25" y="1.25" width="35.5" height="21.5" rx="2.5" stroke="currentColor" stroke-width="1.6"/><line x1="1.5" y1="12" x2="12.2" y2="12" stroke="currentColor" stroke-width="1.6"/><line x1="25.8" y1="12" x2="36.5" y2="12" stroke="currentColor" stroke-width="1.6"/><circle cx="19" cy="12" r="5.6" stroke="currentColor" stroke-width="1.6"/></svg>`
  /* simplified mini cover icon: leatherette + spine + inner frame + foil bot face (no text) */
  const MINI = {
    obsidian: {
      bg: ['#16233d', '#0b1220', '#070b14'],
      foil: ['#e0f2fe', '#60a5fa', '#3b82f6'],
      line: 'rgba(96,165,250,.55)'
    },
    'navy-gold': {
      bg: ['#1a2f57', '#10203e', '#0a162c'],
      foil: ['#fef3c7', '#f3cf7a', '#c99332'],
      line: 'rgba(243,207,122,.55)'
    },
    'emerald-gold': {
      bg: ['#12402f', '#0b2a20', '#071c15'],
      foil: ['#fef3c7', '#f3cf7a', '#c99332'],
      line: 'rgba(243,207,122,.5)'
    },
    'arctic-slate': {
      bg: ['#34445e', '#253247', '#151e2d'],
      foil: ['#ffffff', '#cbd5e1', '#94a3b8'],
      line: 'rgba(226,232,240,.55)'
    }
  }
  function miniCover(cover: CoverStyle = 'obsidian', w = 18) {
    const m = MINI[cover] || MINI.obsidian,
      a = uid('mb'),
      f = uid('mf')
    return `<svg viewBox="0 0 30 40" width="${w}" height="${(w * 4) / 3}" aria-hidden="true" style="display:block;flex-shrink:0;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45))">
<defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.bg[0]}"/><stop offset=".55" stop-color="${m.bg[1]}"/><stop offset="1" stop-color="${m.bg[2]}"/></linearGradient>
<linearGradient id="${f}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.foil[0]}"/><stop offset=".5" stop-color="${m.foil[1]}"/><stop offset="1" stop-color="${m.foil[2]}"/></linearGradient></defs>
<rect x=".5" y=".5" width="29" height="39" rx="3" ry="3" fill="url(#${a})" stroke="${m.line}" stroke-width=".8"/>
<rect x=".5" y=".5" width="3.2" height="39" rx="1.5" fill="#000" opacity=".38"/>
<rect x="5.6" y="3.2" width="21.4" height="33.6" rx="1.6" fill="none" stroke="${m.line}" stroke-width=".55" opacity=".7"/>
<circle cx="16.3" cy="18" r="8.6" fill="none" stroke="url(#${f})" stroke-width=".7" stroke-dasharray="1.4 1.6" opacity=".85"/>
<rect x="10.6" y="12.8" width="11.4" height="10.4" rx="4.3" fill="rgba(59,130,246,.12)" stroke="url(#${f})" stroke-width="1.35"/>
<rect x="13.3" y="16.1" width="1.9" height="3.4" rx=".95" fill="url(#${f})"/><rect x="17.4" y="16.1" width="1.9" height="3.4" rx=".95" fill="url(#${f})"/>
<rect x="11.5" y="31" width="9.6" height="2" rx="1" fill="url(#${f})" opacity=".55"/></svg>`
  }
  function seal(w = 52) {
    const id = uid('hs'),
      g = `url(#${id})`
    return `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#34d399"/></linearGradient></defs>
<circle cx="32" cy="32" r="28" stroke="${g}" stroke-width="1.3" stroke-dasharray="3 2.5"/><circle cx="32" cy="32" r="22" stroke="${g}" stroke-width="1.4" fill="rgba(59,130,246,0.10)"/><rect x="21.5" y="23" width="21" height="19" rx="8.5" stroke="${g}" stroke-width="1.5"/><circle cx="28.5" cy="32" r="1.9" fill="${g}"/><circle cx="35.5" cy="32" r="1.9" fill="${g}"/><path d="M32 6 V11 M32 53 V58 M6 32 H11 M53 32 H58" stroke="${g}" stroke-width="1.3" stroke-linecap="round"/></svg>`
  }

  /* ---------- signatures ---------- */
  const doodleFace = (k: number) =>
    `<svg viewBox="0 0 24 24" width="${18 * k}" height="${18 * k}" fill="none"><rect x="3" y="4" width="18" height="16" rx="7" stroke="currentColor" stroke-width="1.8"/><circle cx="9.2" cy="11.5" r="1.4" fill="currentColor"/><circle cx="14.8" cy="11.5" r="1.4" fill="currentColor"/><path d="M9.5 15 Q12 17 14.5 15" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`
  function sigHtml(style: SignatureStyle, raw: string, k = 1) {
    const name = (raw || '').trim() || 'Botling',
      n = esc(name)
    if (style === 'clean') return `<span class="sig sig-clean" style="font-size:${27 * k}px">${n}</span>`
    if (style === 'diplomat') return `<span class="sig sig-diplomat" style="font-size:${30 * k}px">${n}</span>`
    if (style === 'flourish') return `<span class="sig sig-flourish" style="font-size:${38 * k}px">${n}</span>`
    if (style === 'doodle')
      return `<span class="sig sig-doodle" style="font-size:${23 * k}px">${n}${doodleFace(k)}</span>`
    const initial = esc(name[0].toUpperCase()),
      { d, under } = signaturePaths(name)
    return `<span class="sig"><svg viewBox="0 0 120 44" width="${114 * k}" height="${42 * k}" fill="none" style="display:block"><text x="8" y="31" fill="currentColor" font-family="Herr Von Muellerhoff, cursive" font-size="34">${initial}</text><path d="${d}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path d="${under}" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity=".72"/></svg></span>`
  }

  function stampSvg(s: PublicFace, w: number, rot = 0) {
    const path = Object.hasOwn(paths, s.shape) ? paths[s.shape] : paths.rect
    const ink = ['cobalt', 'teal', 'gold', 'sky', 'mint', 'rose'].includes(s.ink) ? s.ink : 'cobalt'
    const width = Math.max(1, Math.min(300, Number(w) || 100)),
      angle = Math.max(-8, Math.min(8, Number(rot) || 0))
    const line = (value: string, y: number, size: number, wide = 88) =>
      `<text x="70" y="${y}" font-size="${Math.min(size, wide / (Math.max(1, value.length) * 0.75))}">${esc(value.toUpperCase())}</text>`
    const lines = titleLines(s.title)
    return `<div class="stamp ink-${ink}" style="transform:rotate(${angle}deg);opacity:${s.tier === 'local' ? 0.82 : 1}"><svg viewBox="0 0 140 116" width="${width}" height="${(width * 116) / 140}" fill="none" role="img" aria-label="${esc(s.title + ' · ' + s.issuer + ' · ' + s.tier)}"><path d="${path}" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-width="2.3" ${s.tier === 'local' ? 'stroke-dasharray="6 4"' : ''}/><path d="${path}" transform="translate(70 58) scale(.89) translate(-70 -58)" stroke="currentColor" stroke-width="1.25" ${s.tier === 'ranked' ? 'stroke-dasharray="3 2"' : ''}/><g text-anchor="middle" fill="currentColor" font-family="JetBrains Mono, monospace" font-weight="600">${line(s.category || '', 32, 6.7, 70)}<g font-family="Space Grotesk, sans-serif" font-weight="700">${lines.map((t, i) => line(t, (lines.length === 1 ? 58 : 51) + 12 * i, 12)).join('')}</g>${line(s.meta || '', 73, 7.3)}${line(s.issuer, 84, 6.7, 74)}${line((s.tier === 'verified' ? 'VERIFIED · ' : s.tier === 'local' ? 'UNVERIFIED · ' : '') + utcDate(s.earnedAt), 93, 5.7, 59)}</g></svg></div>`
  }
  const botSvg = (cfg: B.BotlingConfig, size: number, live = false, mutedBody = false) =>
    B.renderBotlingSvg(cfg, { size, mutedBody, animated: live, idPrefix: uid('b') })
  function coverHtml(cover: CoverStyle, opts: { w?: number; h?: number; crestW?: number } = {}) {
    const { w = 200, h = 300, crestW = 84 } = opts
    return `<div class="bp-cover cv-${cover}" style="width:${w}px;min-height:${h}px"><div><div class="org">BOTLINGS</div><div class="reg">UNIVERSAL REGISTRY</div></div>${crest(cover, crestW)}<div><div class="title foil">BOTPORT</div><div class="sub">OFFICIAL BOTLING PASSPORT</div></div><div class="foot">${chip(28)}<span class="ser">OPEN STANDARD · S01</span></div></div>`
  }
  function bioHtml(p: BioData, live = false) {
    const [m1, m2] = mrz(p)
    const cfg = B.parseBotlingDna(p.dna) ?? B.DEFAULT_BOTLING_CONFIG
    const pend = !p.pid
    return `<div class="bp-bio paper ip-${p.pageStyle}">
  <div class="bp-hdr"><div><span class="bp-badge">BOTPORT // BIO DATA</span><span class="bp-pill">TYPE B</span></div><span class="bp-no${pend ? ' pending' : ''}">${printedPid(p.pid)}</span></div>
  <div class="bp-body">
    <div class="bp-photo"><div class="ghost">${botSvg(cfg, 28, false, true)}</div><div class="portrait" ${live ? 'data-live' : ''}>${botSvg(cfg, 116, !!live)}</div><div class="seal">${seal(48)}</div></div>
    <div class="bp-fields">
      <div class="span"><div class="bp-lbl">Callsign / Bearer</div><div class="bp-val-lg"><span>${esc((p.displayName || '').toUpperCase() || '—')}</span><span class="bp-tag">· ${tagOf(p.pid)}</span></div></div>
      <div><div class="bp-lbl">Build / Shell</div><div class="bp-val">${buildLabel(cfg)}</div></div>
      <div><div class="bp-lbl">Equipped Gear</div><div class="bp-val">${gearLabel(cfg)}</div></div>
      <div><div class="bp-lbl">Registered At <span class="bp-lock">🔒</span></div><div class="bp-val bp-reg"><i></i>${esc(p.registeredAt)}</div></div>
      <div><div class="bp-lbl">Issued · Rev</div><div class="bp-val">${pend ? 'ON ISSUE · R01' : `${utcDate(p.createdAt)} · ${revisionLabel(p.revision)}`}</div></div>
      <div class="span"><div class="bp-lbl">Bearer Signature</div><div class="bp-sigrow">${sigHtml(p.signatureStyle, p.displayName, 0.92)}<span class="bp-pill">${p.stampCount} STAMPS</span></div></div>
    </div>
  </div>
  <div class="bp-mrz"><div>${esc(m1)}</div><div>${esc(m2)}</div></div>
</div>`
  }

  return { crest, seal, miniCover, coverHtml, bioHtml, stampSvg, sigHtml }
}

export function renderBotportCover(cover: CoverStyle = 'obsidian') {
  return createArt().coverHtml(oneOf(covers, cover) ? cover : 'obsidian', { w: 400, h: 568, crestW: 190 })
}
export function renderBotportMiniCover(cover: CoverStyle = 'obsidian', width = 18) {
  return createArt().miniCover(
    oneOf(covers, cover) ? cover : 'obsidian',
    Number.isFinite(width) ? Math.max(1, Math.min(400, width)) : 18
  )
}
export function renderDraftBio(fields: Partial<BioData>) {
  const pid = typeof fields.pid === 'string' && /^[0-9A-HJKMNP-TV-Z]{10}$/.test(fields.pid) ? fields.pid : ''
  const reg = typeof fields.registeredAt === 'string' ? fields.registeredAt : 'SELF-ISSUED'
  return createArt().bioHtml({
    ...defaults,
    ...fields,
    pid,
    displayName: normalizeName(fields.displayName).slice(0, 14),
    pageStyle: oneOf(papers, fields.pageStyle) ? fields.pageStyle : 'cream',
    signatureStyle: oneOf(signatures, fields.signatureStyle) ? fields.signatureStyle : 'clean',
    registeredAt: reg,
    registrarCode: registrarCode(reg, fields.registrarCode),
    dna: fields.dna || '',
    revision: integer(fields.revision, 1, 9999) ? fields.revision : 1,
    createdAt: integer(fields.createdAt, 0, 253402300799999) ? fields.createdAt : 0,
    stampCount: integer(fields.stampCount, 0, 1000000) ? fields.stampCount : 0
  })
}

export function renderSignature(style: SignatureStyle, name: string, scale = 1) {
  return createArt().sigHtml(
    oneOf(signatures, style) ? style : 'clean',
    normalizeName(name).slice(0, 14),
    Number.isFinite(scale) ? Math.min(4, Math.max(0.1, scale)) : 1
  )
}

export function renderCrest(cover: CoverStyle) {
  return createArt().crest(oneOf(covers, cover) ? cover : 'obsidian', 26)
}
