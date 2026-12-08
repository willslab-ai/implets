/// <reference types="vite/client" />
import { canonicalDna, normalizeName, readLocal, resolveMode, type LocalState } from '@implets/passport'

export function bootstrap() {
  const url = new URL(window.location.href)
  const edit = url.searchParams.getAll('edit').includes('passport')
  const mode = resolveMode(import.meta.env.VITE_PASSPORT ?? 'standalone', window)
  const local: LocalState = mode.mode === 'standalone' ? readLocal(window) : { state: 'ready', saved: null }
  const saved = mode.host?.initial.saved ?? (local.state === 'ready' ? local.saved : null)
  let canWrite = false
  if (mode.mode === 'standalone') {
    try {
      canWrite = !!(navigator.locks || window.indexedDB)
    } catch {
      /* Storage is restricted. */
    }
  }
  return { ...mode, local, saved, edit, canWrite }
}
export type Bootstrap = ReturnType<typeof bootstrap>
export function consumeEdit() {
  const url = new URL(location.href)
  if (!url.searchParams.getAll('edit').includes('passport')) return
  url.searchParams.delete('edit', 'passport')
  history.replaceState(history.state, '', url)
}
export function workingEvents() {
  let timer: ReturnType<typeof setTimeout>
  return {
    change(dna: string, name: string) {
      clearTimeout(timer)
      const canonical = canonicalDna(dna)
      if (canonical)
        timer = setTimeout(
          () =>
            window.dispatchEvent(
              new CustomEvent('implets:dna-change', { detail: { dna: canonical, name: normalizeName(name) } })
            ),
          400
        )
    },
    cancel() {
      clearTimeout(timer)
    }
  }
}
