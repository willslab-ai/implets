import type { ImpletAccessoryAnchors, ImpletAccessoryPalette, ImpletPack, ImpletPackItem, ImpletSlot } from './types.js'

// All shapes are local to their attachment. Mirroring keeps pairs seated as their volume changes.
const move = (x: number, y: number, sx: number, content: string, sy = Math.abs(sx)) =>
  `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${sx.toFixed(2)} ${sy.toFixed(2)})">${content}</g>`
const pair = (fn: (dir: number, i: number) => string) => fn(-1, 0) + fn(1, 1)
const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const heart = 'M0 3C-9-3-2-6 0-2C2-6 9-3 0 3Z'
const star = 'M0-4L1.2-1.3L4-1L2 1L2.5 3.6L0 2.4L-2.5 3.6L-2 1L-4-1L-1.2-1.3Z'
const glint = '#ffffffb3'

function afro({ config, metrics, uid }: ImpletAccessoryAnchors, palette: ImpletAccessoryPalette) {
  const { crownY, sideRx, eyeY } = metrics
  const { hairLit, hairMid, hairShadow } = palette
  const covered = config.topper && config.topper !== 'bow-hair'
  // Grow the silhouette behind the head while keeping the front curls clear of the lenses.
  const brow = crownY + (config.variant === 'wedge' ? 2.5 : 4.5)
  const line = Math.min(brow, eyeY - (config.glasses ? 9 : 6 + config.eyeSize))
  const width = sideRx / 16.8
  const size = config.hairScale - 1
  const center = line + (covered ? 3.5 : 0)
  // Leave room below the hair on short bodies, even under a low brim.
  const height = Math.min((metrics.chinY - center - 3) / 15, covered ? .82 + size * .19 : 1 + size * .34)
  const spread = covered ? .95 + size * .19 : 1 + size * .29
  const id = `afro-${uid}`
  const shade = `<defs><radialGradient id="${id}" cx="35%" cy="22%" r="75%"><stop stop-color="${hairLit}"/><stop offset=".55" stop-color="${hairMid}"/><stop offset="1" stop-color="${hairShadow}"/></radialGradient></defs>`
  // Vary the edges of the curl clusters, with a broad sweep of light across the crown.
  const volume = 'M-21 5Q-23 4-22 1Q-23-1-21-3Q-22-6-19-7Q-19-10-16-10.5' +
    'Q-16-13-12-13Q-11-16-8-15Q-6-18-3-16.8Q0-19 3-17Q6-18 8-15.7' +
    'Q12-16 13-13.5Q16-14 17-11Q20-10 19.6-7.6Q22-7 21.5-4Q24-2 22 1' +
    'Q23 4 21 5Q22 8 19 9Q19 12 16 12Q15 15 12 14Q10 16 7 14Q0 12-7 14Q-10 16-12 14Q-16 15-16 12Q-20 12-19 9Q-22 8-21 5Z'
  const back = `<path d="${volume}" fill="url(#${id})" stroke="${hairShadow}" stroke-width=".45"/>` +
    '<path fill="#130c291f" d="M-21 5Q-19 7-18 3Q-16 4-14 1L12-2Q17-1 17-5Q20-5 19-8Q22-7 21.5-4Q24-2 22 1Q23 4 21 5Q22 8 19 9L-17 9Q-22 8-21 5Z"/>' +
    '<path fill="#fff" opacity=".15" d="M-18-6Q-18-10-15-9Q-14-13-11-12Q-9-15-6-14Q-4-16 0-14Q-3-14-4-12Q-8-13-9-10Q-12-11-13-8Q-16-9-18-6Z"/>' +
    '<path fill="none" stroke="#ffffff54" stroke-width=".85" stroke-linecap="round" d="M-15-9Q-14-11-12-10.8M-10.5-12.4Q-9-14-7.4-13.5M-4-14.5L-3.4-14.6M-19-4Q-19-6-17-6.5M1-11Q3-13 5-11.5"/>' +
    '<path fill="#fff" opacity=".10" d="M-20 1Q-21-3-17-3Q-19-2-20 1M-16-6Q-15-9-12-8Q-14-8-16-6M-4-11Q-3-14 0-12Q-2-12-4-11M5-13Q8-14 9-11Q12-12 13-8Q11-11 8-10Q8-12 5-13M15-7Q19-8 19-3Q18-6 15-7M18-1Q21 0 19 3Q19 1 18-1"/>'
  const edge = 'Q14 7 12.6 4Q10 4 10 1.5Q7 2 6 0Q3 1 2-.6Q0 1-2-.4Q-4 1-6 0Q-7 2-10 1.5Q-10 4-12.5 4Q-14 7-16 3Z'
  const fringe = 'M-16 3Q-18-1-15-3Q-16-6-12-6Q-11-9-8-8Q-6-11-3-9Q1-11 3-8.5Q7-10 9-7Q13-8 13-5Q17-5 16-1Q18 2 15 4' + edge
  const under = 'M-16 3Q-12 3-12 0Q-10 1-9-2Q-5-1-5-3Q-3-1 0-3Q3-2 4-4Q7-2 8-5Q13-4 12-7Q16-5 16-1Q18 2 15 4' + edge
  const silver = config.hairWisdom
    ? `<path d="${fringe}" fill="url(#temple-${uid})"/>` + pair(d => move(0, 0, d,
      '<path fill="none" stroke="#edf3ffaf" stroke-linecap="round" stroke-width=".55" d="M10-4Q12-5 13-3M14-2.5Q16-1 14.5.5M11-1Q13-1 12.5 1M13.5 2Q15 2 14 4"/>'))
    : ''
  const front = `<path d="${fringe}" fill="url(#${id})"/>${silver}<path fill="#160b242e" d="${under}"/>` +
    '<path fill="none" stroke="#ffffff42" stroke-width=".8" stroke-linecap="round" d="M-13-3Q-13-5-11-5M-9-6Q-8-7-6.5-6.6M-5-7.4Q-3-9-1-7M2-5Q3-6 4-5.5M-8-3L-7.6-3.1"/>' +
    '<path fill="#fff" opacity=".09" d="M-15.5 0Q-15-3-12-2Q-11-4-9-3.5Q-11-3.5-11-1Q-14-2-15.5 0M-5-4Q-5-6-2-5Q0-7 1-5Q0-6-2-4Q-4-5-5-4M6-6Q7-8 9-6Q11-6 11-4Q10-5 8-5Q8-7 6-6"/>'
  return {
    back: shade + move(22, center, width * spread, back, height),
    front: move(22, line, width, front, covered || config.feature === 'cat-ears' ? .62 : 1)
  }
}

function prop(slot: ImpletSlot, id: string, label: string, base: string): ImpletPackItem {
  return { id, label, slot, fitted: true, defaultColor: base, draw(anchors, _p, acc) {
    if (id === 'afro') return afro(anchors, acc)
    const { config: c, metrics: m, uid, earX, cheekY, eyeSep, color } = anchors
    const { crownY: cy, crownScale: cs, earY, chinY, sideRx } = m
    const scale = c[`${slot}Scale`]
    const vol = 1 + (scale - 1) * .42
    const grad = `paint-${id}-${uid}`
    const ink = color || base
    const paint = `url(#${grad})`
    const defs = `<defs><radialGradient id="${grad}" cx="33%" cy="19%" r="86%"><stop stop-color="#fff"/><stop offset=".35" stop-color="${ink}"/><stop offset="1" stop-color="${ink}"/></radialGradient></defs>`
    const path = (d: string, fill = paint, stroke = '#1a12384d', width = .5) =>
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
    const shine = (d: string, w = .8) => path(d, 'none', glint, w)
    const front = (art: string) => ({ front: defs + art })
    const rear = (art: string) => ({ back: defs + art })
    const hair = `url(#${c.hairWisdom ? 'hw' : 'hr'}-${uid})`
    const covered = c.topper && c.topper !== 'bow-hair'
    if (slot === 'hair') {
      const width = sideRx / 16.8
      const line = anchors.hairlineY
      const drape = (chinY - line + 1) / 26
      // Offset the two sides of each plait by half a stitch and taper toward the tie.
      const lock = path('M-2-2Q1-2 2 2Q1 3 0 3Q-4 0-2-2Z', hair, acc.hairShadow, .35) +
        shine('M-1.5-.8Q-.3-.6.4.6', .52)
      const weave = Array.from({ length: 11 }, (_, i) => {
        const t = i / 10, taper = 1.18 - t * .44
        return move(1.3 * Math.sin(t * 3.8), i * 1.91, (i % 2 ? -1 : 1) * taper, lock, 1 - t * .18)
      }).join('')
      const end = path('M-1 21Q0 24-3 26Q1 28 2 24L1 21Z', hair, acc.hairShadow) +
        path('M-2 20Q0 21 1 20L1 22Q0 23-2 22Z', `url(#gd-${uid})`) + shine('M-1 20.8V21.4',.45)
      const plaits = pair(d => move(22 + d * sideRx * .92, line, d * vol, weave + end, drape * (1 + .18 * (scale - 1))))
      const part = pair(d => move(0, 0, d,
        path('M0-9C11-10 17-4 17 2Q14 4 11 2Q3 2 0-3Z', hair, acc.hairShadow) +
        path('M0-5Q7 1 16 0Q11 4 5 1Q1-1 0-5Z','#13082038','none') +
        shine('M2-7Q8-8 12-4M4-4Q7-2 11-2', .65)))
      return { back: move(22, line, width, path('M-16 6Q-17-6 0-6Q17-6 16 6Q0-2-16 6Z', acc.hairShadow), 1),
        front: plaits + move(22, line, width * (1 + .1 * (scale - 1)), part,
        (covered ? .62 : 1) * (1 + .18 * (scale - 1))) }
    }
    if (slot === 'topper') {
      return front(move(22, cy, vol * cs,
        path('M-11 1L-9-7Q0-10 9-7L11 1Z') + path('M-12 1Q0 3 12 1L16 6Q0 9-16 6Z') +
        shine('M-14 5Q0 7 14 5') + move(4, -3, .56, path(star, '#fff1a5')), vol))
    }
    if (slot === 'feature') {
      if (id === 'antenna') {
        return front(move(22 + (covered ? 12 : 0), cy + 2, vol,
          path('M0 0Q6-4 4-10','none','#444065',1.5) + dot(4, -10, 3.1, paint) + dot(3, -11, .85, glint)))
      }
      const ears = id === 'rabbit'
        ? path('M-3 4C-6-19 6-18 4-6L2 4Z') + path('M-1 2Q-2-10 1-9Q4-8 1 2Z','#ff99b1')
        : id === 'bear'
          ? dot(1, -2, 6, paint) + dot(1, -2, 3.6, '#ffb096') + shine('M-3-5Q-1-7 1-7')
          : id === 'horns'
            ? path('M-4 4Q4 0 5-10Q-2-7-4 4Z') + shine('M-1 0L2 .4M.5-3L3-2')
            : path('M-6 4Q0-7 7-9Q9 4 3 6Z') + path('M-2 3L5-5L4 4Z','#fff0ca')
      const lift = c.hair === '@studio/afro' ? (id === 'rabbit' ? 1.5 : 4) : 0
      return rear(pair(d => move(22 + d * (covered ? 14 : 10) * cs, cy + 4 - lift, d * vol, ears)))
    }
    if (slot === 'cheeks') {
      const mark = id === 'patch'
        ? path('M-3 0L2-2L3 1L-2 3Z') + path('M-1 0L1-.6L1.6 1L-.4 1.7Z','#fff5d7')
        : path(id === 'heart' ? heart : star) + dot(-1, -1, .7, glint)
      const y = Math.min(chinY - 4, cheekY + (c.glasses ? 1.5 : .3))
      return front(move(22 + Math.min(eyeSep + 2, m.faceRx * .6), y, .68 * vol, mark))
    }
    const cups = 1 + (c.audioScale - 1) * .74
    if (slot === 'earrings') {
      return front(pair((d, i) => move(earX[i] - d, earY + (c.audio ? cups * 5.7 : 1), vol,
        `<ellipse cy="3" rx="2" ry="3.2" stroke="${paint}" stroke-width="1.2" fill="none"/>` +
        shine('M-2 3Q-2 1-1 .5', .45))))
    }
    if (slot === 'audio') {
      const sides = pair((d, i) => move(earX[i], earY, d * cups,
        path('M0-5Q4-5 4 0Q4 5 0 5Q-3 5-3 0Q-3-5 0-5Z') +
        dot(1, 0, 2, '#23243c') + dot(1, 0, 1, '#80faff')))
      const mic = move(earX[1], earY, 1, path('M1 2Q2 10-7 10','none','#383556',1.2) + dot(-7,10,1.9,paint))
      return front(sides + mic)
    }
    if (slot === 'wings') {
      if (id === 'cape') return rear(move(22, chinY - 6, vol,
        path('M-9-5L-18 14Q-4 11 0 14Q5 11 18 14L9-5Z') +
        path('M-11 13L-5 2L-7 12M11 13L5 2L7 12','#341a4a66'), Math.min(vol, (50 - chinY + 6) / 14)))
      const wing = id === 'angel'
        ? path('M-4 4Q-1-8 12-12Q13-7 8-4Q14-6 10 0Q12 4 4 6L-5 8Z') +
          path('M0 1Q6-3 8-4M1 4Q5 2 9 0','none','#a1a0d5',.7)
        : id === 'bat'
          ? path('M-5 6Q-2-11 12-10Q8-4 12 2Q7 0 6 5Q2 2 0 8Z') +
            shine('M-2 1Q4-6 11-9M6-6L6 3',.55)
          : path('M-3 4C1-10 15-15 11-5Q10-1 6 1C16 5 4 12-3 4Z') +
            dot(7,-5,2.4,'#ffe3a7') + dot(5,4,1.4,glint) + shine('M0 2L6 1')
      return rear(pair(d => move(22 + d * (sideRx - 2), earY + 3, d * vol, wing, Math.min(vol, (chinY - earY - 3) / 8))))
    }
    const motif = id === 'hearts' ? path(heart) + dot(-1.9,-1.8,.65,glint)
      : id === 'bolt' ? path('M0-5L-4 .5H-1L-2 5L4-1H1L3-5Z') + shine('M0-4L-2-.5')
      : dot(0,0,4,paint) + '<ellipse rx="6.5" ry="1.7" transform="rotate(-24)" stroke="#ffc870" fill="none" stroke-width="1.15"/>' + dot(-1,-1.8,.75,glint)
    return front(move(45, cy + 2, vol, motif) + move(1, cy - 1, vol * .48, path(star)))
  } }
}

export const studioPack: ImpletPack = {
  id: 'studio', name: 'Studio',
  items: [
    prop('hair', 'afro', 'Afro', ''), prop('hair', 'braids', 'Braids', ''),
    prop('topper', 'bucket', 'Bucket Hat', '#3d89ef'),
    prop('feature', 'rabbit', 'Bunny Ears', '#f5e7fc'), prop('feature', 'fox', 'Fox Ears', '#f48739'),
    prop('feature', 'bear', 'Bear Ears', '#b57145'), prop('feature', 'horns', 'Horns', '#ee496c'),
    prop('feature', 'antenna', 'Antenna', '#34cded'),
    prop('cheeks', 'heart', 'Cheek Heart', '#fa4d79'), prop('cheeks', 'patch', 'Bandage', '#f5ad63'),
    prop('cheeks', 'star', 'Star Sticker', '#ffc02e'), prop('earrings', 'hoops', 'Hoops', '#f4a51e'),
    prop('audio', 'headset', 'Headset', '#8064eb'),
    prop('wings', 'angel', 'Angel Wings', '#dbe9ff'), prop('wings', 'bat', 'Bat Wings', '#57448a'),
    prop('wings', 'fairy', 'Fairy Wings', '#dc76f7'), prop('wings', 'cape', 'Cape', '#ec365d'),
    prop('effect', 'hearts', 'Hearts', '#fc527f'), prop('effect', 'bolt', 'Lightning', '#ffc528'),
    prop('effect', 'planet', 'Planet', '#9268ff')
  ]
}
