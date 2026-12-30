import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Blocks, PageHead, Section, VerdictTag } from '../components/ui'
import { CATALOG } from '../lib/catalog'
import { complete, entities, run, type Block } from '../lib/commands'
import { go, useRoute } from '../lib/router'
import { RULE_TEXT } from '../lib/rules'
import { useStore } from '../lib/store'

interface Entry { id: number; command: string; blocks: Block[] }

// Kept outside the component so the transcript survives moving between pages.
const session = { entries: [] as Entry[], history: [] as string[], next: 1 }
export const clearSession = () => { session.entries = []; session.history = [] }

export function Agent() {
  const { state, analysis, update } = useStore()
  const route = useRoute()
  const [entries, setEntries] = useState(session.entries)
  const [value, setValue] = useState('')
  const [back, setBack] = useState(0)
  const [scoreTool, setScoreTool] = useState('')
  const [pair, setPair] = useState(['', ''])
  const [add, setAdd] = useState('')
  const log = useRef<HTMLDivElement>(null)

  const execute = useCallback((command: string) => {
    const line = command.trim()
    if (!line) return
    const result = run(line, { state, analysis })
    session.history = [...session.history.filter((h) => h !== line), line].slice(-50)
    const { effect } = result
    if (effect?.type === 'clear') session.entries = []
    else session.entries = [...session.entries, { id: session.next++, command: line, blocks: result.blocks }].slice(-40)
    setEntries(session.entries)
    setBack(0)
    if (effect?.type === 'add') update((s) => ({ ...s, shortlist: [...s.shortlist, effect.productId] }))
    if (effect?.type === 'remove') update((s) => ({ ...s, shortlist: s.shortlist.filter((x) => x !== effect.productId) }))
    if (effect?.type === 'go') go(effect.href)
  }, [state, analysis, update])

  // "#/agent/run/<command>" comes from the command bar and from links on other pages.
  useEffect(() => {
    const [section, action, command] = route
    if (section !== 'agent') return
    if (action === 'run' && command && location.hash.startsWith('#/agent/run/')) {
      history.replaceState(null, '', '#/agent')
      execute(command)
      document.getElementById('terminal-input')?.focus({ preventScroll: true })
    }
    if (action === 'rules') {
      const h = document.getElementById('rules')
      h?.scrollIntoView()
      h?.focus({ preventScroll: true })
    }
  }, [route, execute])

  // Show the newest result from its first line.
  useLayoutEffect(() => {
    const el = log.current
    const last = el?.lastElementChild as HTMLElement | null
    if (el && last) el.scrollTop = last.offsetTop - 16
  }, [entries])

  const names = entities(state).map((e) => e.name)
  return (
    <>
      <PageHead title="Agent">Ask with a command or a button. Answers come from fixed rules over your own data. No AI model is running.</PageHead>
      <div className="agent">
        <div className="terminal">
          <div className="log" ref={log} role="log" aria-label="Command output" tabIndex={0}>
            {entries.length === 0 && <p className="term-muted">Type help to see every command, or start with recommend.</p>}
            {entries.map((e) => (
              <div key={e.id} className="entry">
                <p className="prompt-line"><span aria-hidden="true">&gt; </span>{e.command}</p>
                <Blocks blocks={e.blocks} onCommand={execute} />
              </div>
            ))}
          </div>
          <form className="term-form" onSubmit={(e) => { e.preventDefault(); execute(value); setValue('') }}>
            <label htmlFor="terminal-input"><span aria-hidden="true">&gt;</span><span className="sr">Command</span></label>
            <input
              id="terminal-input" value={value} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="help"
              onChange={(e) => { setValue(e.target.value); setBack(0) }}
              onKeyDown={(e) => {
                const h = session.history
                if (e.key === 'Tab' && !e.shiftKey) {
                  const full = complete(value, state)
                  if (full) { e.preventDefault(); setValue(full) }
                } else if (e.key === 'ArrowUp' && h.length) {
                  e.preventDefault()
                  const n = Math.min(back + 1, h.length)
                  setBack(n); setValue(h[h.length - n])
                } else if (e.key === 'ArrowDown' && back > 0) {
                  e.preventDefault()
                  setBack(back - 1); setValue(back === 1 ? '' : h[h.length - back + 1])
                } else if (e.key === 'Escape') { setValue(''); setBack(0) }
              }}
            />
            <button>Run</button>
          </form>
        </div>

        <div className="agent-side">
          <h2>Or pick one</h2>
          <div className="picks">
            {['recommend', 'score', 'usage', 'seats', 'shortlist', 'catalog', 'help', 'clear'].map((c) => <button key={c} className="btn" onClick={() => execute(c)}>{c}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (scoreTool) execute(`score ${scoreTool}`) }}>
            <label htmlFor="s1">Score one tool</label>
            <div className="join"><Pick id="s1" value={scoreTool} onChange={setScoreTool} names={state.org.tools.map((t) => t.name)} /><button className="btn" disabled={!scoreTool}>Score</button></div>
          </form>
          <form onSubmit={(e) => { e.preventDefault(); if (pair[0] && pair[1]) execute(`compare ${pair[0]}, ${pair[1]}`) }}>
            <label htmlFor="c1">Compare two</label>
            <Pick id="c1" value={pair[0]} onChange={(v) => setPair([v, pair[1]])} names={names} />
            <div className="join"><Pick id="c2" label="Compare with" value={pair[1]} onChange={(v) => setPair([pair[0], v])} names={names.filter((n) => n !== pair[0])} /><button className="btn" disabled={!pair[0] || !pair[1]}>Compare</button></div>
          </form>
          <form onSubmit={(e) => { e.preventDefault(); if (add) { execute(`add ${add} to shortlist`); setAdd('') } }}>
            <label htmlFor="a1">Add to shortlist</label>
            <div className="join"><Pick id="a1" value={add} onChange={setAdd} names={CATALOG.filter((p) => !state.shortlist.includes(p.id)).map((p) => p.name)} /><button className="btn" disabled={!add}>Add</button></div>
          </form>
        </div>
      </div>

      <Section id="rules" title="The rules behind recommendations" note="Checked in this order for every tool you pay for, then for the catalog.">
        <dl className="rules">{RULE_TEXT.map((r) => <div key={r.verdict}><dt><VerdictTag verdict={r.verdict} /></dt><dd>{r.text}</dd></div>)}</dl>
      </Section>
    </>
  )
}

function Pick({ id, value, onChange, names, label }: { id: string; value: string; onChange: (v: string) => void; names: string[]; label?: string }) {
  return (
    <select id={id} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Choose</option>
      {names.map((n) => <option key={n}>{n}</option>)}
    </select>
  )
}
