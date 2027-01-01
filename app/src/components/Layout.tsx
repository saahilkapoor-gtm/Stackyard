import { useEffect, useRef, useState, type ReactNode } from 'react'
import { toQuestion } from '../lib/ask'
import { useAiAllowed } from '../lib/consent'
import { go } from '../lib/router'
import { emptyState } from '../lib/storage'
import { useStore } from '../lib/store'
import { Confirm } from './ui'

const NAV = [
  { href: '#/', label: 'Dashboard', keys: ['', 'tool'] },
  { href: '#/plan', label: 'Savings plan', keys: ['plan'] },
  { href: '#/agent', label: 'Agent', keys: ['agent'] },
  { href: '#/catalog', label: 'Catalog', keys: ['catalog', 'product', 'buy'] },
  { href: '#/shortlist', label: 'Shortlist', keys: ['shortlist'] },
  { href: '#/map', label: 'Map', keys: ['map'] },
  { href: '#/usage', label: 'Usage data', keys: ['usage'] },
  { href: '#/setup/company', label: 'Org setup', keys: ['setup'] },
]

export const Mark = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M2 15h20v6H2zM2 8h13v5H2zM2 3h7v3H2z" /></svg>

export function Layout({ section, children }: { section: string; children: ReactNode }) {
  const { state, update } = useStore()
  const [open, setOpen] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [command, setCommand] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const ai = useAiAllowed(state)
  const main = useRef<HTMLElement>(null)

  useEffect(() => { setOpen(false) }, [children])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !el.closest('input, textarea, select, [contenteditable]') && !document.querySelector('dialog[open]')) {
        const target = document.getElementById('terminal-input') ?? input.current
        if (target?.offsetParent) { e.preventDefault(); target.focus() }
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="shell">
      <button className="skip" onClick={() => main.current?.focus()}>Skip to content</button>
      <aside className="side">
        <div className="side-top">
          <a className="brand" href="#/"><Mark />Stackyard</a>
          <button className="btn small menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
        <div id="nav" className={open ? 'nav open' : 'nav'} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
          <p className="org-name">{state.org.name}</p>
          <nav aria-label="Main">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} aria-current={n.keys.includes(section) ? 'page' : undefined} onClick={() => setOpen(false)}>
                {n.label}{n.label === 'Shortlist' && state.shortlist.length > 0 && <span className="nav-count">{state.shortlist.length}</span>}
              </a>
            ))}
          </nav>
          <div className="side-foot">
            <p>Saved in this browser. Asking the AI sends a summary out.</p>
            <button className="link" onClick={() => setResetting(true)}>Reset everything</button>
          </div>
        </div>
      </aside>
      <div className="body">
        {section !== 'agent' && section !== 'setup' && (
          <form className="cmdbar" onSubmit={(e) => { e.preventDefault(); if (command.trim()) { go(`#/agent/run/${encodeURIComponent(command.trim())}`); setCommand('') } }}>
            <label htmlFor="cmdbar">Run a command</label>
            <input id="cmdbar" ref={input} value={command} onChange={(e) => setCommand(e.target.value)} placeholder="for example, seats" autoComplete="off" autoCapitalize="off" spellCheck={false} />
            <kbd>/</kbd>
          </form>
        )}
        {section !== 'agent' && section !== 'setup' && !!toQuestion(command) && (
          <p className="cmdbar-note" role="status">{ai ? 'Enter sends this question to an AI model, with tool names and summary numbers.' : 'AI is off for your own data, so this will not be sent. You can turn it on on the Agent page.'}</p>
        )}
        {state.usageSource === 'sample' && (
          <p className="sample-bar"><b>Sample data.</b> These usage numbers are generated, not measured. <a href="#/usage">Import your own</a></p>
        )}
        <main ref={main} tabIndex={-1}>{children}</main>
      </div>
      {resetting && (
        <Confirm title="Reset everything?" confirm="Reset everything" onClose={() => setResetting(false)} onConfirm={() => { update(emptyState, 'Everything was reset.'); go('#/') }}>
          <p>This clears your org, usage data, shortlist and purchase requests from this browser.</p>
        </Confirm>
      )}
    </div>
  )
}

export function Toasts() {
  const { toast, undo, dismiss, saveFailed } = useStore()
  return (
    <div className="toasts" role="status">
      {saveFailed && <div className="toast"><span>Your browser would not save this change. It will be lost when you close the page. Storage may be full or blocked.</span></div>}
      {toast && <div className="toast" key={toast.id}><span>{toast.text}</span>{toast.undo && <button onClick={undo}>Undo</button>}<button onClick={dismiss}>Dismiss</button></div>}
    </div>
  )
}
