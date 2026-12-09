/** Title-cased labels for a token list, with optional overrides (and extra keys such as `''`). */
function itemLabels<T extends string>(items: readonly T[], overrides: Record<string, string> = {}): Record<T, string> {
  return { ...Object.fromEntries(items.map(id => [id, id[0].toUpperCase() + id.slice(1)])), ...overrides } as Record<T, string>
}

export const IMPLET_VARIANTS = ['pebble', 'orb', 'squircle', 'pill', 'cloud', 'clover', 'star', 'gem', 'drop', 'hex', 'dome', 'wedge'] as const
export type ImpletVariant = (typeof IMPLET_VARIANTS)[number]
export const IMPLET_VARIANT_LABELS: Record<ImpletVariant, string> = itemLabels(IMPLET_VARIANTS)

export const IMPLET_FINISHES = ['clay', 'gloss'] as const
export type ImpletFinish = (typeof IMPLET_FINISHES)[number]

export const IMPLET_EYE_SIZE_STEPS = [0.78, 1, 1.24, 1.48, 1.72, 1.98, 2.22] as const
export const IMPLET_EYE_SIZE_TAGS = ['XS', 'S', 'M', 'L', 'XL', '2XL', 'Max'] as const
export const IMPLET_EYE_SIZE_MIN = IMPLET_EYE_SIZE_STEPS[0]
export const IMPLET_EYE_SIZE_DEFAULT_IDX = 3
export const IMPLET_EYE_SIZE_DEFAULT = IMPLET_EYE_SIZE_STEPS[IMPLET_EYE_SIZE_DEFAULT_IDX]
export const IMPLET_EYE_SIZE_MAX = IMPLET_EYE_SIZE_STEPS[IMPLET_EYE_SIZE_STEPS.length - 1]

export const IMPLET_ITEM_SCALE_STEPS = [0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8] as const
export const IMPLET_ITEM_SCALE_MIN = IMPLET_ITEM_SCALE_STEPS[0]
export const IMPLET_ITEM_SCALE_DEFAULT_IDX = 2
export const IMPLET_ITEM_SCALE_DEFAULT = IMPLET_ITEM_SCALE_STEPS[IMPLET_ITEM_SCALE_DEFAULT_IDX]
export const IMPLET_ITEM_SCALE_MAX = IMPLET_ITEM_SCALE_STEPS[IMPLET_ITEM_SCALE_STEPS.length - 1]

export const IMPLET_EYE_SHAPES = ['pill', 'round', 'almond', 'happy', 'anime', 'star'] as const
export type ImpletEyeShape = (typeof IMPLET_EYE_SHAPES)[number]
export const IMPLET_EYE_SHAPE_LABELS: Record<ImpletEyeShape, string> = itemLabels(IMPLET_EYE_SHAPES, { almond: 'Cool' })
export const IMPLET_EYE_SHAPE_ASPECT: Record<ImpletEyeShape, { w: number; h: number; rxRatio: number }> = {
  pill: { w: 1, h: 1, rxRatio: 0.5 },
  round: { w: 1.18, h: 0.84, rxRatio: 0.5 },
  almond: { w: 1.22, h: 0.68, rxRatio: 0.46 },
  happy: { w: 1.12, h: 0.92, rxRatio: 0.5 },
  anime: { w: 1.24, h: 1.12, rxRatio: 0.48 },
  star: { w: 1.24, h: 1.08, rxRatio: 0.5 }
}

export const IMPLET_MOODS = [
  'idle', 'happy', 'cozy', 'wink', 'curious', 'think', 'work',
  'sleepy', 'asleep', 'alert', 'worried', 'skeptical', 'mischievous', 'deadpan', 'bashful', 'none'
] as const
export type ImpletMood = (typeof IMPLET_MOODS)[number]

export const IMPLET_HAIR_TOPPERS = ['tuft', 'quiff', 'curly', 'mohawk', 'bob', 'pigtails', 'ponytail', 'bow-hair', 'updo', 'side-part'] as const
export const IMPLET_HAT_TOPPERS = ['beanie', 'beret', 'cowboy', 'cap', 'crown', 'tophat', 'wizard', 'cat-ears', 'sprout', 'halo'] as const
export const IMPLET_TOPPERS = [...IMPLET_HAIR_TOPPERS, ...IMPLET_HAT_TOPPERS] as const
export type ImpletBaseTopper = (typeof IMPLET_TOPPERS)[number]
export const IMPLET_TOPPER_LABELS: Record<string, string> = itemLabels(IMPLET_TOPPERS, {
  '': 'None', 'bow-hair': 'Hair Bow', 'side-part': 'Side Part', tophat: 'Top Hat', 'cat-ears': 'Cat Ears'
})

export const IMPLET_GLASSES = ['round', 'shades', 'cat', 'visor', 'monocle', 'aviator'] as const
export type ImpletBaseGlasses = (typeof IMPLET_GLASSES)[number]
export const IMPLET_GLASSES_TINTS = ['auto', 'clear', 'sun'] as const
export type ImpletGlassesTint = (typeof IMPLET_GLASSES_TINTS)[number]
export const IMPLET_GLASSES_LABELS: Record<string, string> = itemLabels(IMPLET_GLASSES, { '': 'None', shades: 'Wayfarer', cat: 'Cat-Eye' })

export const IMPLET_NECKS = ['bowtie', 'scarf', 'tie', 'headphones', 'bandana', 'pearls', 'star-necklace'] as const
export type ImpletBaseNeck = (typeof IMPLET_NECKS)[number]
export const IMPLET_NECK_LABELS: Record<string, string> = itemLabels(IMPLET_NECKS, { '': 'None', 'star-necklace': 'Star Charm' })

export const IMPLET_FLAIRS = ['freckles', 'blush', 'earrings', 'sparkle', 'mustache', 'beard', 'goatee', 'long-beard', 'sideburns'] as const
export type ImpletBaseFlair = (typeof IMPLET_FLAIRS)[number]
export const IMPLET_FLAIR_LABELS: Record<string, string> = itemLabels(IMPLET_FLAIRS, { '': 'None', 'long-beard': 'Long Beard' })

export type ImpletSlot = 'topper' | 'glasses' | 'neck' | 'flair'

/** Every slot contributes `<slot>` (item token), `<slot>Color` (preset id, hex or `auto`) and `<slot>Scale`. */
type SlotFields = Record<ImpletSlot, string> & Record<`${ImpletSlot}Color`, string> & Record<`${ImpletSlot}Scale`, number>

export interface ImpletConfig extends SlotFields {
  variant: ImpletVariant
  finish: ImpletFinish
  color: string
  eyeSize: number
  eyeShape: ImpletEyeShape
  topperWisdom: boolean
  flairWisdom: boolean
  glassesTint: ImpletGlassesTint
}

export type VariantMetrics = Record<
  'eyeSep' | 'eyeY' | 'eyeW' | 'eyeH' | 'faceRx' | 'faceRy' | 'crownY' | 'crownScale' | 'chinY' | 'sideRx' | 'earY', number>

type BodyPaint = 'highlight' | 'lit' | 'mid' | 'shadow' | 'deepShadow' | 'rim' | 'edgeStroke' | 'eyeFill' | 'eyeRecess' | 'eyeSheen' | 'groundShadow'
export interface ImpletPalette extends Record<BodyPaint, string> {
  specularOpacity: number
  rimOpacity: number
  isDarkBody: boolean
}

type AccessoryPaint = `${'hair' | 'hat' | 'glasses' | 'neck' | 'flair'}${'Lit' | 'Mid' | 'Shadow'}` | 'hatStripe' | 'neckStripe' | 'freckle' | 'innerEar' | 'goldLit' | 'goldShadow'
export interface ImpletAccessoryPalette extends Record<AccessoryPaint, string>, Record<`hasCustom${Capitalize<ImpletSlot>}Color`, boolean> {}

export interface ImpletAccessoryAnchors {
  metrics: VariantMetrics
  eyeSep: number
  eyeY: number
  lensR: number
  cheekY: number
  uid: string
}

export interface ImpletPackDrawResult {
  back?: string
  front?: string
}

export interface ImpletPackItem {
  /** Local item id (lowercase alphanumeric + hyphen), registered as `@<packId>/<id>`. */
  id: string
  slot: ImpletSlot
  label: string
  /** Optional subcategory when slot === 'topper'. */
  category?: 'hair' | 'hat'
  /** Optional custom viewBox for cropped studio thumbnail. */
  thumbViewBox?: string
  draw: (anchors: ImpletAccessoryAnchors, palette: ImpletPalette, acc: ImpletAccessoryPalette) => ImpletPackDrawResult
}

export interface ImpletPack {
  /** Lowercase pack namespace (e.g. `holidays`, `seasons`). */
  id: string
  name: string
  version?: string
  items: readonly ImpletPackItem[]
}

export const CUTE_IMPLET_NAMES: readonly string[] =
  'Mochi,Pip,Bloop,Noodle,Kip,Waffle,Sprout,Gizmo,Cosmo,Biscuit,Tofu,Pixel,Luma,Fig,Ollie,Puff,Zuzu,Clover,Milo,Poppy,Nibbles,Bean,Pebble,Bramble,Tango,Juniper,Sable,Ziggy,Puddles,Vesper'.split(',')

export const DEFAULT_IMPLET_CONFIG: ImpletConfig = {
  variant: 'pebble', finish: 'clay', color: '#8b5cf6', eyeSize: IMPLET_EYE_SIZE_DEFAULT, eyeShape: 'pill',
  topper: '', topperColor: 'auto', topperWisdom: false, topperScale: IMPLET_ITEM_SCALE_DEFAULT,
  glasses: '', glassesColor: 'auto', glassesScale: IMPLET_ITEM_SCALE_DEFAULT, glassesTint: 'auto',
  neck: '', neckColor: 'auto', neckScale: IMPLET_ITEM_SCALE_DEFAULT,
  flair: '', flairColor: 'auto', flairWisdom: false, flairScale: IMPLET_ITEM_SCALE_DEFAULT
}
