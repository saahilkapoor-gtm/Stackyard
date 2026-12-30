import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { recommend, type Recommendation } from './rules'
import { analyze, type Analysis } from './score'
import { emptyState, KEY, parse, serialize } from './storage'
import type { State } from './types'

interface Toast { id: number; text: string; undo?: State }
interface Store {
  state: State
  analysis: Analysis | null
  recs: Recommendation[]
  toast: Toast | null
  saveFailed: boolean
  /** Changes the state. With a message, shows it and offers undo. */
  update: (fn: (s: State) => State, message?: string) => void
  undo: () => void
  dismiss: () => void
}

const Context = createContext<Store | null>(null)

const read = () => {
  try { return parse(localStorage.getItem(KEY)) } catch { return emptyState() }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(read)
  const [toast, setToast] = useState<Toast | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const current = useRef(state)

  const commit = useCallback((next: State) => {
    current.current = next
    setState(next)
    try {
      if (serialize(next) === serialize(emptyState())) localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, serialize(next))
      setSaveFailed(false)
    } catch { setSaveFailed(true) }
  }, [])

  const update = useCallback((fn: (s: State) => State, message?: string) => {
    const before = current.current
    const next = fn(before)
    if (next === before) return
    commit(next)
    setToast(message ? { id: Date.now(), text: message, undo: before } : null)
  }, [commit])

  const undo = useCallback(() => {
    if (toast?.undo) { commit(toast.undo); setToast({ id: Date.now(), text: 'Change undone.' }) }
  }, [toast, commit])

  // Keep other open tabs in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY && e.key !== null) return
      current.current = read()
      setState(current.current)
      setToast(null)
    }
    addEventListener('storage', onStorage)
    return () => removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 8000)
    return () => clearTimeout(t)
  }, [toast])

  const analysis = useMemo(() => analyze(state.org, state.usage), [state.org, state.usage])
  const recs = useMemo(() => recommend(state.org, analysis), [state.org, analysis])
  const value = useMemo(() => ({ state, analysis, recs, toast, saveFailed, update, undo, dismiss: () => setToast(null) }), [state, analysis, recs, toast, saveFailed, update, undo])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useStore() {
  const store = useContext(Context)
  if (!store) throw new Error('useStore needs StoreProvider')
  return store
}
