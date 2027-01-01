import { useSyncExternalStore } from 'react'
import { sampleOrg } from './sample'
import type { State } from './types'

/** True only for the made-up sample company with generated usage. Any edit or import makes it the visitor's own data. */
export const isUntouchedSample = (state: Pick<State, 'org' | 'usageSource'>) =>
  state.usageSource === 'sample' && JSON.stringify(state.org) === JSON.stringify(sampleOrg())

// The opt-in for own data is kept in memory only, so it is asked again after a reload or a reset.
let allowed = false
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }

export const aiAllowed = (state: Pick<State, 'org' | 'usageSource'>) => allowed || isUntouchedSample(state)
export const setAiAllowed = (next: boolean) => { allowed = next; listeners.forEach((fn) => fn()) }
export const useAiAllowed = (state: Pick<State, 'org' | 'usageSource'>) => useSyncExternalStore(subscribe, () => aiAllowed(state))
