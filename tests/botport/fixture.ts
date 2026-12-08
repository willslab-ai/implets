import { test as base, expect } from '@playwright/test'
import type * as api from '@botlings/botport'
import type { BotportPreload, Draft, SaveReply } from '@botlings/botport'
declare global {
  interface Window {
    bp: typeof api
    book: ReturnType<typeof api.mountBotport>
    __BOTLINGS_HOST__?: BotportPreload
    lastDraft?: Draft
    finishSave?: (reply: SaveReply) => void
    outcomes: Record<string, SaveReply>
    notices: string[]
  }
}
export const test = base
export { expect }
export const fields = {
  dna: 'v1:orb:clay',
  displayName: 'Will',
  coverStyle: 'obsidian',
  pageStyle: 'cream',
  signatureStyle: 'clean'
} as const
export const identity = {
  ...fields,
  v: 1,
  pid: '7K4M9P2Q8R',
  registeredAt: 'SELF-ISSUED',
  createdAt: Date.UTC(2026, 11, 7),
  revision: 1
}
