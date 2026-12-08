import type { ImpletPack, ImpletPackItem, ImpletSlot } from './types.js'

const PACK_ID_RE = /^[a-z0-9][a-z0-9-]{0,31}$/
const PACK_TOKEN_RE = /^@([a-z0-9][a-z0-9-]{0,31})\/([a-z0-9][a-z0-9-]{0,31})$/

const registry = new Map<string, ImpletPack>()

export function isPackToken(value: string): boolean {
  return PACK_TOKEN_RE.test(value)
}

export function parsePackToken(token: string): { packId: string; itemId: string } | null {
  const m = PACK_TOKEN_RE.exec(token)
  return m ? { packId: m[1], itemId: m[2] } : null
}

export function formatPackToken(packId: string, itemId: string): string {
  return `@${packId}/${itemId}`
}

/**
 * Register a lazy-loaded accessory pack.
 * Note: Pack `draw()` callbacks return raw SVG markup and are treated as trusted
 * executable extensions installed by the host application, never untrusted user input.
 */
export function registerPack(pack: ImpletPack): void {
  if (!PACK_ID_RE.test(pack.id)) throw new Error(`Invalid pack id "${pack.id}"`)
  const bad = pack.items.find(item => !PACK_ID_RE.test(item.id))
  if (bad) throw new Error(`Invalid item id "${bad.id}"`)
  registry.set(pack.id, pack)
}

export function unregisterPack(packId: string): boolean {
  return registry.delete(packId)
}

export function clearPacks(): void {
  registry.clear()
}

export function getPack(packId: string): ImpletPack | undefined {
  return registry.get(packId)
}

export function listPacks(): ImpletPack[] {
  return [...registry.values()]
}

export function resolvePackItem(slot: ImpletSlot, token: string): ImpletPackItem | undefined {
  const parsed = parsePackToken(token)
  return parsed ? registry.get(parsed.packId)?.items.find(item => item.slot === slot && item.id === parsed.itemId) : undefined
}

export function getPackItemsForSlot(slot: ImpletSlot): Array<{ token: string; pack: ImpletPack; item: ImpletPackItem }> {
  return listPacks().flatMap(pack =>
    pack.items.filter(item => item.slot === slot).map(item => ({ token: formatPackToken(pack.id, item.id), pack, item })))
}
