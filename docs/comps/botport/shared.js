const B = window.BotlingsCore;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let UIDN = 0;
const uid = p => `${p}${++UIDN}`;

const COVERS = [
  ['obsidian', 'Obsidian Cobalt', '#0d1629', '#60a5fa'],
  ['navy-gold', 'Midnight Gold', '#10203e', '#f3cf7a'],
  ['emerald-gold', 'Emerald Gold', '#0b2a20', '#f3cf7a'],
  ['arctic-slate', 'Arctic Slate', '#253247', '#e2e8f0']
];
const PAGES = [
  ['obsidian', 'Obsidian Holo', '#0d1424'],
  ['cream', 'Banknote Cream', '#f5efe3'],
  ['ice', 'Ice Polycarbonate', '#e7f0fc']
];
const SIGS = [
  ['clean', 'Clean Script'],
  ['diplomat', 'Diplomat'],
  ['flourish', 'High Art'],
  ['scribble', 'Wild Scribble'],
  ['doodle', 'Bot Doodle']
];
const REGCODE = { 'WILLSLAB.AI': 'WLB', 'COOLGAME.DEV': 'CGD', 'SELF-ISSUED': 'SLF' };

/* ---------- foil crests (exact prototype geometry, unique gradient ids) ---------- */
function crest(cover, w = 94) {
  const id = uid('cr'), g = `url(#${id})`;
  const grad = (a, b, c, d) => `<defs><linearGradient id="${id}" x1="12%" y1="8%" x2="88%" y2="92%"><stop offset="0%" stop-color="${a}"/><stop offset="38%" stop-color="${b}"/><stop offset="72%" stop-color="${c}"/><stop offset="100%" stop-color="${d}"/></linearGradient></defs>`;
  if (cover === 'navy-gold') return `<svg viewBox="0 0 130 120" width="${w}" height="${w * 120 / 130}" fill="none" aria-hidden="true">${grad('#fef3c7', '#f3cf7a', '#c99332', '#fde68a')}
<path d="M35 95 C14 78, 12 42, 34 22" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/><path d="M95 95 C116 78, 118 42, 96 22" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/>
<g fill="${g}" opacity=".9"><ellipse cx="22" cy="76" rx="5.5" ry="2.2" transform="rotate(-38 22 76)"/><ellipse cx="18" cy="61" rx="5.8" ry="2.2" transform="rotate(-14 18 61)"/><ellipse cx="20" cy="45" rx="5.5" ry="2.2" transform="rotate(14 20 45)"/><ellipse cx="27" cy="31" rx="5.2" ry="2.1" transform="rotate(38 27 31)"/><ellipse cx="108" cy="76" rx="5.5" ry="2.2" transform="rotate(38 108 76)"/><ellipse cx="112" cy="61" rx="5.8" ry="2.2" transform="rotate(14 112 61)"/><ellipse cx="110" cy="45" rx="5.5" ry="2.2" transform="rotate(-14 110 45)"/><ellipse cx="103" cy="31" rx="5.2" ry="2.1" transform="rotate(-38 103 31)"/></g>
<path d="M65 24 L90 34 V62 C90 80, 77 92, 65 98 C53 92, 40 80, 40 62 V34 Z" stroke="${g}" stroke-width="1.9" fill="rgba(243,207,122,0.08)"/><rect x="48" y="44" width="34" height="32" rx="14" stroke="${g}" stroke-width="1.9"/><rect x="57" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/><rect x="68.2" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/>
<path d="M65 9 L67.2 14.2 L72.8 14.8 L68.5 18.4 L69.8 23.8 L65 21 L60.2 23.8 L61.5 18.4 L57.2 14.8 L62.8 14.2 Z" fill="${g}"/><path d="M44 102 Q65 110 86 102" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  if (cover === 'emerald-gold') return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#fef3c7', '#f3cf7a', '#c99332', '#a7f3d0')}
<circle cx="60" cy="60" r="46" stroke="${g}" stroke-width="1.5"/><circle cx="60" cy="60" r="39" stroke="${g}" stroke-width=".9" stroke-dasharray="2 3" opacity=".7"/><ellipse cx="60" cy="60" rx="22" ry="46" stroke="${g}" stroke-width=".9" opacity=".45"/><line x1="14" y1="60" x2="106" y2="60" stroke="${g}" stroke-width=".9" opacity=".45"/>
<path d="M60 6 L63 14 L60 12 L57 14 Z M60 114 L63 106 L60 108 L57 106 Z M6 60 L14 57 L12 60 L14 63 Z M114 60 L106 57 L108 60 L106 63 Z" fill="${g}"/><circle cx="60" cy="60" r="26" fill="rgba(9,35,27,0.88)" stroke="${g}" stroke-width="1.6"/><rect x="43" y="44" width="34" height="32" rx="14" stroke="${g}" stroke-width="1.9"/><rect x="52" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/><rect x="63.2" y="55" width="4.8" height="8" rx="2.4" fill="${g}"/></svg>`;
  if (cover === 'arctic-slate') return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#ffffff', '#cbd5e1', '#94a3b8', '#f1f5f9')}
<polygon points="60,10 95,25 110,60 95,95 60,110 25,95 10,60 25,25" stroke="${g}" stroke-width="1.4" fill="rgba(255,255,255,0.03)"/><polygon points="60,19 89,31 101,60 89,89 60,101 31,89 19,60 31,31" stroke="${g}" stroke-width=".9" stroke-dasharray="3 3" opacity=".6"/><rect x="38" y="39" width="44" height="42" rx="17" stroke="${g}" stroke-width="2.1"/><rect x="49.5" y="54" width="6" height="10" rx="3" fill="${g}"/><rect x="64.5" y="54" width="6" height="10" rx="3" fill="${g}"/><path d="M60 27 L62 32 L60 31 L58 32 Z" fill="${g}"/></svg>`;
  return `<svg viewBox="0 0 120 120" width="${w}" height="${w}" fill="none" aria-hidden="true">${grad('#e0f2fe', '#60a5fa', '#3b82f6', '#bfdbfe')}
<circle cx="60" cy="60" r="50" stroke="${g}" stroke-width="1.2" stroke-dasharray="2.5 3.5" opacity=".75"/><circle cx="60" cy="60" r="42" stroke="${g}" stroke-width="1.5"/><ellipse cx="60" cy="60" rx="52" ry="20" stroke="${g}" stroke-width="1" opacity=".45" transform="rotate(-24 60 60)"/><ellipse cx="60" cy="60" rx="52" ry="20" stroke="${g}" stroke-width="1" opacity=".45" transform="rotate(24 60 60)"/>
<rect x="37" y="38" width="46" height="44" rx="18" stroke="${g}" stroke-width="2.2" fill="rgba(59,130,246,0.10)"/><rect x="49" y="53" width="6.5" height="10.5" rx="3.2" fill="${g}"/><rect x="64.5" y="53" width="6.5" height="10.5" rx="3.2" fill="${g}"/><path d="M49 34 L52 26 L60 31 L68 26 L71 34 Z" stroke="${g}" stroke-width="1.7" stroke-linejoin="round" fill="rgba(96,165,250,0.18)"/>
<circle cx="60" cy="10" r="2" fill="${g}"/><circle cx="60" cy="110" r="2" fill="${g}"/><circle cx="10" cy="60" r="2" fill="${g}"/><circle cx="110" cy="60" r="2" fill="${g}"/></svg>`;
}
const chip = (w = 30) => `<svg viewBox="0 0 38 24" width="${w}" height="${w * 24 / 38}" fill="none" aria-hidden="true" style="color:var(--cv-solid)"><rect x="1.25" y="1.25" width="35.5" height="21.5" rx="2.5" stroke="currentColor" stroke-width="1.6"/><line x1="1.5" y1="12" x2="12.2" y2="12" stroke="currentColor" stroke-width="1.6"/><line x1="25.8" y1="12" x2="36.5" y2="12" stroke="currentColor" stroke-width="1.6"/><circle cx="19" cy="12" r="5.6" stroke="currentColor" stroke-width="1.6"/></svg>`;
/* simplified mini cover icon: leatherette + spine + inner frame + foil bot face (no text) */
const MINI = {
  obsidian: { bg: ['#16233d', '#0b1220', '#070b14'], foil: ['#e0f2fe', '#60a5fa', '#3b82f6'], line: 'rgba(96,165,250,.55)' },
  'navy-gold': { bg: ['#1a2f57', '#10203e', '#0a162c'], foil: ['#fef3c7', '#f3cf7a', '#c99332'], line: 'rgba(243,207,122,.55)' },
  'emerald-gold': { bg: ['#12402f', '#0b2a20', '#071c15'], foil: ['#fef3c7', '#f3cf7a', '#c99332'], line: 'rgba(243,207,122,.5)' },
  'arctic-slate': { bg: ['#34445e', '#253247', '#151e2d'], foil: ['#ffffff', '#cbd5e1', '#94a3b8'], line: 'rgba(226,232,240,.55)' }
};
function miniCover(cover = 'obsidian', w = 18) {
  const m = MINI[cover] || MINI.obsidian, a = uid('mb'), f = uid('mf');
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
  const id = uid('hs'), g = `url(#${id})`;
  return `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#34d399"/></linearGradient></defs>
<circle cx="32" cy="32" r="28" stroke="${g}" stroke-width="1.3" stroke-dasharray="3 2.5"/><circle cx="32" cy="32" r="22" stroke="${g}" stroke-width="1.4" fill="rgba(59,130,246,0.10)"/><rect x="21.5" y="23" width="21" height="19" rx="8.5" stroke="${g}" stroke-width="1.5"/><circle cx="28.5" cy="32" r="1.9" fill="${g}"/><circle cx="35.5" cy="32" r="1.9" fill="${g}"/><path d="M32 6 V11 M32 53 V58 M6 32 H11 M53 32 H58" stroke="${g}" stroke-width="1.3" stroke-linecap="round"/></svg>`;
}

/* ---------- signatures ---------- */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function sigHtml(style, raw, k = 1) {
  const name = (raw || '').trim() || 'Botling', n = esc(name);
  if (style === 'clean') return `<span class="sig sig-clean" style="font-size:${27 * k}px">${n}</span>`;
  if (style === 'diplomat') return `<span class="sig sig-diplomat" style="font-size:${30 * k}px">${n}</span>`;
  if (style === 'flourish') return `<span class="sig sig-flourish" style="font-size:${38 * k}px">${n}</span>`;
  if (style === 'doodle') return `<span class="sig sig-doodle" style="font-size:${23 * k}px">${n}<svg viewBox="0 0 24 24" width="${18 * k}" height="${18 * k}" fill="none"><rect x="3" y="4" width="18" height="16" rx="7" stroke="currentColor" stroke-width="1.8"/><circle cx="9.2" cy="11.5" r="1.4" fill="currentColor"/><circle cx="14.8" cy="11.5" r="1.4" fill="currentColor"/><path d="M9.5 15 Q12 17 14.5 15" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></span>`;
  const initial = esc(name[0].toUpperCase()), h = hashStr(name.toLowerCase()), loops = Math.min(7, Math.max(3, name.length));
  let x = 30, d = 'M 26 30';
  for (let i = 0; i < loops; i++) {
    const bit = (h >>> (i * 3)) & 7, peak = i % 2 === 0 ? 8 + (bit % 10) : 24 + (bit % 12), step = 9 + (bit % 6);
    d += ` Q ${(x + step * 0.4).toFixed(1)} ${peak}, ${(x + step).toFixed(1)} ${(25 + (bit - 3) * 1.4).toFixed(1)}`;
    x += step;
  }
  d += ` Q ${x + 12} 14, ${Math.min(116, x + 18)} 23`;
  const under = `M 14 37 Q ${Math.round(x * 0.55)} 31, ${Math.min(114, x + 10)} 35`;
  return `<span class="sig"><svg viewBox="0 0 120 44" width="${114 * k}" height="${42 * k}" fill="none" style="display:block"><text x="8" y="31" fill="currentColor" font-family="Herr Von Muellerhoff, cursive" font-size="34">${initial}</text><path d="${d}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path d="${under}" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity=".72"/></svg></span>`;
}

/* ---------- stamps (issuer-agnostic, tiered) ---------- */
const STAMPS = {
  heist_vault: { shape: 'rect', game: 'INSIDE JOB // VAULT', title: 'VAULT CRACKER', meta: '★ ★ ★  11.42s', ink: 'sky', tier: 'verified', iss: 'WLB', date: '04 DEC 26' },
  lab_explorer: { shape: 'seal', game: 'WILLSLAB SPECIAL', title: 'ARCADE|TOURIST ★', ink: 'gold', tier: 'verified', iss: 'WLB', date: '06 DEC 2026' },
  drop_crown: { shape: 'hex', game: 'BOTLING DROP', title: 'CROWN STACKER', ink: 'cobalt', tier: 'ranked', iss: 'WLB', date: '07 DEC 26' },
  surv_crown: { shape: 'circle', game: 'BOTLING SURVIVOR', title: 'CROWN SURVIVOR', meta: '150S', ink: 'teal', tier: 'ranked', iss: 'WLB', date: '02 DEC' },
  drop_clutch: { shape: 'hex', game: 'BOTLING DROP', title: 'ZAP SURVIVOR', ink: 'rose', tier: 'local', iss: 'WLB', date: '01 DEC 26' },
  open_visa: { shape: 'banner', game: 'THIRD-PARTY WORLD', title: 'OPEN WEB VISA', ink: 'mint', tier: 'local', iss: 'COOLGAME.DEV', date: 'v2' },
  cg_speed: { shape: 'circle', game: 'COOLGAME.DEV', title: 'SPEEDRUNNER', meta: '0:48.2', ink: 'cobalt', tier: 'ranked', iss: 'CGD', date: '05 DEC' },
  cg_boss: { shape: 'rect', game: 'COOLGAME // BOSS RUSH', title: 'NO-HIT CLEAR', meta: '★ ★ ★', ink: 'teal', tier: 'local', iss: 'CGD', date: '03 DEC 26' },
  lab_streak3: { shape: 'circle', game: 'WILLSLAB DAILY', title: '3-DAY REGULAR', meta: 'UTC', ink: 'cobalt', tier: 'verified', iss: 'WLB', date: '05 DEC' }
};
const TIER_RANK = { verified: 0, ranked: 1, local: 2 };
const ROTS = [-6, 5, 4, -4, 3, -3];
function stampSvg(id, w, rot = 0) {
  const s = STAMPS[id];
  const dash = s.tier === 'local' ? ' stroke-dasharray="7 4"' : '';
  const sw = s.tier === 'local' ? 2 : 2.3;
  const inner = s.tier === 'verified' ? 'stroke-width="1.5"' : 'stroke-width="1" stroke-dasharray="3 2.5"';
  const mono = 'font-family="JetBrains Mono, monospace"', disp = 'font-family="Space Grotesk, sans-serif"';
  const foot = `${s.iss} · ${s.date}`;
  let vb, body;
  if (s.shape === 'hex') {
    vb = [136, 118];
    body = `<polygon points="35,5 101,5 131,59 101,113 35,113 5,59" stroke="currentColor" stroke-width="${sw}"${dash} fill="currentColor" fill-opacity="0.06"/><polygon points="39,11 97,11 124,59 97,107 39,107 12,59" stroke="currentColor" ${inner}/>
<text x="68" y="28" text-anchor="middle" fill="currentColor" ${mono} font-size="6.6" font-weight="700" letter-spacing="0.9">${s.game}</text><path d="M55 46 L59 38 L68 43 L77 38 L81 46 Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><rect x="56.5" y="48" width="23" height="18" rx="6.5" stroke="currentColor" stroke-width="1.7"/><circle cx="64" cy="57" r="1.7" fill="currentColor"/><circle cx="72" cy="57" r="1.7" fill="currentColor"/>
<text x="68" y="80" text-anchor="middle" fill="currentColor" ${disp} font-size="8.4" font-weight="700" letter-spacing="0.5">${s.title}</text><text x="68" y="93" text-anchor="middle" fill="currentColor" ${mono} font-size="6.2" opacity="0.85">${foot}</text>`;
  } else if (s.shape === 'circle') {
    vb = [124, 124];
    body = `<circle cx="62" cy="62" r="56" stroke="currentColor" stroke-width="${sw}"${dash} fill="currentColor" fill-opacity="0.06"/><circle cx="62" cy="62" r="49" stroke="currentColor" ${inner}/><circle cx="62" cy="62" r="24" stroke="currentColor" stroke-width="1" opacity="0.45"/>
<text x="62" y="31" text-anchor="middle" fill="currentColor" ${mono} font-size="5.8" font-weight="700" letter-spacing="0.8">${s.game}</text><path d="M62 44 L65.5 53 L75 54 L67.5 60 L70 69.5 L62 64.2 L54 69.5 L56.5 60 L49 54 L58.5 53 Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
<text x="62" y="83" text-anchor="middle" fill="currentColor" ${disp} font-size="8.2" font-weight="700" letter-spacing="0.5">${s.title}</text><text x="62" y="95" text-anchor="middle" fill="currentColor" ${mono} font-size="6" opacity="0.85">${s.meta ? s.meta + ' · ' : ''}${s.date}</text>`;
  } else if (s.shape === 'rect') {
    vb = [138, 96];
    body = `<rect x="4" y="4" width="130" height="88" rx="6" stroke="currentColor" stroke-width="${sw}"${dash} fill="currentColor" fill-opacity="0.06"/><rect x="10" y="10" width="118" height="76" rx="3" stroke="currentColor" ${s.tier === 'verified' ? 'stroke-width="1.5"' : 'stroke-width="1" stroke-dasharray="4 2"'}/><line x1="16" y1="26" x2="122" y2="26" stroke="currentColor" stroke-width="1" opacity="0.5"/>
<text x="69" y="21" text-anchor="middle" fill="currentColor" ${mono} font-size="7" font-weight="700" letter-spacing="1.2">${s.game}</text><text x="69" y="49" text-anchor="middle" fill="currentColor" ${disp} font-size="11.5" font-weight="700" letter-spacing="1">${s.title}</text>
<text x="69" y="64" text-anchor="middle" fill="currentColor" ${mono} font-size="8.5" font-weight="700">${s.meta || ''}</text><text x="69" y="79" text-anchor="middle" fill="currentColor" ${mono} font-size="6.8" opacity="0.82">${s.tier === 'verified' ? 'VERIFIED REPLAY · ' + s.iss : foot}</text>`;
  } else if (s.shape === 'seal') {
    vb = [124, 124];
    const [a, b2] = s.title.split('|');
    body = `<path d="M62 4 L71 13 L84 9 L89 21 L102 22 L102 35 L114 41 L110 54 L119 63 L110 72 L114 85 L102 91 L102 104 L89 105 L84 117 L71 113 L62 122 L53 113 L40 117 L35 105 L22 104 L22 91 L10 85 L14 72 L5 63 L14 54 L10 41 L22 35 L22 22 L35 21 L40 9 L53 13 Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.11"/><circle cx="62" cy="63" r="43" stroke="currentColor" stroke-width="1.4"/><circle cx="62" cy="63" r="39" stroke="currentColor" stroke-width="1" stroke-dasharray="2.5 2"/>
<text x="62" y="42" text-anchor="middle" fill="currentColor" ${mono} font-size="5.6" font-weight="700" letter-spacing="0.7">${s.game}</text><text x="62" y="61" text-anchor="middle" fill="currentColor" ${disp} font-size="11.5" font-weight="700" letter-spacing="0.7">${a}</text><text x="62" y="76" text-anchor="middle" fill="currentColor" ${disp} font-size="12.5" font-weight="700" letter-spacing="1.2">${b2}</text><text x="62" y="91" text-anchor="middle" fill="currentColor" ${mono} font-size="6" opacity="0.85">${s.date}</text>`;
  } else {
    vb = [132, 100];
    body = `<path d="M12 18 Q66 4 120 18 L120 82 Q66 96 12 82 Z" stroke="currentColor" stroke-width="${sw}"${dash} fill="currentColor" fill-opacity="0.06"/><path d="M18 23 Q66 11 114 23 L114 77 Q66 89 18 77 Z" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/>
<text x="66" y="34" text-anchor="middle" fill="currentColor" ${mono} font-size="6.8" font-weight="700" letter-spacing="1.2">${s.game}</text><text x="66" y="53" text-anchor="middle" fill="currentColor" ${disp} font-size="10.2" font-weight="700" letter-spacing="0.6">${s.title}</text><text x="66" y="69" text-anchor="middle" fill="currentColor" ${mono} font-size="6.8" opacity="0.85">${s.iss} · ${s.date}</text>`;
  }
  const h = (w * vb[1]) / vb[0];
  return `<div class="stamp ink-${s.ink}" style="transform:rotate(${rot}deg);opacity:${s.tier === 'local' ? 0.82 : 1}"><svg viewBox="0 0 ${vb[0]} ${vb[1]}" width="${w}" height="${h.toFixed(1)}" fill="none">${body}</svg></div>`;
}
const topStamps = (bot, n) => [...bot.stamps].map((id, i) => ({ id, i })).sort((a, b) => TIER_RANK[STAMPS[a.id].tier] - TIER_RANK[STAMPS[b.id].tier] || b.i - a.i).slice(0, n).map(x => x.id);

/* ---------- Botling data ---------- */
function mkBot(o) {
  const cfg = { ...B.DEFAULT_BOTLING_CONFIG, ...o.cfg };
  return { ...o, cfg, dna: B.encodeBotlingDna(cfg) };
}
const BOTS = [
  mkBot({ id: 'will', name: 'Will', pid: '7K4M9P2Q8R', reg: 'WILLSLAB.AI', issued: '07 DEC 2026', yymmdd: '261207', rev: 4, total: 14, worlds: 3,
    cfg: { variant: 'squircle', finish: 'gloss', color: '#3b82f6', eyeShape: 'round', topper: 'crown', glasses: 'visor' },
    stamps: ['drop_clutch', 'surv_crown', 'drop_crown', 'open_visa', 'lab_streak3', 'heist_vault', 'lab_explorer'], theme: { cover: 'obsidian', page: 'cream', sig: 'flourish' } }),
  mkBot({ id: 'gizmo', name: 'Gizmo', pid: '9TBW4H6C1M', reg: 'COOLGAME.DEV', issued: '28 NOV 2026', yymmdd: '261128', rev: 2, total: 6, worlds: 2,
    cfg: { variant: 'hex', finish: 'clay', color: '#10b981', eyeShape: 'pill', topper: 'cap', glasses: 'shades', neck: 'headphones' },
    stamps: ['drop_clutch', 'cg_boss', 'surv_crown', 'cg_speed', 'open_visa', 'drop_crown'], theme: { cover: 'arctic-slate', page: 'ice', sig: 'scribble' } }),
  mkBot({ id: 'mochi', name: 'Mochi', pid: '3QXA7N2K5D', reg: 'SELF-ISSUED', issued: '07 DEC 2026', yymmdd: '261207', rev: 1, total: 0, worlds: 0,
    cfg: { variant: 'pebble', finish: 'clay', color: '#f9a8d4', eyeShape: 'happy', topper: 'bow-hair', flair: 'blush', neck: 'pearls' },
    stamps: [], theme: { cover: 'navy-gold', page: 'obsidian', sig: 'doodle' } })
];
const pidFmt = pid => (pid ? `BP-${pid.slice(0, 4)}-${pid.slice(4, 8)}` : 'BP-····-····');
const tagOf = pid => (pid ? pid.slice(0, 3) : '···');
const buildLabel = c => `${B.BOTLING_VARIANT_LABELS[c.variant].toUpperCase()} · ${c.finish === 'gloss' ? 'GLOSS' : 'MATTE'}`;
function gearLabel(c) {
  const g = [c.topper && B.BOTLING_TOPPER_LABELS[c.topper], c.glasses && B.BOTLING_GLASSES_LABELS[c.glasses], c.neck && B.BOTLING_NECK_LABELS[c.neck], c.flair && B.BOTLING_FLAIR_LABELS[c.flair]].filter(Boolean);
  return g.slice(0, 2).join(' · ').toUpperCase() || 'NONE';
}
function mrz(bot) {
  const code = REGCODE[bot.reg] || 'SLF';
  const nm = (bot.name || '').toUpperCase().replace(/[^A-Z0-9]/g, '<');
  const l1 = ('P<' + code + nm).padEnd(44, '<').slice(0, 44);
  const l2 = ('BP' + (bot.pid || '<<<<<<<<<').slice(0, 9) + code + (bot.yymmdd || '<<<<<<') + '1B9912310').padEnd(42, '<') + String(bot.rev || 1).padStart(2, '0');
  return [esc(l1), esc(l2)];
}
const botSvg = (cfg, size, live = false) => B.renderBotlingSvg(cfg, { size, animated: live, idPrefix: uid('b') });
const revStr = r => 'R' + String(r).padStart(2, '0');

/* ---------- UI-size booklet pieces ---------- */
function coverHtml(cover, opts = {}) {
  const { w = 200, h = 300, crestW = 84 } = opts;
  return `<div class="bp-cover cv-${cover}" style="width:${w}px;min-height:${h}px"><div><div class="org">BOTLINGS</div><div class="reg">UNIVERSAL REGISTRY</div></div>${crest(cover, crestW)}<div><div class="title foil">BOTPORT</div><div class="sub">OFFICIAL BOTLING PASSPORT</div></div><div class="foot">${chip(28)}<span class="ser">OPEN STANDARD · S01</span></div></div>`;
}
function bioHtml(bot, st, opts = {}) {
  const [m1, m2] = mrz(bot);
  const pend = !bot.pid;
  return `<div class="bp-bio paper ip-${st.page}" ${opts.attrs || ''}>
  <div class="bp-hdr"><div><span class="bp-badge">BOTPORT // BIO DATA</span><span class="bp-pill">TYPE B</span></div><span class="bp-no${pend ? ' pending' : ''}">${pidFmt(bot.pid)}</span></div>
  <div class="bp-body">
    <div class="bp-photo"><div class="ghost">${botSvg(bot.cfg, 28)}</div><div class="portrait" ${opts.live ? 'data-live' : ''}>${botSvg(bot.cfg, 116, !!opts.live)}</div><div class="seal">${seal(48)}</div></div>
    <div class="bp-fields">
      <div class="span"><div class="bp-lbl">Callsign / Bearer</div><div class="bp-val-lg"><span>${esc((bot.name || '').toUpperCase() || '—')}</span><span class="bp-tag">· ${tagOf(bot.pid)}</span></div></div>
      <div><div class="bp-lbl">Build / Shell</div><div class="bp-val">${buildLabel(bot.cfg)}</div></div>
      <div><div class="bp-lbl">Equipped Gear</div><div class="bp-val">${gearLabel(bot.cfg)}</div></div>
      <div><div class="bp-lbl">Registered At <span class="bp-lock">🔒</span></div><div class="bp-val bp-reg"><i></i>${esc(bot.reg)}</div></div>
      <div><div class="bp-lbl">Issued · Rev</div><div class="bp-val">${pend ? 'ON ISSUE · R01' : `${bot.issued} · ${revStr(bot.rev)}`}</div></div>
      <div class="span"><div class="bp-lbl">Bearer Signature</div><div class="bp-sigrow">${sigHtml(st.sig, bot.name, 0.92)}<span class="bp-pill">${bot.total} STAMPS</span></div></div>
    </div>
  </div>
  <div class="bp-mrz"><div>${m1}</div><div>${m2}</div></div>
  ${opts.extra || ''}
</div>`;
}

/* ---------- 1080x1350 share cards ---------- */
function freshBlock(bot, size = 1) {
  return `<div class="sc-fresh" style="transform:scale(${size})"><svg viewBox="0 0 124 124" width="130" height="130" fill="none" class="ink-cobalt" style="transform:rotate(-8deg)"><circle cx="62" cy="62" r="56" stroke="currentColor" stroke-width="2.3" fill="currentColor" fill-opacity="0.06"/><circle cx="62" cy="62" r="49" stroke="currentColor" stroke-width="1" stroke-dasharray="2.5 2.5"/><text x="62" y="58" text-anchor="middle" fill="currentColor" font-family="Space Grotesk" font-size="15" font-weight="700" letter-spacing="1">ISSUED</text><text x="62" y="74" text-anchor="middle" fill="currentColor" font-family="JetBrains Mono" font-size="6.5">${esc(bot.issued)}</text></svg><div>FRESH ISSUE<br>READY FOR FIRST STAMP</div></div>`;
}
/* fit helpers: keep long callsigns / signatures inside their column */
const nameFont = (name, maxW, maxPx) => Math.min(maxPx, Math.floor(maxW / (Math.max(1, name.length) * 0.66)));
function sigFit(style, name, maxW, maxK) {
  const n = Math.max(1, (name || '').trim().length);
  const est = { clean: n * 13 + 6, diplomat: n * 15 + 8, flourish: n * 17 + 12, scribble: 116, doodle: n * 12 + 26 }[style] || n * 15;
  return Math.min(maxK, maxW / est);
}
function cardA(bot, st) {
  const [m1, m2] = mrz(bot), tops = topStamps(bot, 3);
  const NAME = bot.name.toUpperCase();
  return `<div class="sc sc-cov cv-${st.cover} ip-${st.page}"><div class="sc-tex"></div><div class="sc-frame"></div>
  <div class="sca-head"><div class="sca-org">BOTLINGS · UNIVERSAL REGISTRY</div><div class="sca-title foil">BOTPORT</div><div class="sca-sub">OFFICIAL BOTLING PASSPORT</div></div>
  <div class="sca-page paper-lg">
    <div class="sca-hdr"><span>BOTPORT // BIO DATA</span><span class="no">${pidFmt(bot.pid)}</span></div>
    <div class="sca-body">
      <div class="sca-photo"><div class="ghost">${botSvg(bot.cfg, 70)}</div>${botSvg(bot.cfg, 320)}<div class="seal">${seal(126)}</div></div>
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
    <div class="sca-stamps">${tops.length ? tops.map((id, i) => stampSvg(id, 230, ROTS[i])).join('') : freshBlock(bot)}</div>
    <div class="sc-mrz"><div>${m1}</div><div>${m2}</div></div>
  </div>
  <div class="sca-foot"><span>${chip(50)}</span><span>OPEN STANDARD · S01</span></div>
</div>`;
}
function cardB(bot, st) {
  const [m1, m2] = mrz(bot), tops = topStamps(bot, 4);
  const more = bot.total - tops.length;
  return `<div class="sc paper-lg ip-${st.page}">
  <div class="scb-band sc-cov cv-${st.cover}"><div class="sc-tex"></div>${crest(st.cover, 104)}<div><div class="t1 foil">BOTPORT</div><div class="t2">OFFICIAL BOTLING PASSPORT</div></div><div class="no"><div class="l">BOTPORT NO.</div><div class="v foil">${pidFmt(bot.pid)}</div></div></div>
  <div class="scb-hero"><div class="scb-rosette"><svg viewBox="0 0 620 620" fill="none"><circle cx="310" cy="310" r="300" stroke="var(--ip-accent)" stroke-opacity=".22" stroke-width="3" stroke-dasharray="6 10"/><circle cx="310" cy="310" r="250" stroke="var(--ip-accent)" stroke-opacity=".12" stroke-width="2"/></svg></div>
    <div class="ghost">${botSvg(bot.cfg, 96)}</div><div class="bot">${botSvg(bot.cfg, 500)}</div><div class="seal">${seal(150)}</div></div>
  <div class="scb-reg"><div class="sc-lbl">Registered At</div><div class="sc-val sc-reg"><i></i>${esc(bot.reg)}</div></div>
  <div class="scb-name" style="font-size:${nameFont(bot.name, 760, 128)}px">${esc(bot.name.toUpperCase())}<span>· ${tagOf(bot.pid)}</span></div>
  <div class="scb-sig">${sigHtml(st.sig, bot.name, 2.6)}</div>
  <div class="scb-data">
    <div><div class="sc-lbl">Build / Gear</div><div class="sc-val">${buildLabel(bot.cfg).split(' · ')[0]} · ${gearLabel(bot.cfg).split(' · ')[0]}</div></div>
    <div><div class="sc-lbl">Issued · Rev</div><div class="sc-val">${bot.issued} · ${revStr(bot.rev)}</div></div>
    <div><div class="sc-lbl">Stamps</div><div class="sc-val">${bot.total}${bot.worlds ? ` · ${bot.worlds}W` : ''}</div></div>
  </div>
  <div class="scb-stamps">${tops.length ? tops.map((id, i) => stampSvg(id, 200, ROTS[i])).join('') + (more > 0 ? `<div class="sc-fresh" style="font-size:24px;margin-left:10px">+${more}</div>` : '') : freshBlock(bot)}</div>
  <div class="scb-mrz sc-mrz"><div>${m1}</div><div>${m2}</div></div>
</div>`;
}
function cardC(bot, st) {
  const [m1, m2] = mrz(bot), tops = topStamps(bot, 6);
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
    <div class="sc-mrz"><div>${m1}</div><div>${m2}</div></div>
  </div>
  <div class="scc-wall paper-lg">
    <div class="scc-wall-h"><span>VISAS &amp; STAMPS · ${bot.total}</span><span class="scc-legend"><span>◎ VERIFIED</span><span>○ RANKED</span><span>┄ LOCAL</span></span></div>
    ${tops.length ? `<div class="scc-grid">${tops.map((id, i) => stampSvg(id, 190, ROTS[i])).join('')}</div>` : `<div style="flex:1;display:flex;align-items:center;justify-content:center">${freshBlock(bot, 1.2)}</div>`}
  </div>
  <div class="scc-foot">OPEN STANDARD · S01 · ${bot.worlds} WORLDS VISITED</div>
</div>`;
}
const CARDS = { A: cardA, B: cardB, C: cardC };

/* scale every .sc inside a .sc-fit to its container width */
const fitRO = new ResizeObserver(entries => {
  for (const e of entries) {
    const sc = e.target.querySelector(':scope > .sc');
    if (sc) sc.style.transform = `scale(${e.contentRect.width / 1080})`;
  }
});
function fitCards(root) { root.querySelectorAll('.sc-fit').forEach(el => { fitRO.observe(el); const sc = el.querySelector(':scope > .sc'); if (sc) sc.style.transform = `scale(${el.clientWidth / 1080})`; }); }

/* live gaze mounting */
function mountLive(root, bag) {
  root.querySelectorAll('[data-live] svg').forEach(svg => { try { bag.push(B.mountBotlingSvg(svg)); } catch (e) { console.warn(e); } });
}
function unmountLive(bag) { while (bag.length) { try { bag.pop()(); } catch { } } }
