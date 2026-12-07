export const BOTLING_VARIANTS = [
  'pebble',
  'orb',
  'squircle',
  'pill',
  'cloud',
  'clover',
  'star',
  'gem',
  'drop',
  'hex',
  'dome',
  'wedge'
] as const

export type BotlingVariant = (typeof BOTLING_VARIANTS)[number]

export const BOTLING_VARIANT_LABELS: Record<BotlingVariant, string> = {
  pebble: 'Pebble',
  orb: 'Orb',
  squircle: 'Squircle',
  pill: 'Pill',
  cloud: 'Cloud',
  clover: 'Clover',
  star: 'Star',
  gem: 'Gem',
  drop: 'Drop',
  hex: 'Hex',
  dome: 'Dome',
  wedge: 'Wedge'
}

export const BOTLING_FINISHES = ['clay', 'gloss'] as const
export type BotlingFinish = (typeof BOTLING_FINISHES)[number]

export const BOTLING_EYE_SIZE_STEPS = [0.78, 1, 1.24, 1.48, 1.72, 1.98, 2.22] as const
export const BOTLING_EYE_SIZE_TAGS = ['XS', 'S', 'M', 'L', 'XL', '2XL', 'Max'] as const
export const BOTLING_EYE_SIZE_MIN = BOTLING_EYE_SIZE_STEPS[0]
export const BOTLING_EYE_SIZE_DEFAULT_IDX = 3
export const BOTLING_EYE_SIZE_DEFAULT = BOTLING_EYE_SIZE_STEPS[BOTLING_EYE_SIZE_DEFAULT_IDX]
export const BOTLING_EYE_SIZE_MAX = BOTLING_EYE_SIZE_STEPS[BOTLING_EYE_SIZE_STEPS.length - 1]

export const BOTLING_ITEM_SCALE_STEPS = [0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8] as const
export const BOTLING_ITEM_SCALE_MIN = BOTLING_ITEM_SCALE_STEPS[0]
export const BOTLING_ITEM_SCALE_DEFAULT_IDX = 2
export const BOTLING_ITEM_SCALE_DEFAULT = BOTLING_ITEM_SCALE_STEPS[BOTLING_ITEM_SCALE_DEFAULT_IDX]
export const BOTLING_ITEM_SCALE_MAX = BOTLING_ITEM_SCALE_STEPS[BOTLING_ITEM_SCALE_STEPS.length - 1]

export const BOTLING_EYE_SHAPES = ['pill', 'round', 'almond', 'happy', 'anime', 'star'] as const
export type BotlingEyeShape = (typeof BOTLING_EYE_SHAPES)[number]

export const BOTLING_EYE_SHAPE_LABELS: Record<BotlingEyeShape, string> = {
  pill: 'Pill',
  round: 'Round',
  almond: 'Cool',
  happy: 'Happy',
  anime: 'Anime',
  star: 'Star'
}

export const BOTLING_EYE_SHAPE_ASPECT: Record<BotlingEyeShape, { w: number; h: number; rxRatio: number }> = {
  pill: { w: 1, h: 1, rxRatio: 0.5 },
  round: { w: 1.18, h: 0.84, rxRatio: 0.5 },
  almond: { w: 1.22, h: 0.68, rxRatio: 0.46 },
  happy: { w: 1.12, h: 0.92, rxRatio: 0.5 },
  anime: { w: 1.24, h: 1.12, rxRatio: 0.48 },
  star: { w: 1.24, h: 1.08, rxRatio: 0.5 }
}

export const BOTLING_EMOTION_MODES = ['auto', 'none', 'happy', 'wink', 'curious', 'sleepy'] as const
export type BotlingEmotionMode = (typeof BOTLING_EMOTION_MODES)[number]

export const BOTLING_MOODS = ['idle', 'think', 'work', 'happy', 'alert', 'wink', 'curious', 'sleepy', 'none'] as const
export type BotlingMood = (typeof BOTLING_MOODS)[number]

export const BOTLING_HAIR_TOPPERS = [
  'tuft',
  'quiff',
  'curly',
  'mohawk',
  'bob',
  'pigtails',
  'ponytail',
  'bow-hair',
  'updo'
] as const

export const BOTLING_HAT_TOPPERS = [
  'beanie',
  'beret',
  'cowboy',
  'cap',
  'crown',
  'tophat',
  'wizard',
  'cat-ears',
  'sprout',
  'halo'
] as const

export const BOTLING_TOPPERS = [...BOTLING_HAIR_TOPPERS, ...BOTLING_HAT_TOPPERS] as const
export type BotlingBaseTopper = (typeof BOTLING_TOPPERS)[number]

export const BOTLING_TOPPER_LABELS: Record<string, string> = {
  '': 'None',
  tuft: 'Tuft',
  quiff: 'Quiff',
  curly: 'Curly',
  mohawk: 'Mohawk',
  bob: 'Bob',
  pigtails: 'Pigtails',
  ponytail: 'Ponytail',
  'bow-hair': 'Hair Bow',
  updo: 'Updo',
  beanie: 'Beanie',
  beret: 'Beret',
  cowboy: 'Cowboy',
  cap: 'Cap',
  crown: 'Crown',
  tophat: 'Top Hat',
  wizard: 'Wizard',
  'cat-ears': 'Cat Ears',
  sprout: 'Sprout',
  halo: 'Halo'
}

export const BOTLING_GLASSES = ['round', 'shades', 'cat', 'visor', 'monocle'] as const
export type BotlingBaseGlasses = (typeof BOTLING_GLASSES)[number]

export const BOTLING_GLASSES_TINTS = ['auto', 'clear', 'sun'] as const
export type BotlingGlassesTint = (typeof BOTLING_GLASSES_TINTS)[number]

export const BOTLING_GLASSES_LABELS: Record<string, string> = {
  '': 'None',
  round: 'Round',
  shades: 'Wayfarer',
  cat: 'Cat-Eye',
  visor: 'Visor',
  monocle: 'Monocle'
}

export const BOTLING_NECKS = ['bowtie', 'scarf', 'tie', 'headphones', 'bandana', 'pearls', 'star-necklace'] as const
export type BotlingBaseNeck = (typeof BOTLING_NECKS)[number]

export const BOTLING_NECK_LABELS: Record<string, string> = {
  '': 'None',
  bowtie: 'Bowtie',
  scarf: 'Scarf',
  tie: 'Tie',
  headphones: 'Headphones',
  bandana: 'Bandana',
  pearls: 'Pearls',
  'star-necklace': 'Star Charm'
}

export const BOTLING_FLAIRS = [
  'freckles',
  'blush',
  'earrings',
  'sparkle',
  'mustache',
  'beard',
  'goatee',
  'long-beard',
  'sideburns'
] as const
export type BotlingBaseFlair = (typeof BOTLING_FLAIRS)[number]

export const BOTLING_FLAIR_LABELS: Record<string, string> = {
  '': 'None',
  freckles: 'Freckles',
  blush: 'Blush',
  earrings: 'Earrings',
  sparkle: 'Sparkle',
  mustache: 'Mustache',
  beard: 'Short Beard',
  goatee: 'Goatee',
  'long-beard': 'Long Beard',
  sideburns: 'Sideburns'
}

export type BotlingSlot = 'topper' | 'glasses' | 'neck' | 'flair'

export interface BotlingConfig {
  variant: BotlingVariant
  finish: BotlingFinish
  color: string
  eyeSize: number
  eyeShape: BotlingEyeShape
  feeling: BotlingEmotionMode
  topper: string
  topperColor: string
  topperScale: number
  glasses: string
  glassesColor: string
  glassesScale: number
  glassesTint: BotlingGlassesTint
  neck: string
  neckColor: string
  neckScale: number
  flair: string
  flairColor: string
  flairScale: number
}

export interface VariantMetrics {
  eyeSep: number
  eyeY: number
  eyeW: number
  eyeH: number
  faceRx: number
  faceRy: number
  crownY: number
  crownScale: number
  chinY: number
  sideRx: number
  earY: number
}

export interface BotlingPalette {
  highlight: string
  lit: string
  mid: string
  shadow: string
  deepShadow: string
  rim: string
  edgeStroke: string
  specularOpacity: number
  rimOpacity: number
  eyeFill: string
  eyeRecess: string
  eyeSheen: string
  groundShadow: string
  isDarkBody: boolean
}

export interface BotlingAccessoryPalette {
  hairLit: string
  hairMid: string
  hairShadow: string
  hatLit: string
  hatMid: string
  hatShadow: string
  hatStripe: string
  hasCustomTopperColor: boolean
  glassesLit: string
  glassesMid: string
  glassesShadow: string
  hasCustomGlassesColor: boolean
  neckLit: string
  neckMid: string
  neckShadow: string
  neckStripe: string
  hasCustomNeckColor: boolean
  flairLit: string
  flairMid: string
  flairShadow: string
  freckle: string
  hasCustomFlairColor: boolean
  innerEar: string
  goldLit: string
  goldShadow: string
}

export interface BotlingAccessoryAnchors {
  metrics: VariantMetrics
  eyeSep: number
  eyeY: number
  lensR: number
  cheekY: number
  uid: string
}

export interface BotlingPackDrawResult {
  back?: string
  front?: string
}

export interface BotlingPackItem {
  /** Local item id (lowercase alphanumeric + hyphen), registered as `@<packId>/<id>`. */
  id: string
  slot: BotlingSlot
  label: string
  /** Optional subcategory when slot === 'topper'. */
  category?: 'hair' | 'hat'
  /** Optional custom viewBox for cropped studio thumbnail. */
  thumbViewBox?: string
  draw: (
    anchors: BotlingAccessoryAnchors,
    palette: BotlingPalette,
    acc: BotlingAccessoryPalette
  ) => BotlingPackDrawResult
}

export interface BotlingPack {
  /** Lowercase pack namespace (e.g. `holidays`, `seasons`). */
  id: string
  name: string
  version?: string
  items: readonly BotlingPackItem[]
}

export const CUTE_BOTLING_NAMES = [
  'Mochi',
  'Pip',
  'Bloop',
  'Noodle',
  'Kip',
  'Waffle',
  'Sprout',
  'Gizmo',
  'Cosmo',
  'Biscuit',
  'Tofu',
  'Pixel',
  'Luma',
  'Fig',
  'Ollie',
  'Puff',
  'Zuzu',
  'Clover',
  'Milo',
  'Poppy',
  'Nibbles',
  'Bean',
  'Pebble',
  'Bramble',
  'Tango',
  'Juniper',
  'Sable',
  'Ziggy',
  'Puddles',
  'Vesper'
] as const

export const DEFAULT_BOTLING_CONFIG: BotlingConfig = {
  variant: 'pebble',
  finish: 'clay',
  color: '#8b5cf6',
  eyeSize: BOTLING_EYE_SIZE_DEFAULT,
  eyeShape: 'pill',
  feeling: 'auto',
  topper: '',
  topperColor: 'auto',
  topperScale: BOTLING_ITEM_SCALE_DEFAULT,
  glasses: '',
  glassesColor: 'auto',
  glassesScale: BOTLING_ITEM_SCALE_DEFAULT,
  glassesTint: 'auto',
  neck: '',
  neckColor: 'auto',
  neckScale: BOTLING_ITEM_SCALE_DEFAULT,
  flair: '',
  flairColor: 'auto',
  flairScale: BOTLING_ITEM_SCALE_DEFAULT
}
