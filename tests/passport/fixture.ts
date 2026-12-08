import { test as base, expect, type BrowserContext } from '@playwright/test'
import { request as httpsRequest } from 'node:https'
import type * as api from '@implets/passport'
import type { PassportPreload, Draft, SaveReply } from '@implets/passport'
declare global {
  interface Window {
    bp: typeof api
    book: ReturnType<typeof api.mountPassport>
    __IMPLETS_HOST__?: PassportPreload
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
export async function testDns(context: BrowserContext) {
  const ca = await (await context.request.get('http://127.0.0.1:42818/fixture-cert')).text()
  // Scoped DNS mapping for both engines. The transport checks the SAN and
  // chain for each HTTPS request with the fixture certificate as its sole CA.
  await context.route('https://studio.example.com/**', async route => {
    const url = new URL(route.request().url())
    const body = await new Promise<{ status: number; headers: Record<string, string>; body: Buffer }>(
      (resolve, reject) => {
        const req = httpsRequest(
          {
            hostname: '127.0.0.1',
            port: 42819,
            servername: url.hostname,
            ca,
            path: url.pathname + url.search,
            headers: { host: url.hostname },
            method: 'GET',
            agent: false
          },
          res => {
            const chunks: Buffer[] = []
            res.on('data', c => chunks.push(c))
            res.on('end', () =>
              resolve({
                status: res.statusCode!,
                headers: { 'content-type': String(res.headers['content-type'] ?? 'text/plain') },
                body: Buffer.concat(chunks)
              })
            )
          }
        )
        req.on('error', reject)
        req.end()
      }
    )
    await route.fulfill(body)
  })
}
