import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderBotlingSvg } from '../packages/core/dist/index.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(__dirname, '../docs/assets')
mkdirSync(outDir, { recursive: true })

function escapeXmlText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function stripOuterSvg(svg) {
  const match = svg.match(/^<svg[^>]*>([\s\S]*)<\/svg>$/i)
  return match ? match[1] : svg
}

function embedBotling(dna, { x, y, size, idPrefix, mood = 'idle', cls = '' }) {
  const raw = renderBotlingSvg(dna, { size, mood, animated: false, idPrefix })
  const inner = stripOuterSvg(raw)
  const scale = size / 60
  return `
  <g class="bot-wrap ${cls}" transform="translate(${x} ${y})">
    <g class="bot-bob">
      <g transform="scale(${scale.toFixed(4)}) translate(8 16)">
        ${inner}
      </g>
    </g>
  </g>`
}

const HERO_CAST = [
  {
    name: 'Mochi',
    dna: 'v1:pebble:clay:es=round,t=bow-hair,tc=espresso,g=cat,gc=rose,n=pearls,f=earrings,c=8b5cf6',
    delay: '0s',
    blinkDelay: '0.4s'
  },
  {
    name: 'Pixel',
    dna: 'v1:bean:clay:es=anime,t=beanie,tc=cobalt,g=round,gc=ink,n=scarf,c=06b6d4',
    delay: '-0.8s',
    blinkDelay: '1.9s'
  },
  {
    name: 'Sunny',
    dna: 'v1:cloud:clay:es=happy,t=crown,tc=gold,n=bowtie,c=f59e0b',
    delay: '-1.5s',
    blinkDelay: '3.1s'
  },
  {
    name: 'Will',
    dna: 'v1:squircle:gloss:es=round,t=quiff,tc=ink,g=shades,gc=ink,c=2563eb',
    featured: true,
    delay: '-0.3s',
    blinkDelay: '1.2s'
  },
  {
    name: 'Kiki',
    dna: 'v1:drop:clay:es=round,t=beret,tc=berry,f=blush,n=collar,c=ec4899',
    delay: '-1.1s',
    blinkDelay: '2.6s'
  },
  {
    name: 'Orbit',
    dna: 'v1:cube:gloss:es=pill,t=headphones,tc=slate,g=visor,gc=cyan,c=10b981',
    delay: '-2.0s',
    blinkDelay: '0.9s'
  },
  {
    name: 'Boba',
    dna: 'v1:capsule:clay:es=star,t=cap,tc=coral,n=tie,c=f97316',
    delay: '-0.5s',
    blinkDelay: '2.2s'
  }
]

const heroBots = HERO_CAST.map((bot, idx) => {
  const size = bot.featured ? 116 : 92
  const cx = 92 + idx * 129
  const x = Math.round(cx - size / 2)
  const y = bot.featured ? 70 : 88
  const labelY = 232
  const glanceCls = `glance-${idx % 3}`
  return `
  <g class="${glanceCls}" style="--bob-delay:${bot.delay};--blink-delay:${bot.blinkDelay};--glance-delay:${(-idx * 1.15).toFixed(2)}s">
    ${bot.featured ? `<circle cx="${cx}" cy="136" r="64" fill="url(#cobalt-glow)" />` : ''}
    ${embedBotling(bot.dna, { x, y, size, idPrefix: `hc${idx}`, cls: `bot-${idx}` })}
    <text x="${cx}" y="${labelY}" text-anchor="middle" fill="${bot.featured ? '#93c5fd' : '#8499b5'}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="${bot.featured ? '700' : '500'}" letter-spacing="0.06em">${escapeXmlText(bot.name.toUpperCase())}</text>
  </g>`
}).join('\n')

const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="264" viewBox="0 0 960 264" role="img" aria-label="Botlings 3D SVG avatar cast">
  <defs>
    <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#1e293b" opacity="0.85" />
    </pattern>
    <radialGradient id="cobalt-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
    </radialGradient>
  </defs>
  <style>
    @keyframes botBob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4.5px); }
    }
    @keyframes botBlink {
      0%, 44%, 49%, 100% { transform: scaleY(1); }
      46.5% { transform: scaleY(0.08); }
    }
    @keyframes glanceA {
      0%, 14%, 100% { transform: translate(0px, 0px); }
      22%, 38% { transform: translate(2.1px, -0.5px); }
      48%, 62% { transform: translate(-2.0px, 0.4px); }
      72%, 86% { transform: translate(0.9px, -1.0px); }
    }
    @keyframes glanceB {
      0%, 16%, 100% { transform: translate(0px, 0px); }
      26%, 44% { transform: translate(-2.2px, -0.4px); }
      54%, 70% { transform: translate(1.9px, 0.5px); }
      80%, 90% { transform: translate(-0.8px, -0.9px); }
    }
    @keyframes glanceC {
      0%, 12%, 100% { transform: translate(0px, 0px); }
      20%, 36% { transform: translate(1.5px, 0.7px); }
      46%, 66% { transform: translate(-1.8px, -0.7px); }
      76%, 88% { transform: translate(1.6px, -0.4px); }
    }
    @keyframes headTilt {
      0%, 100% { transform: rotate(0deg); }
      28% { transform: rotate(-2.2deg); }
      64% { transform: rotate(2.1deg); }
    }
    .bot-bob {
      animation: botBob 3.2s ease-in-out infinite;
      animation-delay: var(--bob-delay, 0s);
    }
    [data-h] {
      transform-box: fill-box;
      transform-origin: center;
      animation: headTilt 7.8s ease-in-out infinite;
      animation-delay: var(--glance-delay, 0s);
    }
    .glance-0 [data-face] {
      animation: glanceA 7.4s ease-in-out infinite;
      animation-delay: var(--glance-delay, 0s);
    }
    .glance-1 [data-face] {
      animation: glanceB 8.6s ease-in-out infinite;
      animation-delay: var(--glance-delay, 0s);
    }
    .glance-2 [data-face] {
      animation: glanceC 6.8s ease-in-out infinite;
      animation-delay: var(--glance-delay, 0s);
    }
    [data-eye] {
      transform-box: fill-box;
      transform-origin: center;
      animation: botBlink 4.6s ease-in-out infinite;
      animation-delay: var(--blink-delay, 0s);
    }
  </style>

  <rect width="960" height="264" rx="10" fill="#080b12" />
  <rect width="960" height="264" rx="10" fill="url(#dot-grid)" />
  <rect x="0.75" y="0.75" width="958.5" height="262.5" rx="9.5" fill="none" stroke="#1e293b" stroke-width="1.5" />

  <!-- Top chrome strip -->
  <circle cx="22" cy="24" r="4" fill="#3b82f6" />
  <text x="34" y="28" fill="#eef2ff" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11.5" font-weight="700" letter-spacing="0.08em">BOTLINGS</text>
  <text x="114" y="28" fill="#60a5fa" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600" letter-spacing="0.06em">PURE 3D SVG · 0 WEBGL · ~21 KB CORE</text>
  <text x="938" y="28" text-anchor="end" fill="#60a5fa" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600" letter-spacing="0.06em">CLICK TO PLAY IN LIVE STUDIO ↗</text>
  <line x1="16" y1="44" x2="944" y2="44" stroke="#1e293b" stroke-width="1" />

  ${heroBots}
</svg>
`

writeFileSync(resolve(outDir, 'hero-cast.svg'), heroSvg, 'utf8')

const MOOD_CARDS = [
  { id: 'idle', label: 'IDLE', sub: 'Blinks & follows cursor', mood: 'idle' },
  { id: 'happy', label: 'HAPPY', sub: 'Celebrates completion', mood: 'happy' },
  { id: 'think', label: 'THINKING', sub: 'Live animated dots', mood: 'think' },
  { id: 'work', label: 'WORKING', sub: 'Active processing', mood: 'work' },
  { id: 'sleepy', label: 'SLEEPY', sub: 'Half-lidded rest state', mood: 'sleepy' }
]

const moodDna = 'v1:squircle:gloss:es=round,t=headphones,tc=slate,c=2563eb'

const moodCardsSvg = MOOD_CARDS.map((card, i) => {
  const cardW = 172
  const gap = 14
  const startX = 22 + i * (cardW + gap)
  const cx = startX + cardW / 2
  const size = 82
  const bx = Math.round(cx - size / 2)
  const by = 22
  return `
  <g class="mood-${card.id}" style="--bob-delay:${(-i * 0.45).toFixed(2)}s;--blink-delay:${(0.5 + i * 0.85).toFixed(2)}s">
    <rect x="${startX}" y="14" width="${cardW}" height="156" rx="6" fill="#0e1420" stroke="#1e293b" stroke-width="1.2" />
    ${embedBotling(moodDna, { x: bx, y: by, size, idPrefix: `md${i}`, mood: card.mood })}
    <text x="${cx}" y="136" text-anchor="middle" fill="#60a5fa" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11.5" font-weight="700" letter-spacing="0.08em">${escapeXmlText(card.label)}</text>
    <text x="${cx}" y="154" text-anchor="middle" fill="#94a3b8" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="11">${escapeXmlText(card.sub)}</text>
  </g>`
}).join('\n')

const moodsSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="184" viewBox="0 0 960 184" role="img" aria-label="Botlings mood states: Idle, Happy, Thinking, Working, Sleepy">
  <style>
    @keyframes moodBob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3.5px); }
    }
    @keyframes moodBlink {
      0%, 45%, 50%, 100% { transform: scaleY(1); }
      47.5% { transform: scaleY(0.1); }
    }
    @keyframes dotPulse {
      0%, 100% { opacity: 0.25; }
      50% { opacity: 1; }
    }
    .bot-bob {
      animation: moodBob 3.4s ease-in-out infinite;
      animation-delay: var(--bob-delay, 0s);
    }
    .mood-idle [data-eye],
    .mood-think [data-eye],
    .mood-work [data-eye] {
      transform-box: fill-box;
      transform-origin: center;
      animation: moodBlink 4.8s ease-in-out infinite;
      animation-delay: var(--blink-delay, 0s);
    }
    .mood-think [data-dot],
    .mood-work [data-dot] {
      opacity: 0.9;
      animation: dotPulse 1.2s ease-in-out infinite;
    }
    .mood-work [data-dot] {
      animation-duration: 0.75s;
    }
    .mood-think [data-dot]:nth-of-type(2),
    .mood-work [data-dot]:nth-of-type(2) {
      animation-delay: 0.2s;
    }
    .mood-think [data-dot]:nth-of-type(3),
    .mood-work [data-dot]:nth-of-type(3) {
      animation-delay: 0.4s;
    }
  </style>

  <rect width="960" height="184" rx="10" fill="#080b12" />
  <rect x="0.75" y="0.75" width="958.5" height="182.5" rx="9.5" fill="none" stroke="#1e293b" stroke-width="1.5" />
  ${moodCardsSvg}
</svg>
`

writeFileSync(resolve(outDir, 'moods-showcase.svg'), moodsSvg, 'utf8')
console.log('Generated docs/assets/hero-cast.svg and docs/assets/moods-showcase.svg')
