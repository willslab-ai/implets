// Construct once per mount with a document-unique prefix. Pure helpers can run without a DOM.
function createBotportArt(B, prefix) {
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  if (!/^[a-z][a-z0-9-]{0,30}$/i.test(prefix)) throw new Error('Invalid mount prefix');
  let UIDN = 0;
  const uid = (p) => `${prefix}-${p}${++UIDN}`;

  const COVERS = [
    ['obsidian', 'Obsidian Cobalt', '#0d1629', '#60a5fa'],
    ['navy-gold', 'Midnight Gold', '#10203e', '#f3cf7a'],
    ['emerald-gold', 'Emerald Gold', '#0b2a20', '#f3cf7a'],
    ['arctic-slate', 'Arctic Slate', '#253247', '#e2e8f0'],
  ];
  const PAGES = [
    ['obsidian', 'Obsidian Holo', '#0d1424'],
    ['cream', 'Banknote Cream', '#f5efe3'],
    ['ice', 'Ice Polycarbonate', '#e7f0fc'],
  ];
  const SIGS = [
    ['clean', 'Clean Script'],
    ['diplomat', 'Diplomat'],
    ['flourish', 'High Art'],
    ['scribble', 'Wild Scribble'],
    ['doodle', 'Bot Doodle'],
  ];

  /* ---------- foil crests (exact prototype geometry, unique gradient ids) ---------- */
  function crest(cover, w = 94) {
    const id = uid('cr'),
      g = `url(#${id})`;
    const grad = (a, b, c, d) =>
      `<defs><linearGradient id="${id}" x1="12%" y1="8%" x2="88%" y2="92%"><stop offset="0%" stop-color="${a}"/><stop offset="38%" stop-color="${b}"/><stop offset="72%" stop-color="${c}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>`;
    if (cover === 'navy-gold')
      return `<svg viewBox="0 0 130 120" width="${w}" height="${(w * 120) / 130}" fill="none" aria-hidden="true">${grad('#fef3c7', '#f3cf7a', '#c99332', '#fde68a')}
<path d="M35 95 C14 78, 12 42, 34 22" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/><path d="M95 95 C116 78, 118 42, 96 22" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/>
<g fill="${g}" opacity=".9"><ellipse cx="22" cy="76" rx="5.5" ry="2.2" transform="rotate(-38 22 76)"/><ellipse cx="18" cy="61" rx="5.8" ry="2.2" transform="rotate(-14 18 61)"/><ellipse cx="20" cy="45" rx="5.5" ry="2.2" transform="rotate(14 20 45)"/><ellipse cx="27" cy="31" rx="5.2" ry="2.1" transform="rotate(38 27 31)"/><ellipse cx="108" cy="76" rx="5.5" ry="2.2" transform="rotate(38 108 76)"/><ellipse cx="112" cy="61" rx="5.8" ry="2.2" transform="rotate(14 112 61)"/><ellipse cx="110" cy="45" rx="5.5" ry="2.2" transform="rotate(-14 110 45)"/><ellipse cx="103" cy="31" rx="5.2" ry="2.1" transform="rotate(-38 103 31)"/></g>
<path d="M65 24 L90 34 V62 C90 80, 77 92, 65 98 C53 92, 40 80, 40 62 V34 Z" stroke="${g}" stroke-width="1.9" fill="rgba(243,207,122,0.08)"/><rect x="48" y="44" width="34" height="32" rx="14" stroke="${g}" stroke-width="1.9"/><rect x="57" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/><rect x="68.2" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/>
<path d="M65 9 L67.2 14.2 L72.8 14.8 L68.5 18.4 L69.8 23.8 L65 21 L60.2 23.8 L61.5 18.4 L57.2 14.8 L62.8 14.2 Z" fill="${g}"/><path d="M44 102 Q65 110 86 102" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    if (cover === 'emerald-gold')
      return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#fef3c7', '#f3cf7a', '#c99332', '#a7f3d0')}
<circle cx="60" cy="60" r="46" stroke="${g}" stroke-width="1.5"/><circle cx="60" cy="60" r="39" stroke="${g}" stroke-width=".9" stroke-dasharray="2 3" opacity=".7"/><ellipse cx="60" cy="60" rx="22" ry="46" stroke="${g}" stroke-width=".9" opacity=".45"/><line x1="14" y1="60" x2="106" y2="60" stroke="${g}" stroke-width=".9" opacity=".45"/>
<path d="M60 6 L63 14 L60 12 L57 14 Z M60 114 L63 106 L60 108 L57 106 Z M6 60 L14 57 L12 60 L14 63 Z M114 60 L106 57 L108 60 L106 63 Z" fill="${g}"/><circle cx="60" cy="60" r="26" fill="rgba(9,35,27,0.88)" stroke="${g}" stroke-width="1.6"/><rect x="43" y="44" width="34" height="32" rx="14" stroke="${g}" stroke-width="1.9"/><rect x="52" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/><rect x="63.2" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/></svg>`;
    if (cover === 'arctic-slate')
      return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#ffffff', '#cbd5e1', '#94a3b8', '#f1f5f9')}
<polygon points="60,10 95,25 110,60 95,95 60,110 25,95 10,60 25,25" stroke="${g}" stroke-width="1.4" fill="rgba(255,255,255,0.03)"/><polygon points="60,19 89,31 101,60 89,89 60,101 31,89 19,60 31,31" stroke="${g}" stroke-width=".9" stroke-dasharray="3 3" opacity=".6"/><rect x="38" y="39" width="44" height="42" rx="17" stroke="${g}" stroke-width="2.1"/><rect x="49.5" y="54" width="6" height="10" rx="3" fill="${g}"/><rect x="64.5" y="54" width="6" height="10" rx="3" fill="${g}"/><path d="M60 27 L62 32 L60 31 L58 32 Z" fill="${g}"/></svg>`;
    return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#e0f2fe', '#60a5fa', '#3b82f6', '#bfdbfe')}
<circle cx="60" cy="60" r="50" stroke="${g}" stroke-width="1.2" stroke-dasharray="2.5 3.5" opacity=".75"/><circle cx="60" cy="60" r="42" stroke="${g}" stroke-width="1.5"/><ellipse cx="60" cy="60" rx="52" ry="20" stroke="${g}" stroke-width="1" opacity=".45" transform="rotate(-24 60 60)"/><ellipse cx="60" cy="60" rx="52" ry="20" stroke="${g}" stroke-width="1" opacity=".45" transform="rotate(24 60 60)"/>
<rect x="37" y="38" width="46" height="44" rx="18" stroke="${g}" stroke-width="2.2" fill="rgba(59,130,246,0.10)"/><rect x="49" y="53" width="6.5" height="10.5" rx="3.2" fill="${g}"/><rect x="64.5" y="53" width="6.5" height="10.5" rx="3.2" fill="${g}"/><path d="M49 34 L52 26 L60 31 L68 26 L71 34 Z" stroke="${g}" stroke-width="1.7" stroke-linejoin="round" fill="rgba(96,165,250,0.18)"/>
<circle cx="60" cy="10" r="2" fill="${g}"/><circle cx="60" cy="110" r="2" fill="${g}"/><circle cx="10" cy="60" r="2" fill="${g}"/><circle cx="110" cy="60" r="2" fill="${g}"/></svg>`;
  }
  const chip = (w = 30) =>
    `<svg viewBox="0 0 38 24" width="${w}" height="${(w * 24) / 38}" fill="none" aria-hidden="true" style="color:var(--cv-solid)"><rect x="1.25" y="1.25" width="35.5" height="21.5" rx="2.5" stroke="currentColor" stroke-width="1.6"/><line x1="1.5" y1="12" x2="12.2" y2="12" stroke="currentColor" stroke-width="1.6"/><line x1="25.8" y1="12" x2="36.5" y2="12" stroke="currentColor" stroke-width="1.6"/><circle cx="19" cy="12" r="5.6" stroke="currentColor" stroke-width="1.6"/></svg>`;
  /* simplified mini cover icon: leatherette + spine + inner frame + foil bot face (no text) */
  const MINI = {
    obsidian: {
      bg: ['#16233d', '#0b1220', '#070b14'],
      foil: ['#e0f2fe', '#60a5fa', '#3b82f6'],
      line: 'rgba(96,165,250,.55)',
    },
    'navy-gold': {
      bg: ['#1a2f57', '#10203e', '#0a162c'],
      foil: ['#fef3c7', '#f3cf7a', '#c99332'],
      line: 'rgba(243,207,122,.55)',
    },
    'emerald-gold': {
      bg: ['#12402f', '#0b2a20', '#071c15'],
      foil: ['#fef3c7', '#f3cf7a', '#c99332'],
      line: 'rgba(243,207,122,.5)',
    },
    'arctic-slate': {
      bg: ['#34445e', '#253247', '#151e2d'],
      foil: ['#ffffff', '#cbd5e1', '#94a3b8'],
      line: 'rgba(226,232,240,.55)',
    },
  };
  function miniCover(cover = 'obsidian', w = 18) {
    const m = MINI[cover] || MINI.obsidian,
      a = uid('mb'),
      f = uid('mf');
    return `<svg viewBox="0 0 30 40" width="${w}" height="${(w * 4) / 3}" aria-hidden="true" style="display:block;flex-shrink:0;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.45))">
<defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.bg[0]}"/><stop offset=".55" stop-color="${m.bg[1]}"/><stop offset="1" stop-color="${m.bg[2]}"/></linearGradient>
<linearGradient id="${f}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.foil[0]}"/><stop offset=".5" stop-color="${m.foil[1]}"/><stop offset="1" stop-color="${m.foil[2]}"/></linearGradient></defs>
<rect x=".5" y=".5" width="29" height="39" rx="3" ry="3" fill="url(#${a})" stroke="${m.line}" stroke-width=".8"/>
<rect x=".5" y=".5" width="3.2" height="39" rx="1.5" fill="#000" opacity=".38"/>
<rect x="5.6" y="3.2" width="21.4" height="33.6" rx="1.6" fill="none" stroke="${m.line}" stroke-width=".55" opacity=".7"/>
<circle cx="16.3" cy="18" r="8.6" fill="none" stroke="url(#${f})" stroke-width=".7" stroke-dasharray="1.4 1.6" opacity=".85"/>
<rect x="10.6" y="12.8" width="11.4" height="10.4" rx="4.3" fill="rgba(59,130,246,.12)" stroke="url(#${f})" stroke-width="1.35"/>
<rect x="13.3" y="16.1" width="1.9" height="3.4" rx=".95" fill="url(#${f})"/><rect x="17.4" y="16.1" width="1.9" height="3.4" rx=".95" fill="url(#${f})"/>
<rect x="11.5" y="31" width="9.6" height="2" rx="1" fill="url(#${f})" opacity=".55"/></svg>`;
  }
  function seal(w = 52) {
    const id = uid('hs'),
      g = `url(#${id})`;
    return `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#34d399"/></linearGradient></defs>
<circle cx="32" cy="32" r="28" stroke="${g}" stroke-width="1.3" stroke-dasharray="3 2.5"/><circle cx="32" cy="32" r="22" stroke="${g}" stroke-width="1.4" fill="rgba(59,130,246,0.10)"/><rect x="21.5" y="23" width="21" height="19" rx="8.5" stroke="${g}" stroke-width="1.5"/><circle cx="28.5" cy="32" r="1.9" fill="${g}"/><circle cx="35.5" cy="32" r="1.9" fill="${g}"/><path d="M32 6 V11 M32 53 V58 M6 32 H11 M53 32 H58" stroke="${g}" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  }

  /* ---------- signatures ---------- */
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  const doodleFace = (k) => `<svg viewBox="0 0 24 24" width="${18 * k}" height="${18 * k}" fill="none"><rect x="3" y="4" width="18" height="16" rx="7" stroke="currentColor" stroke-width="1.8"/><circle cx="9.2" cy="11.5" r="1.4" fill="currentColor"/><circle cx="14.8" cy="11.5" r="1.4" fill="currentColor"/><path d="M9.5 15 Q12 17 14.5 15" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  function sigHtml(style, raw, k = 1) {
    const name = (raw || '').trim() || 'Botling',
      n = esc(name);
    if (style === 'clean') return `<span class="sig sig-clean" style="font-size:${27 * k}px">${n}</span>`;
    if (style === 'diplomat') return `<span class="sig sig-diplomat" style="font-size:${30 * k}px">${n}</span>`;
    if (style === 'flourish') return `<span class="sig sig-flourish" style="font-size:${38 * k}px">${n}</span>`;
    if (style === 'doodle')
      return `<span class="sig sig-doodle" style="font-size:${23 * k}px">${n}${doodleFace(k)}</span>`;
    const initial = esc(name[0].toUpperCase()),
      h = hashStr(name.toLowerCase()),
      loops = Math.min(7, Math.max(3, name.length));
    let x = 30,
      d = 'M 26 30';
    for (let i = 0; i < loops; i++) {
      const bit = (h >>> (i * 3)) & 7,
        peak = i % 2 === 0 ? 8 + (bit % 10) : 24 + (bit % 12),
        step = 9 + (bit % 6);
      d += ` Q ${(x + step * 0.4).toFixed(1)} ${peak}, ${(x + step).toFixed(1)} ${(25 + (bit - 3) * 1.4).toFixed(1)}`;
      x += step;
    }
    d += ` Q ${x + 12} 14, ${Math.min(116, x + 18)} 23`;
    const under = `M 14 37 Q ${Math.round(x * 0.55)} 31, ${Math.min(114, x + 10)} 35`;
    return `<span class="sig"><svg viewBox="0 0 120 44" width="${114 * k}" height="${42 * k}" fill="none" style="display:block"><text x="8" y="31" fill="currentColor" font-family="Herr Von Muellerhoff, cursive" font-size="34">${initial}</text><path d="${d}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path d="${under}" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity=".72"/></svg></span>`;
  }

  /* ---------- stamps (issuer-agnostic, tiered) ---------- */
  const STAMPS = [
    ['heist_vault', 'rect', 'Inside Job', 'Vault Cracker', '★ ★ ★', 'sky', 'verified'],
    ['lab_explorer', 'seal', 'Arcade', 'Arcade Tourist', 'Three worlds', 'gold', 'verified'],
    ['drop_crown', 'hex', 'Botling Drop', 'Crown Stacker', 'Normal', 'cobalt', 'ranked'],
    ['surv_crown', 'circle', 'Botling Survivor', 'Crown Survivor', '150S', 'teal', 'ranked'],
    ['drop_clutch', 'banner', 'Botling Drop', 'Zap Survivor', '', 'rose', 'local'],
  ].map(([stampId, shape, category, title, meta, ink, tier]) => ({
    stampId,
    shape,
    category,
    title,
    meta,
    ink,
    tier,
    issuer: 'example.com',
  }));
  const ROTS = [-6, 5, 4, -4];
  const tierOrder = { verified: 0, ranked: 1, local: 2 };
  const paths = {
    hex: 'M32 6H108L135 58 108 110H32L5 58Z',
    circle: 'M125 58a55 55 0 1 1-110 0 55 55 0 1 1 110 0Z',
    rect: 'M12 9H128Q136 9 136 17V99Q136 107 128 107H12Q4 107 4 99V17Q4 9 12 9Z',
    seal:
      Array.from({ length: 40 }, (_, i) => {
        const a = (i * Math.PI) / 20,
          r = i % 2 ? 49 : 56;
        return (i ? 'L' : 'M') + (70 + r * Math.sin(a)).toFixed(2) + ' ' + (58 - r * Math.cos(a)).toFixed(2);
      }).join('') + 'Z',
    banner: 'M6 17Q70 -1 134 17V99Q70 117 6 99Z',
  };
  function utcDate(ms) {
    const iso = new Date(ms).toISOString();
    return (
      iso.slice(8, 10) +
      ' ' +
      ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][
        Number(iso.slice(5, 7)) - 1
      ] +
      ' ' +
      iso.slice(2, 4)
    );
  }
  function titleLines(text) {
    const words = text.trim().split(/\s+/);
    if (text.length <= 12) return [text];
    if (words.length === 1) return [text.slice(0, 10), text.slice(10)];
    let cut = 1;
    for (let i = 2; i < words.length; i++)
      if (
        Math.abs(words.slice(0, i).join(' ').length - text.length / 2) <
        Math.abs(words.slice(0, cut).join(' ').length - text.length / 2)
      )
        cut = i;
    return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
  }
  function stampSvg(s, w, rot = 0) {
    const path = Object.hasOwn(paths, s.shape) ? paths[s.shape] : paths.rect;
    const ink = ['cobalt', 'teal', 'gold', 'sky', 'mint', 'rose'].includes(s.ink) ? s.ink : 'cobalt';
    const width = Math.max(1, Math.min(300, Number(w) || 100)),
      angle = Math.max(-8, Math.min(8, Number(rot) || 0));
    const line = (value, y, size, wide = 88) =>
      `<text x="70" y="${y}" font-size="${Math.min(size, wide / (Math.max(1, value.length) * 0.75))}">${esc(value.toUpperCase())}</text>`;
    const lines = titleLines(s.title);
    return `<div class="stamp ink-${ink}" style="transform:rotate(${angle}deg);opacity:${s.tier === 'local' ? 0.82 : 1}"><svg viewBox="0 0 140 116" width="${width}" height="${(width * 116) / 140}" fill="none" role="img" aria-label="${esc(s.title + ' · ' + s.issuer + ' · ' + s.tier)}"><path d="${path}" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-width="2.3" ${s.tier === 'local' ? 'stroke-dasharray="6 4"' : ''}/><path d="${path}" transform="translate(70 58) scale(.89) translate(-70 -58)" stroke="currentColor" stroke-width="1.25" ${s.tier === 'ranked' ? 'stroke-dasharray="3 2"' : ''}/><g text-anchor="middle" fill="currentColor" font-family="JetBrains Mono, monospace" font-weight="600">${line(s.category || '', 32, 6.7, 70)}<g font-family="Space Grotesk, sans-serif" font-weight="700">${lines.map((t, i) => line(t, (lines.length === 1 ? 58 : 51) + 12 * i, 12)).join('')}</g>${line(s.meta || '', 73, 7.3)}${line(s.issuer, 84, 6.7, 74)}${line((s.tier === 'verified' ? 'VERIFIED · ' : '') + utcDate(s.earnedAt), 93, 5.7, 59)}</g></svg></div>`;
  }
  const compareText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const identityOrder = (a, b) => compareText(a.issuer, b.issuer) || compareText(a.stampId, b.stampId);
  function chronological(stamps) {
    const sorted = [...stamps].sort((a, b) => a.earnedAt - b.earnedAt || identityOrder(a, b));
    const seen = new Set();
    return sorted.filter((s) => {
      const key = s.issuer + '/' + s.stampId;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  // Only the bundled hosted fixtures model registry-resolved faces. Imported
  // documents retain their claims for backup, separately from what we paint.
  const effectiveStamps = (bot, stamps = bot.stamps) =>
    bot.registryFixture && bot.reg !== 'SELF-ISSUED' ? stamps : stamps.map(s => ({ ...s, tier: 'local' }));
  const topStamps = (bot, n) =>
    chronological(effectiveStamps(bot))
      .sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier] || b.earnedAt - a.earnedAt || identityOrder(a, b))
      .slice(0, n);
  function sampleStamps(n, issuedAt = Date.UTC(2026, 11, 7)) {
    return Array.from({ length: n }, (_, i) => ({
      ...STAMPS[i % STAMPS.length],
      issuer: i < 5 ? 'example.com' : 'world' + Math.floor(i / 5) + '.example.com',
      earnedAt: issuedAt + i * 60000,
    }));
  }
  const visaCount = (n) => 2 * Math.ceil((Math.ceil(n / 4) + 1) / 2);

  /* ---------- Botling data ---------- */
  function mkBot(o) {
    const cfg = { ...B.DEFAULT_BOTLING_CONFIG, ...o.cfg };
    return { ...o, cfg, dna: B.encodeBotlingDna(cfg) };
  }
  const BOTS = [
    mkBot({
      id: 'will',
      registryFixture: true,
      name: 'Will',
      pid: '7K4M9P2Q8R',
      reg: 'EXAMPLE.COM',
      issued: '07 DEC 2026',
      createdAt: Date.UTC(2026, 11, 7),
      rev: 4,
      total: 14,
      worlds: 3,
      cfg: {
        variant: 'squircle',
        finish: 'gloss',
        color: '#3b82f6',
        eyeShape: 'round',
        topper: 'crown',
        glasses: 'visor',
      },
      stamps: sampleStamps(14),
      records: [
        { game: 'Botling Drop', label: 'Highest stack', value: '28', detail: 'Normal' },
        { game: 'Inside Job', label: 'Best clear', value: '11.42 s', detail: 'The Vault' },
      ],
      theme: { cover: 'obsidian', page: 'cream', sig: 'flourish' },
    }),
    mkBot({
      id: 'gizmo',
      registryFixture: true,
      name: 'Gizmo',
      pid: '9TBW4H6C1M',
      reg: 'WORLD.EXAMPLE.COM',
      issued: '28 NOV 2026',
      createdAt: Date.UTC(2026, 10, 28),
      rev: 2,
      total: 6,
      worlds: 2,
      cfg: {
        variant: 'hex',
        finish: 'clay',
        color: '#10b981',
        eyeShape: 'pill',
        topper: 'cap',
        glasses: 'shades',
        neck: 'headphones',
      },
      stamps: sampleStamps(6, Date.UTC(2026, 10, 28)),
      theme: { cover: 'arctic-slate', page: 'ice', sig: 'scribble' },
    }),
    mkBot({
      id: 'mochi',
      name: 'Mochi',
      pid: '3QXA7N2K5D',
      reg: 'SELF-ISSUED',
      issued: '07 DEC 2026',
      createdAt: Date.UTC(2026, 11, 7),
      rev: 1,
      total: 0,
      worlds: 0,
      cfg: {
        variant: 'pebble',
        finish: 'clay',
        color: '#f9a8d4',
        eyeShape: 'happy',
        topper: 'bow-hair',
        flair: 'blush',
        neck: 'pearls',
      },
      stamps: [],
      theme: { cover: 'navy-gold', page: 'obsidian', sig: 'doodle' },
    }),
  ];
  const pidFmt = (pid) => (pid ? `BP-${pid.slice(0, 4)}-${pid.slice(4, 8)}` : 'BP-····-····');
  const tagOf = (pid) => (pid ? pid.slice(0, 3) : '···');
  const buildLabel = (c) =>
    `${B.BOTLING_VARIANT_LABELS[c.variant].toUpperCase()} · ${c.finish === 'gloss' ? 'GLOSS' : 'MATTE'}`;
  function gearLabel(c) {
    const g = [
      c.topper && B.BOTLING_TOPPER_LABELS[c.topper],
      c.glasses && B.BOTLING_GLASSES_LABELS[c.glasses],
      c.neck && B.BOTLING_NECK_LABELS[c.neck],
      c.flair && B.BOTLING_FLAIR_LABELS[c.flair],
    ].filter(Boolean);
    return g.slice(0, 2).join(' · ').toUpperCase() || 'NONE';
  }
  function mrz(bot) {
    const code = bot.reg === 'SELF-ISSUED' ? 'SLF'
      : /^[A-Z]{3}$/.test(bot.registrarCode) ? bot.registrarCode
      : bot.reg.split('.')[0].toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X');
    const name = bot.name.toUpperCase().replace(/[^A-Z0-9]/g, '<');
    const first = ('P<' + code + name).padEnd(44, '<').slice(0, 44);
    if (!bot.pid) return [first, 'BP' + '<'.repeat(10) + code + '<'.repeat(29)];
    const date = new Date(bot.createdAt).toISOString().slice(2, 10).replaceAll('-', '');
    const check = (field) =>
      [...field].reduce((sum, c, i) => sum + (c === '<' ? 0 : parseInt(c, 36)) * [7, 3, 1][i % 3], 0) % 10;
    const line = 'BP' + bot.pid + code + date + check(date) + 'B991231' + check('991231');
    return [
      first,
      line.padEnd(42, '<') + String(Math.min(99, bot.rev || 1)).padStart(2, '0'),
    ];
  }
  const botSvg = (cfg, size, live = false, mutedBody = false) =>
    B.renderBotlingSvg(cfg, { size, mutedBody, animated: live, idPrefix: uid('b') });
  const revStr = (r) => 'R' + String(r).padStart(2, '0');

  /* ---------- UI-size booklet pieces ---------- */
  function coverHtml(cover, opts = {}) {
    const { w = 200, h = 300, crestW = 84 } = opts;
    return `<div class="bp-cover cv-${cover}" style="width:${w}px;min-height:${h}px"><div><div class="org">BOTLINGS</div><div class="reg">UNIVERSAL REGISTRY</div></div>${crest(cover, crestW)}<div><div class="title foil">BOTPORT</div><div class="sub">OFFICIAL BOTLING PASSPORT</div></div><div class="foot">${chip(28)}<span class="ser">OPEN STANDARD · S01</span></div></div>`;
  }
  function bioHtml(bot, st, opts = {}) {
    const [m1, m2] = mrz(bot);
    const pend = !bot.pid;
    return `<div class="bp-bio paper ip-${st.page}">
  <div class="bp-hdr"><div><span class="bp-badge">BOTPORT // BIO DATA</span><span class="bp-pill">TYPE B</span></div><span class="bp-no${pend ? ' pending' : ''}">${pidFmt(bot.pid)}</span></div>
  <div class="bp-body">
    <div class="bp-photo"><div class="ghost">${botSvg(bot.cfg, 28, false, true)}</div><div class="portrait" ${opts.live ? 'data-live' : ''}>${botSvg(bot.cfg, 116, !!opts.live)}</div><div class="seal">${seal(48)}</div></div>
    <div class="bp-fields">
      <div class="span"><div class="bp-lbl">Callsign / Bearer</div><div class="bp-val-lg"><span>${esc((bot.name || '').toUpperCase() || '—')}</span><span class="bp-tag">· ${tagOf(bot.pid)}</span></div></div>
      <div><div class="bp-lbl">Build / Shell</div><div class="bp-val">${buildLabel(bot.cfg)}</div></div>
      <div><div class="bp-lbl">Equipped Gear</div><div class="bp-val">${gearLabel(bot.cfg)}</div></div>
      <div><div class="bp-lbl">Registered At <span class="bp-lock">🔒</span></div><div class="bp-val bp-reg"><i></i>${esc(bot.reg)}</div></div>
      <div><div class="bp-lbl">Issued · Rev</div><div class="bp-val">${pend ? 'ON ISSUE · R01' : `${bot.issued} · ${revStr(bot.rev)}`}</div></div>
      <div class="span"><div class="bp-lbl">Bearer Signature</div><div class="bp-sigrow">${sigHtml(st.sig, bot.name, 0.92)}<span class="bp-pill">${bot.total} STAMPS</span></div></div>
    </div>
  </div>
  <div class="bp-mrz"><div>${esc(m1)}</div><div>${esc(m2)}</div></div>
</div>`;
  }

  /* ---------- 1080x1350 share cards ---------- */
  function freshBlock(bot, size = 1) {
    return `<div class="sc-fresh" style="transform:scale(${size})"><svg viewBox="0 0 124 124" width="130" height="130" fill="none" class="ink-cobalt" style="transform:rotate(-8deg)"><circle cx="62" cy="62" r="56" stroke="currentColor" stroke-width="2.3" fill="currentColor" fill-opacity="0.06"/><circle cx="62" cy="62" r="49" stroke="currentColor" stroke-width="1" stroke-dasharray="2.5 2.5"/><text x="62" y="58" text-anchor="middle" fill="currentColor" font-family="Space Grotesk" font-size="15" font-weight="700" letter-spacing="1">ISSUED</text><text x="62" y="74" text-anchor="middle" fill="currentColor" font-family="JetBrains Mono" font-size="6.5">${esc(bot.issued)}</text></svg><div>FRESH ISSUE<br>READY FOR FIRST STAMP</div></div>`;
  }
  /* fit helpers: keep long callsigns / signatures inside their column */
  // Conservative advances in ems for the supported Latin callsign alphabet.
  const advances = Object.fromEntries(
    [
      ['MW', 1.05],
      ['IJilj .', 0.44],
      ['ABCDEFGHKNOPQRSTUVXYZ', 0.79],
      ['0123456789', 0.69],
      ['mw', 0.91],
      ['-_', 0.64],
    ].flatMap(([chars, w]) => [...chars].map((c) => [c, w])),
  );
  const advance = (text) => [...text].reduce((sum, c) => sum + (advances[c] || 0.65), 0);
  function nameFont(name, box, max, tag = '', tagPx = 0) {
    const occupied = tag ? 18 + tag.length * tagPx * 0.69 : 0;
    return Math.min(max, Math.floor((box - occupied) / Math.max(1, advance(name.toUpperCase()))));
  }
  function sigFit(style, name, width, cap, height = 96) {
    const em = { clean: 27, diplomat: 30, flourish: 38, doodle: 23 }[style] || 34;
    const w = style === 'scribble' ? 114 : em * (advance(name) * 1.15 + (style === 'doodle' ? 1.4 : 0.3));
    const h = style === 'scribble' ? 42 : em * 1.25;
    const a = (({ clean: 3, diplomat: 5, flourish: 6, doodle: 3 }[style] || 0) * Math.PI) / 180;
    // Leave ink clearance around the CSS line box for cursive ascenders and swashes.
    return Math.min(
      cap,
      (width - 12) / (w * Math.cos(a) + h * Math.sin(a)),
      (height - 16) / (h * Math.cos(a) + w * Math.sin(a)),
    );
  }
  function cardA(bot, st) {
    const [m1, m2] = mrz(bot),
      tops = topStamps(bot, 3);
    const NAME = bot.name.toUpperCase();
    return `<div class="sc sc-cov cv-${st.cover} ip-${st.page}"><div class="sc-tex"></div><div class="sc-frame"></div>
  <div class="sca-head"><div class="sca-org">BOTLINGS · UNIVERSAL REGISTRY</div><div class="sca-title foil">BOTPORT</div><div class="sca-sub">OFFICIAL BOTLING PASSPORT</div></div>
  <div class="sca-page paper-lg">
    <div class="sca-hdr"><span>BOTPORT // BIO DATA</span><span class="no">${pidFmt(bot.pid)}</span></div>
    <div class="sca-body">
      <div class="sca-photo"><div class="ghost">${botSvg(bot.cfg, 70, false, true)}</div>${botSvg(bot.cfg, 320)}<div class="seal">${seal(126)}</div></div>
      <div class="sca-fields">
        <div><div class="sc-lbl">Callsign / Bearer</div><div class="sca-name" style="font-size:${nameFont(NAME, 470, 80)}px">${esc(NAME)}<span>· ${tagOf(bot.pid)}</span></div></div>
        <div class="sca-grid grid2">
          <div><div class="sc-lbl">Registered At</div><div class="sc-val sc-reg"><i></i>${esc(bot.reg)}</div></div>
          <div><div class="sc-lbl">Issued · Rev</div><div class="sc-val">${bot.issued.slice(0, 6)} ${bot.issued.slice(9)} · ${revStr(bot.rev)}</div></div>
          <div><div class="sc-lbl">Build / Shell</div><div class="sc-val">${buildLabel(bot.cfg)}</div></div>
          <div><div class="sc-lbl">Stamps</div><div class="sc-val">${bot.total} · ${bot.worlds} WORLDS</div></div>
        </div>
        <div><div class="sc-lbl">Bearer Signature</div><div class="sca-sig">${sigHtml(st.sig, bot.name, sigFit(st.sig, bot.name, 440, 2.3))}</div></div>
      </div>
    </div>
    <div class="sca-stamps">${tops.length ? tops.map((id, i) => stampSvg(id, 230, ROTS[i % ROTS.length])).join('') : freshBlock(bot)}</div>
    <div class="sc-mrz"><div>${esc(m1)}</div><div>${esc(m2)}</div></div>
  </div>
  <div class="sca-foot"><span>${chip(50)}</span><span>OPEN STANDARD · S01</span></div>
</div>`;
  }
  function posterSignature(style, rawName) {
    const name = rawName.trim() || 'Botling';
    const k = 2.6;
    if (style === 'scribble') return sigHtml(style, name, k);
    const px = { clean: 27, diplomat: 30, flourish: 38, doodle: 23 }[style] * k;
    return `<svg class="poster-signature" width="700" height="122" aria-label="${esc(name)}">
      <g><g class="sig sig-${style}" style="font-size:${px}px"><text fill="currentColor">${esc(name)}</text>
      ${style === 'doodle' ? doodleFace(k) : ''}</g></g></svg>`;
  }

  // Coordinates are relative to the text baseline. Include overhangs and the face
  // before rotating, then center the measured ink in the available band.
  function fitPosterSignature(svg, ctx) {
    const ink = svg.querySelector('.sig');
    const font = getComputedStyle(ink);
    ctx.font = font.fontWeight + ' ' + font.fontSize + ' ' + font.fontFamily;
    const metrics = ctx.measureText(ink.querySelector('text').textContent);
    const matrix = new DOMMatrix(font.transform);
    const corners = [];
    function include(left, top, right, bottom) {
      for (const x of [left, right]) for (const y of [top, bottom])
        corners.push(matrix.transformPoint({ x, y }));
    }
    include(-metrics.actualBoundingBoxLeft, -metrics.actualBoundingBoxAscent,
      metrics.actualBoundingBoxRight, metrics.actualBoundingBoxDescent);
    const face = ink.querySelector('svg');
    if (face) {
      const size = face.width.baseVal.value;
      const x = metrics.width + 0.18 * parseFloat(font.fontSize);
      const y = -(metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent + size) / 2;
      face.setAttribute('x', x);
      face.setAttribute('y', y);
      include(x, y, x + size, y + size);
    }
    const xs = corners.map(p => p.x), ys = corners.map(p => p.y);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    // Preserve the v1 scale on short names, including tall six-capital runs.
    const short = ink.querySelector('text').textContent.length <= 6;
    const width = short ? Math.max(700, Math.ceil(right - left) + 2) : 700;
    const height = short ? Math.max(122, Math.ceil(bottom - top) + 2) : 122;
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    const band = svg.parentElement;
    band.style.width = width + 'px';
    band.style.left = (1080 - width) / 2 + 'px';
    band.style.height = height + 'px';
    band.style.top = 984 - height + 'px';
    const caption = band.previousElementSibling;
    const captionHeight = 254 - height;
    caption.style.height = captionHeight + 'px';

    const scale = Math.min(1, (width - 2) / (right - left), (height - 2) / (bottom - top));
    const x = (width - scale * (left + right)) / 2, y = (height - scale * (top + bottom)) / 2;
    svg.firstElementChild.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
  }
  function cardB(bot, st) {
    const [m1, m2] = mrz(bot),
      tops = topStamps(bot, 4);
    const more = bot.total - tops.length;
    return `<div class="sc paper-lg ip-${st.page}">
  <div class="scb-band sc-cov cv-${st.cover}"><div class="sc-tex"></div>${crest(st.cover, 104)}<div><div class="t1 foil">BOTPORT</div><div class="t2">OFFICIAL BOTLING PASSPORT</div></div><div class="no"><div class="l">BOTPORT NO.</div><div class="v foil">${pidFmt(bot.pid)}</div></div></div>
  <div class="scb-hero"><div class="scb-rosette"><svg viewBox="0 0 620 620" fill="none"><circle cx="310" cy="310" r="300" stroke="var(--ip-accent)" stroke-opacity=".22" stroke-width="3" stroke-dasharray="6 10"/><circle cx="310" cy="310" r="250" stroke="var(--ip-accent)" stroke-opacity=".12" stroke-width="2"/></svg></div>
    <div class="ghost">${botSvg(bot.cfg, 96, false, true)}</div><div class="bot">${botSvg(bot.cfg, 500)}</div><div class="seal">${seal(150)}</div></div>
  <div class="scb-reg"><div class="sc-lbl">Registered At</div><div class="sc-val sc-reg"><i></i>${esc(bot.reg)}</div></div>
  <div class="scb-name" style="font-size:${nameFont(bot.name, 1000, 128, '· ' + tagOf(bot.pid), 52)}px">${esc(bot.name.toUpperCase())}<span>· ${tagOf(bot.pid)}</span></div>
  <div class="scb-sig">${posterSignature(st.sig, bot.name)}</div>
  <div class="scb-data">
    <div><div class="sc-lbl">Build / Gear</div><div class="sc-val">${buildLabel(bot.cfg).split(' · ')[0]} · ${gearLabel(bot.cfg).split(' · ')[0]}</div></div>
    <div><div class="sc-lbl">Issued · Rev</div><div class="sc-val">${bot.issued} · ${revStr(bot.rev)}</div></div>
    <div><div class="sc-lbl">Stamps</div><div class="sc-val">${bot.total}${bot.worlds ? ` · ${bot.worlds}W` : ''}</div></div>
  </div>
  <div class="scb-stamps">${tops.length ? tops.map((id, i) => stampSvg(id, 144, ROTS[i % ROTS.length])).join('') + (more > 0 ? `<div class="sc-fresh" style="font-size:24px;margin-left:10px">+${more}</div>` : '') : freshBlock(bot)}</div>
  <div class="scb-mrz sc-mrz"><div>${esc(m1)}</div><div>${esc(m2)}</div></div>
</div>`;
  }
  function cardC(bot, st) {
    const [m1, m2] = mrz(bot),
      tops = topStamps(bot, 6);
    return `<div class="sc sc-cov cv-${st.cover} ip-${st.page}"><div class="sc-tex"></div>
  <div class="scc-top">${crest(st.cover, 92)}<div><div class="org">BOTLINGS</div><div class="org2">UNIVERSAL REGISTRY</div></div><div class="t foil">BOTPORT</div></div>
  <div class="scc-card paper-lg">
    <div class="scc-hdr"><span>BIO DATA · TYPE B</span><span class="no">${pidFmt(bot.pid)}</span></div>
    <div class="scc-body">
      <div class="scc-photo">${botSvg(bot.cfg, 280)}<div class="seal">${seal(120)}</div></div>
      <div style="display:flex;flex-direction:column;gap:20px;min-width:0">
        <div><div class="sc-lbl">Callsign / Bearer</div><div class="scc-name" style="font-size:${nameFont(bot.name, 420, 76)}px">${esc(bot.name.toUpperCase())}<span>· ${tagOf(bot.pid)}</span></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 18px">
          <div><div class="sc-lbl">Registered At</div><div class="sc-val sc-reg"><i></i>${esc(bot.reg)}</div></div>
          <div><div class="sc-lbl">Issued · Rev</div><div class="sc-val">${bot.issued.slice(0, 6)} ${bot.issued.slice(9)} · ${revStr(bot.rev)}</div></div>
        </div>
        <div><div class="sc-lbl">Bearer Signature</div><div style="height:80px;display:flex;align-items:center">${sigHtml(st.sig, bot.name, 2)}</div></div>
      </div>
    </div>
    <div class="sc-mrz"><div>${esc(m1)}</div><div>${esc(m2)}</div></div>
  </div>
  <div class="scc-wall paper-lg">
    <div class="scc-wall-h"><span>VISAS &amp; STAMPS · ${bot.total}</span><span class="scc-legend"><span>◎ VERIFIED</span><span>○ RANKED</span><span>┄ LOCAL</span></span></div>
    ${tops.length ? `<div class="scc-grid">${tops.map((id, i) => stampSvg(id, 190, ROTS[i % ROTS.length])).join('')}</div>` : `<div style="flex:1;display:flex;align-items:center;justify-content:center">${freshBlock(bot, 1.2)}</div>`}
  </div>
  <div class="scc-foot">OPEN STANDARD · S01 · ${bot.worlds} WORLDS VISITED</div>
</div>`;
  }
  const CARDS = { A: cardA, B: cardB, C: cardC };

  /* scale every .sc inside a .sc-fit to its container width */
  let fitRO, fontListener;
  function fitCards(root) {
    if (!fontListener) {
      const doc = root.ownerDocument;
      fontListener = () => fitCards(doc.body);
      doc.fonts.addEventListener('loadingdone', fontListener);
    }
    if (!fitRO) fitRO = new ResizeObserver(entries => {
      requestAnimationFrame(() => entries.forEach(({ target }) => {
        if (target.isConnected && target.firstElementChild) scaleCard(target);
      }));
    });
    fitRO.disconnect();
    const ctx = root.ownerDocument.createElement('canvas').getContext('2d');
    function scaleCard(el) {
      el.firstElementChild.style.transform = 'scale(' + el.clientWidth / 1080 + ')';
    }
    root.querySelectorAll('.sc-fit').forEach((el) => {
      const sig = el.querySelector('.poster-signature');
      if (sig && ctx) fitPosterSignature(sig, ctx);
      const title = el.querySelector('.scb-name');
      if (title && ctx) {
        const name = title.firstChild.textContent,
          tag = title.querySelector('span');
        title.style.fontSize = nameFont(name, 1000, 128, tag.textContent, 52) + 'px';
        const font = getComputedStyle(title),
          tagFont = getComputedStyle(tag);
        ctx.font = tagFont.fontWeight + ' ' + tagFont.fontSize + ' ' + tagFont.fontFamily;
        const reserve =
          18 + ctx.measureText(tag.textContent).width + tag.textContent.length * parseFloat(tagFont.letterSpacing);
        ctx.font = font.fontWeight + ' ' + font.fontSize + ' ' + font.fontFamily;
        const m = ctx.measureText(name);
        // With line-height:1 the baseline is offset from the midpoint by half
        // the ascent/descent difference. Low underscores need that clearance.
        const baseline = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        const halfInk = Math.max(1, m.actualBoundingBoxAscent - baseline, m.actualBoundingBoxDescent + baseline);
        const ratio = Math.min(1, (1000 - reserve) / Math.max(1, m.width), (title.offsetHeight - 4) / (2 * halfInk));
        title.style.fontSize = parseFloat(font.fontSize) * ratio + 'px';
      }
      scaleCard(el);
      fitRO.observe(el);
    });
  }
  /* live gaze mounting */
  function mountLive(root, bag) {
    if (root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('[data-live] svg').forEach((svg) => {
      try {
        bag.push(B.mountBotlingSvg(svg));
      } catch (e) {
        console.warn(e);
      }
    });
  }
  function unmountLive(bag) {
    while (bag.length) {
      try {
        bag.pop()();
      } catch {}
    }
  }

  // The design comp keeps imported data in memory and projects only the fields its UI uses.
  function readBackup(envelope) {
    if (envelope?.format !== 'botport' || envelope.v !== 1 || !envelope.botport || Array.isArray(envelope.botport))
      throw Error('Invalid backup envelope.');
    const p = envelope.botport;
    const clean = (v) =>
      typeof v === 'string'
        ? v.replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
        : '';
    const domain = (v) =>
      v.length <= 40 && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(v);
    const epoch = (v) => Number.isInteger(v) && v >= 0 && v <= 253402300799999;
    const name = clean(p.displayName)
        .replace(/[^A-Za-z0-9 _-]/g, '')
        .trim()
        .replace(/ +/g, ' '),
      reg = clean(p.registeredAt).toUpperCase(),
      pid = clean(p.pid);
    const cfg = typeof p.dna === 'string' && p.dna.length <= 512 && B.parseBotlingDna(clean(p.dna));
    if (
      p.v !== 1 ||
      !cfg ||
      B.encodeBotlingDna(cfg).length > 512 ||
      !/^([0-9A-HJKMNP-TV-Z]{10})$/.test(pid) ||
      !/^.{2,14}$/.test(name) ||
      !(reg === 'SELF-ISSUED' || domain(reg)) ||
      !epoch(p.createdAt) ||
      !Number.isInteger(p.revision) ||
      p.revision < 1 ||
      p.revision > 9999
    )
      throw Error('Invalid Botport identity.');
    const items = p.stamps === undefined ? [] : p.stamps,
      records = p.records === undefined ? [] : p.records;
    if (!Array.isArray(items) || items.length > 500 || !Array.isArray(records) || records.length > 20)
      throw Error('Invalid collection.');
    const face = (text, max) =>
      clean(text)
        .toUpperCase()
        .replace(/[^A-Z0-9 ★·:.'/&+-]/g, '')
        .trim()
        .replace(/ +/g, ' ')
        .slice(0, max);
    const stamps = chronological(
      items.flatMap((s) => {
        if (
          !s ||
          !domain(clean(s.issuer)) ||
          !/^[a-z0-9_]{1,32}$/.test(clean(s.stampId)) ||
          !epoch(s.earnedAt) ||
          !['verified', 'ranked', 'local'].includes(s.tier) ||
          !face(s.title, 20) ||
          (s.sig != null && (typeof s.sig !== 'string' || s.sig.length > 256))
        )
          return [];
        return [
          {
            issuer: clean(s.issuer).toLowerCase(),
            stampId: clean(s.stampId),
            earnedAt: s.earnedAt,
            tier: s.tier,
            title: face(s.title, 20),
            category: face(s.category, 24),
            meta: face(s.meta, 16),
            ink: ['cobalt', 'teal', 'gold', 'sky', 'mint', 'rose'].includes(s.ink) ? s.ink : 'cobalt',
            shape: ['rect', 'seal', 'circle', 'banner', 'hex'].includes(s.shape) ? s.shape : 'rect',
            sig: clean(s.sig) || null,
          },
        ];
      }),
    );
    const choice = (id, list, fallback) => (list.some(([token]) => token === id) ? id : fallback);
    return {
      name,
      pid,
      reg,
      cfg,
      createdAt: p.createdAt,
      issued: utcDate(p.createdAt),
      rev: p.revision,
      stamps,
      total:
        Number.isInteger(p.stampCount) && p.stampCount <= 1000000
          ? Math.max(stamps.length, p.stampCount)
          : stamps.length,
      worlds: Number.isInteger(p.worldsCount) && p.worldsCount >= 0 && p.worldsCount <= 1000000 ? p.worldsCount : 0,
      registrarCode: reg === 'SELF-ISSUED' ? 'SLF' : /^[A-Z]{3}$/.test(clean(p.registrarCode).toUpperCase())
        ? clean(p.registrarCode).toUpperCase()
        : undefined,
      records: records.flatMap((r) => {
        const field = (k) => clean(r?.[k]).trim().slice(0, 32);
        return field('game') && field('label') && field('value')
          ? [{ game: field('game'), label: field('label'), value: field('value'), detail: field('detail') }]
          : [];
      }),
      theme: {
        cover: choice(p.coverStyle, COVERS, 'obsidian'),
        page: choice(p.pageStyle, PAGES, 'cream'),
        sig: choice(p.signatureStyle, SIGS, 'clean'),
      },
    };
  }
  function publicSnapshot(b) {
    return {
      v: 1,
      pid: b.pid,
      registeredAt: b.reg,
      createdAt: b.createdAt,
      revision: b.rev,
      displayName: b.name,
      dna: B.encodeBotlingDna(b.cfg),
      coverStyle: b.theme.cover,
      pageStyle: b.theme.page,
      signatureStyle: b.theme.sig,
      stamps: b.stamps,
      stampCount: b.total,
      worldsCount: b.worlds,
      registrarCode: b.registrarCode,
      records: b.records,
    };
  }
  function demoSnapshot(params) {
    if (!params.has('sample')) return null;
    try {
      const data = params.get('sample');
      if (data.length > 256000) return null;
      return readBackup({ format: 'botport', v: 1, botport: JSON.parse(data) });
    } catch {
      return null;
    }
  }
  return {
    B,
    publicSnapshot,
    readBackup,
    demoSnapshot,
    COVERS,
    PAGES,
    SIGS,
    BOTS,
    CARDS,
    ROTS,
    esc,
    crest,
    miniCover,
    seal,
    sigHtml,
    stampSvg,
    chronological,
    effectiveStamps,
    sampleStamps,
    visaCount,
    pidFmt,
    tagOf,
    revStr,
    mrz,
    botSvg,
    coverHtml,
    bioHtml,
    cardB,
    fitCards,
    mountLive,
    unmountLive,
    nameFont,
    sigFit,
    utcDate,
  };
}
