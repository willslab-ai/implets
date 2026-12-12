import type { ImpletAccessoryAnchors, ImpletAccessoryPalette } from './types.js'

// Local origin at the hairline. The crown, tied sections and lengths grow separately.
export function drawHair({ config: c, metrics: m, uid, hairlineY: line }: ImpletAccessoryAnchors, acc: ImpletAccessoryPalette) {
  const { hair, hairScale, topper } = c
  const covered = topper && topper !== 'bow-hair'
  const size = hairScale - 1
  const width = m.sideRx / 16.8
  const volume = 1 + .32 * size
  const paint = (name: string) => `url(#${name}-${uid})`
  const fill = paint(c.hairWisdom ? 'hw' : 'hr')
  const move = (x: number, y: number, sx: number, sy: number, svg: string) =>
    `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${sx.toFixed(2)} ${sy.toFixed(2)})">${svg}</g>`
  const pair = (fn: (d: number) => string) => fn(-1) + fn(1)
  const path = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`
  const locks = (d: string, light: string, shade = '') =>
    `<path d="${d}" fill="${fill}" stroke="${acc.hairShadow}" stroke-width=".48" stroke-linejoin="round"/>` +
    (shade ? path(shade, '#10081e47') : '') +
    `<path d="${light}" fill="none" stroke="#ffffff52" stroke-width=".74" stroke-linecap="round"/>`
  const gathered = () => pair(d => move(0, 0, d, 1, locks(
    'M0-8C7-10 15-6 15 4Q12 1 9 1Q3 2 0-3Z',
    'M2-6Q7-8 11-4M5-4Q9-4 12-1',
    'M0-5Q6 0 11-1L15 4Q12 1 9 1Q3 2 0-3')))
  let front = '', back = ''
  let sx = Math.max(width, m.crownScale) * (1 + size * .13)
  let sy = covered ? .58 + .11 * size : volume
  switch (hair) {
    case 'quiff':
      front = locks(
        'M-14 5Q-16-4-8-8C-3-11 4-9 9-13Q11-12 10-10Q16-12 16-7C17-2 14 2 8 1C-1-1-6-1-14 5Z',
        'M-11-2Q-8-6-3-6.5M-1-7Q4-7 7-9M-7-2Q-4-4 2-4M7-5Q11-5 13-7',
        'M-14 5C-9-5 12 0 16-9Q16 2 8 1Q-5-2-14 5') +
        path('M-12-1Q-9-7 1-8Q-9-5-12-1M1-3Q14-4 14-9Q16-3 1-3', '#ffffff23')
      break
    case 'curly': {
      // A loose wave with overlapping ringlets. Leave the shorter, tighter coils to the Afro.
      front = locks('M-15 4Q-19 1-15-4Q-16-9-10-9Q-7-13-2-11Q2-15 7-11Q13-12 14-7Q20-4 15 4Q0-5-15 4Z',
        'M-13-6Q-11-8-9-7M-7-9Q-5-11-2-9M1-10Q4-12 6-9M9-9Q12-9 12-6')
      const curl = locks('M-5 0C-5-7 6-7 5 0C5 4 0 5-2 2C-3 0-1-2 1-1Q-1 0 1 1C4 1 3-4-1-3Q-4-3-5 0Z',
        'M-3-2Q-1-5 2-3M3 1Q2 3 0 2')
      front += pair(d => move(12 * d, 1, .87 * d, .86, curl)) +
        move(-6, -3, 1.22, 1, curl) + move(6, -3, -1.16, 1.12, curl) + move(.6, -2.2, 1, 1, curl)
      break
    }
    case 'mohawk':
      sx = m.crownScale * volume
      sy = covered ? .48 + size * .12 : Math.min(volume, (line + 15) / 17)
      front = locks(
        'M-5 0C-5-5-11-7-8-13Q-7-10-3-9Q-4-15 3-17Q1-12 4-9Q7-12 10-11C6-8 10-5 5 0L0 2Z',
        'M-6-9Q-3-7-3-4M-1-10Q-1-13 1-14M4-3L6-8',
        'M-5 0L-6-5L-2-1L-3-9L1-2L4-9L3-2L7-5L5 0L0 2Z') +
        path('M-2-9Q-2-13 2-16Q0-12 1-4ZM4-7L8-10L5-6Z', '#ffffff25')
      break
    case 'bob': {
      // The rolled ends follow the jaw instead of stretching below the chin.
      const length = (m.chinY - line - 2 + size * 2) / 24
      back = move(22, line, width * (1 + size * .12), length, locks(
        'M-20 20C-15 14-25-8 0-8S15 14 20 20Q16 25 0 22Q-16 25-20 20Z',
        'M-16 4Q-19 11-16 19M16 4Q18 8 17 14',
        'M-20 20Q-13 20-14 6H14Q13 20 20 20Q15 24 0 22Q-15 24-20 20'))
      front = locks(
        'M-16 9C-17-4-10-9 0-9S17-4 16 9Q13 6 12 1L7 1L6-2L5 1Q0 2-4 1L-5-1L-6 1H-12Q-13 7-16 9Z',
        'M-13-1Q-12-4-9-5M-7-5.5Q-2-8 4-6M7-5Q10-4 11-2',
        'M-12 1L-10-3L-10 0H-6L-5-1L-6 1ZM7 1L9-3L9 0H12L13 1Z') +
        path('M-14 1Q-13-6-6-7Q-12-4-14 1M-4-4Q0-6 6-4L5-3Q0-4-4-3Z', '#ffffff29')
      break
    }
    case 'pigtails':
    case 'ponytail': {
      const twin = hair === 'pigtails'
      const tail = locks(
        'M0 0C6-8 13-3 12 6C11 12 8 15 13 17Q8 21 5 16Q5 19 7 20C-2 19 7 5 0 0Z',
        'M3-1Q7-5 10 0M10 3Q10 7 8 10M5 5Q6 8 5 11',
        'M0 0C11 1 1 15 10 17Q7 18 5 16L7 20Q0 20 4 10Q5 4 0 0') +
        path('M1-1Q8-8 11 0Q7-5 1-1M8 0Q10 3 7 9Q8 4 8 0','#ffffff2b')
      const tie = path('M-1 2Q0-3 3-3L5-1Q3 0 2 3Z', paint('ht')) +
        `<circle cx="2.5" cy="-.6" r="1.25" fill="${paint('gd')}"/>`
      const side = (d: number) => move(22 + d * width * (twin ? 13.7 : 10), line - (twin ? 1 : 5),
        d * (twin ? .92 : 1.17) * volume, (twin ? 1 : 1.21) * volume, tail + tie)
      back = side(1) + (twin ? side(-1) : '')
      front = twin ? gathered() : locks(
        'M-15 4Q-13-12 11-7Q16-4 14 4Q9 2 8-2Q-1 2-15 4Z',
        'M-10-1Q-6-6 3-6M-9 1Q-3 0 4-4M10-5L13-1',
        'M-15 4Q-2 0 8-5Q1 2-15 4')
      break
    }
    case 'updo': {
      const bun = locks(
        'M-7 4C-13-4-2-10 3-7C12-6 11 6 2 6Q-3 8-7 4Z',
        'M-7-1Q-6-6 0-6M-4 1Q-5-4 2-4M4-3Q7-2 6 2',
        'M-7 3Q-1 7 5 0Q3 6-3 6ZM2-7Q-3-5-2 1Q-6-4 2-7')
      back = move(22, line - (covered ? 5 : 10), volume, covered ? .65 : volume, bun +
        path('M-7 2L11-5L-6 4Z', paint('gd')) + `<circle cx="10" cy="-4" r="1.8" fill="${paint('pr')}"/>`)
      front = locks('M-15 5C-16-5-7-8 0-8S16-5 15 5Q13 1 4-1Q-6 2-15 5Z',
        'M-12 0Q-8-6 1-6M-8 0Q-3-1 2-5M6-5Q11-4 12 0',
        'M-15 5Q-2 0 4-5L4-1Q-6 2-15 5') +
        path('M-11-2Q-7-7 2-7Q-6-6-11-2M4-6Q9-6 12-2Q10-4 4-6', '#ffffff30')
      break
    }
    case 'side-part':
      front = locks('M-15 6Q-17-4-7-6Q-6-1-10 1Z', 'M-13-1L-10-4') +
        locks('M-7-5C-2-13 18-10 15 6Q12 4 11 1Q-1 1-7-5Z',
          'M-4-5Q2-10 9-5M-3-4Q2-1 9-2M11-4Q13-2 13 0',
          'M-7-5Q2 0 11-1L15 6L11 1Q-2 1-7-5') +
        path('M-6-5Q2-12 10-5Q3-8-6-5M-6-5Q-9-2-11 0Q-7 0-6-5','#ffffff26')
  }
  // Give the temples a return behind the face, including where the outline narrows to a point.
  if (hair !== 'mohawk' && hair !== 'bob') {
    back += move(22, line, sx, sy,
      path('M-15 5Q-17-6 0-6Q16-6 15 5Q12 4 10 7Q0 1-10 7Q-12 4-15 5Z', acc.hairShadow))
  }
  return { front: move(22, line, sx, sy, front), back }
}
