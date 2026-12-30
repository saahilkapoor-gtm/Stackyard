import { useSyncExternalStore } from 'react'

const subscribe = (fn: () => void) => { addEventListener('hashchange', fn); return () => removeEventListener('hashchange', fn) }
const snapshot = () => location.hash

/** Hash routing, so the app needs no server rules on GitHub Pages. */
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, snapshot)
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p) } catch { return p } })
}
export const go = (href: string) => { location.hash = href }
