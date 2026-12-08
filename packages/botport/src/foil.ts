// Vector geometry from the four registry crests and holographic seal.
import type { CoverStyle } from './model.js'
export interface FoilPath {
  path: string
  weight?: number
  opacity?: number
  fill?: string
  dash?: number[]
  rotate?: number[]
}
export const foilPaths: Record<CoverStyle | 'seal', FoilPath[]> = {
  'navy-gold': [
    { path: 'M35 95 C14 78, 12 42, 34 22', weight: 1.5 },
    { path: 'M95 95 C116 78, 118 42, 96 22', weight: 1.5 },
    {
      path: 'M16.5 76a5.5 2.2 0 1 0 11 0a5.5 2.2 0 1 0 -11 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [-38.0, 22.0, 76.0]
    },
    {
      path: 'M12.2 61a5.8 2.2 0 1 0 11.6 0a5.8 2.2 0 1 0 -11.6 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [-14.0, 18.0, 61.0]
    },
    {
      path: 'M14.5 45a5.5 2.2 0 1 0 11 0a5.5 2.2 0 1 0 -11 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [14.0, 20.0, 45.0]
    },
    {
      path: 'M21.8 31a5.2 2.1 0 1 0 10.4 0a5.2 2.1 0 1 0 -10.4 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [38.0, 27.0, 31.0]
    },
    {
      path: 'M102.5 76a5.5 2.2 0 1 0 11 0a5.5 2.2 0 1 0 -11 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [38.0, 108.0, 76.0]
    },
    {
      path: 'M106.2 61a5.8 2.2 0 1 0 11.6 0a5.8 2.2 0 1 0 -11.6 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [14.0, 112.0, 61.0]
    },
    {
      path: 'M104.5 45a5.5 2.2 0 1 0 11 0a5.5 2.2 0 1 0 -11 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [-14.0, 110.0, 45.0]
    },
    {
      path: 'M97.8 31a5.2 2.1 0 1 0 10.4 0a5.2 2.1 0 1 0 -10.4 0Z',
      opacity: 0.9,
      fill: 'foil',
      rotate: [-38.0, 103.0, 31.0]
    },
    {
      path: 'M65 24 L90 34 V62 C90 80, 77 92, 65 98 C53 92, 40 80, 40 62 V34 Z',
      weight: 1.9,
      fill: 'rgba(243,207,122,0.08)'
    },
    { path: 'M62 44h6q14 0 14 14v4q0 14 -14 14h-6q-14 0 -14 -14v-4q0 -14 14 -14Z', weight: 1.9 },
    {
      path: 'M59.4 55h0q2.4 0 2.4 2.4v3.2q0 2.4 -2.4 2.4h0q-2.4 0 -2.4 -2.4v-3.2q0 -2.4 2.4 -2.4Z',
      fill: 'foil'
    },
    {
      path: 'M70.6 55h0q2.4 0 2.4 2.4v3.2q0 2.4 -2.4 2.4h0q-2.4 0 -2.4 -2.4v-3.2q0 -2.4 2.4 -2.4Z',
      fill: 'foil'
    },
    {
      path: 'M65 9 L67.2 14.2 L72.8 14.8 L68.5 18.4 L69.8 23.8 L65 21 L60.2 23.8 L61.5 18.4 L57.2 14.8 L62.8 14.2 Z',
      fill: 'foil'
    },
    { path: 'M44 102 Q65 110 86 102', weight: 1.5 }
  ],
  'emerald-gold': [
    { path: 'M14 60a46 46 0 1 0 92 0a46 46 0 1 0 -92 0Z', weight: 1.5 },
    { path: 'M21 60a39 39 0 1 0 78 0a39 39 0 1 0 -78 0Z', weight: 0.9, opacity: 0.7, dash: [2.0, 3.0] },
    { path: 'M38 60a22 46 0 1 0 44 0a22 46 0 1 0 -44 0Z', weight: 0.9, opacity: 0.45 },
    { path: 'M14 60L106 60', weight: 0.9, opacity: 0.45 },
    {
      path: 'M60 6 L63 14 L60 12 L57 14 Z M60 114 L63 106 L60 108 L57 106 Z M6 60 L14 57 L12 60 L14 63 Z M114 60 L106 57 L108 60 L106 63 Z',
      fill: 'foil'
    },
    { path: 'M34 60a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z', weight: 1.6, fill: 'rgba(9,35,27,0.88)' },
    { path: 'M57 44h6q14 0 14 14v4q0 14 -14 14h-6q-14 0 -14 -14v-4q0 -14 14 -14Z', weight: 1.9 },
    {
      path: 'M54.4 55h0q2.4 0 2.4 2.4v3.2q0 2.4 -2.4 2.4h0q-2.4 0 -2.4 -2.4v-3.2q0 -2.4 2.4 -2.4Z',
      fill: 'foil'
    },
    {
      path: 'M65.6 55h0q2.4 0 2.4 2.4v3.2q0 2.4 -2.4 2.4h0q-2.4 0 -2.4 -2.4v-3.2q0 -2.4 2.4 -2.4Z',
      fill: 'foil'
    }
  ],
  'arctic-slate': [
    {
      path: 'M60,10L95,25L110,60L95,95L60,110L25,95L10,60L25,25Z',
      weight: 1.4,
      fill: 'rgba(255,255,255,0.03)'
    },
    {
      path: 'M60,19L89,31L101,60L89,89L60,101L31,89L19,60L31,31Z',
      weight: 0.9,
      opacity: 0.6,
      dash: [3.0, 3.0]
    },
    { path: 'M55 39h10q17 0 17 17v8q0 17 -17 17h-10q-17 0 -17 -17v-8q0 -17 17 -17Z', weight: 2.1 },
    { path: 'M52.5 54h0q3 0 3 3v4q0 3 -3 3h0q-3 0 -3 -3v-4q0 -3 3 -3Z', fill: 'foil' },
    { path: 'M67.5 54h0q3 0 3 3v4q0 3 -3 3h0q-3 0 -3 -3v-4q0 -3 3 -3Z', fill: 'foil' },
    { path: 'M60 27 L62 32 L60 31 L58 32 Z', fill: 'foil' }
  ],
  obsidian: [
    { path: 'M10 60a50 50 0 1 0 100 0a50 50 0 1 0 -100 0Z', weight: 1.2, opacity: 0.75, dash: [2.5, 3.5] },
    { path: 'M18 60a42 42 0 1 0 84 0a42 42 0 1 0 -84 0Z', weight: 1.5 },
    {
      path: 'M8 60a52 20 0 1 0 104 0a52 20 0 1 0 -104 0Z',
      weight: 1.0,
      opacity: 0.45,
      rotate: [-24.0, 60.0, 60.0]
    },
    {
      path: 'M8 60a52 20 0 1 0 104 0a52 20 0 1 0 -104 0Z',
      weight: 1.0,
      opacity: 0.45,
      rotate: [24.0, 60.0, 60.0]
    },
    {
      path: 'M55 38h10q18 0 18 18v8q0 18 -18 18h-10q-18 0 -18 -18v-8q0 -18 18 -18Z',
      weight: 2.2,
      fill: 'rgba(59,130,246,0.10)'
    },
    {
      path: 'M52.2 53h0.1q3.2 0 3.2 3.2v4.1q0 3.2 -3.2 3.2h-0.1q-3.2 0 -3.2 -3.2v-4.1q0 -3.2 3.2 -3.2Z',
      fill: 'foil'
    },
    {
      path: 'M67.7 53h0.1q3.2 0 3.2 3.2v4.1q0 3.2 -3.2 3.2h-0.1q-3.2 0 -3.2 -3.2v-4.1q0 -3.2 3.2 -3.2Z',
      fill: 'foil'
    },
    { path: 'M49 34 L52 26 L60 31 L68 26 L71 34 Z', weight: 1.7, fill: 'rgba(96,165,250,0.18)' },
    { path: 'M58 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', fill: 'foil' },
    { path: 'M58 110a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', fill: 'foil' },
    { path: 'M8 60a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', fill: 'foil' },
    { path: 'M108 60a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', fill: 'foil' }
  ],
  seal: [
    { path: 'M4 32a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z', weight: 1.3, dash: [3.0, 2.5] },
    { path: 'M10 32a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z', weight: 1.4, fill: 'rgba(59,130,246,0.10)' },
    { path: 'M30 23h4q8.5 0 8.5 8.5v2q0 8.5 -8.5 8.5h-4q-8.5 0 -8.5 -8.5v-2q0 -8.5 8.5 -8.5Z', weight: 1.5 },
    { path: 'M26.6 32a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z', fill: 'foil' },
    { path: 'M33.6 32a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z', fill: 'foil' },
    { path: 'M32 6 V11 M32 53 V58 M6 32 H11 M53 32 H58', weight: 1.3 }
  ]
}
