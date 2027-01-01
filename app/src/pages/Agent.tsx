// src/pages/Agent.tsx
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Blocks, PageHead, Section, VerdictTag } from '../components/ui'
import { buildPayload, fallbackCommand, fetchAnswer, toQuestion, ungrounded, type AskPayload } from '../lib/ask'
import { CATALOG } from '../lib/catalog'
import { aiAllowed, isUntouchedSample, setAiAllowed, useAiAllowed } from '../lib/consent'
import { complete, entities, run, type Block } from '../lib/commands'
import { go, useRoute } from '../lib/router'
import { RULE_TEXT } from '../lib/rules'
import { useStore } from '../lib/store'

type Ask =
  | { status: 'pending' }
  | { status: 'ai'; answer: string; usesQuestionFigure: boolean }
  | { status: 'rule'; why: keyof typeof WHY; command: string }
interface Entry { id: number; command: string; blocks: Block[]; ask?: Ask }

const WHY = {
  off: 'The AI model is off for your own data, so nothing was sent. Tick the box above to turn it on. This comes from the fixed rules.',
  limit: 'AI limit reached, so this comes from the fixed rules.',
  unavailable: 'The AI model is unavailable right now, so this comes from the fixed rules.',
  figure: 'The AI answer had a figure that is not in your data, so it was discarded. This comes from the fixed rules.',
}
const QUESTIONS = ['What should we cut first, and why?', 'How much could we save in a year?', 'Which tool is earning its price?']

// Kept outside the component so the transcript, and any answer still on its way, survives moving between pages.
// Requests are not tied to mounting: strict mode unmounts once in development and would cancel them.
const session = { entries: [] as Entry[], history: [] as string[], next: 1, requests: new Set<AbortController>() }
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
const getEntries = () => session.entries
const setEntries = (entries: Entry[]) => { session.entries = entries; listeners.forEach((fn) => fn()) }
const addEntry = (entry: Omit<Entry, 'id'>) => {
  const id = session.next++
  setEntries([...session.entries, { ...entry, id }].slice(-40))
  return id
}
const clearEntries = () => {
  session.requests.forEach((r) => r.abort())
  session.requests.clear()
  setEntries([])
}
export const clearSession = () => { session.history = []; setAiAllowed(false); clearEntries() }

async function ask(line: string, payload: AskPayload, fallback: { command: string; blocks: Block[] }) {
  const id = addEntry({ command: line, blocks: [], ask: { status: 'pending' } })
  const request = new AbortController()
  session.requests.add(request)
  const result = await fetchAnswer(payload, request.signal)
  session.requests.delete(request)
  if (request.signal.aborted) return

  let done: Pick<Entry, 'ask' | 'blocks'>
  if (result.ok && !ungrounded(result.answer, payload).length) {
    const usesQuestionFigure = ungrounded(result.answer, payload.data).length > 0
    done = { ask: { status: 'ai', answer: result.answer, usesQuestionFigure }, blocks: [] }
  } else {
    done = { ask: { status: 'rule', why: result.ok ? 'figure' : result.why, command: fallback.command }, blocks: fallback.blocks }
  }
  setEntries(session.entries.map((e) => (e.id === id ? { ...e, ...done } : e)))
}

export function Agent() {
  const { state, analysis, recs, update } = useStore()
  const route = useRoute()
  const entries = useSyncExternalStore(subscribe, getEntries)
  const [value, setValue] = useState('')
  const [back, setBack] = useState(0)
  const [scoreTool, setScoreTool] = useState('')
  const [pair, setPair] = useState(['', ''])
  const [add, setAdd] = useState('')
  const log = useRef<HTMLDivElement>(null)

  const execute = useCallback((command: string) => {
    const line = command.trim()
    if (!line) return
    session.history = [...session.history.filter((h) => h !== line), line].slice(-50)
    setBack(0)

    const question = toQuestion(line)
    if (question === '') {
      addEntry({ command: line, blocks: [{ kind: 'text', text: 'Type a question after ask, for example: ask what should we cut first?' }] })
      return
    }
    if (question !== null) {
      if (session.entries.some((e) => e.command === line && e.ask?.status === 'pending')) return
      const rule = fallbackCommand(question)
      if (!aiAllowed(state)) {
        addEntry({ command: line, ask: { status: 'rule', why: 'off', command: rule }, blocks: run(rule, { state, analysis }).blocks })
        return
      }
      void ask(line, buildPayload(question, state.org, analysis, recs), { command: rule, blocks: run(rule, { state, analysis }).blocks })
      return
    }

    const { blocks, effect } = run(line, { state, analysis })
    if (effect?.type === 'clear') clearEntries()
    else addEntry({ command: line, blocks })
    if (effect?.type === 'add') update((s) => ({ ...s, shortlist: [...s.shortlist, effect.productId] }))
    if (effect?.type === 'remove') update((s) => ({ ...s, shortlist: s.shortlist.filter((x) => x !== effect.productId) }))
    if (effect?.type === 'go') go(effect.href)
  }, [state, analysis, recs, update])

  // "#/agent/run/<command or question>" comes from the command bar and from links on other pages.
  // The hash is replaced before running, so a second effect run (strict mode) finds nothing to do.
  useEffect(() => {
    const [section, action, ...rest] = route
    if (section !== 'agent') return
    const command = rest.join('/') // A question may contain a slash.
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

  // Show the newest entry from its first line. An answer arriving later does not move the log.
  const lastId = entries.at(-1)?.id
  useLayoutEffect(() => {
    const el = log.current
    const last = el?.lastElementChild as HTMLElement | null
    if (el && last) el.scrollTop = last.offsetTop - 16
  }, [lastId])

  const names = entities(state).map((e) => e.name)
  const ai = useAiAllowed(state)
  const sample = isUntouchedSample(state)
  return (
    <>
      <PageHead title="Agent">Ask a question or run a command. An AI model answers questions, and its figures are checked against your data. Commands use fixed rules only.</PageHead>
      <div className="ask-bar">
        <div className="row" role="group" aria-label="Suggested questions">
          {QUESTIONS.map((q) => <button key={q} className="btn" onClick={() => execute(q)}>{q}</button>)}
        </div>
        <p className="note">Asking a question sends it to an AI model hosted on Cloudflare, with your tool names, categories, prices, seats, scores, usage totals and head counts. Names of your people and company are swapped out where the app recognizes them, but nicknames or misspellings can slip through. Per-person usage is not sent. Commands run in this browser.</p>
        {!sample && (
          <label className="consent">
            <input type="checkbox" checked={ai} onChange={(e) => setAiAllowed(e.target.checked)} />
            Send my questions and that summary of my data to the AI model
          </label>
        )}
      </div>
      <div className="agent">
        <div className="terminal">
          <div className="log" ref={log} role="log" aria-label="Answers and command output" tabIndex={0}>
            {entries.length === 0 && <p className="term-muted">Ask a question in your own words, or type help to see every command.</p>}
            {entries.map((e) => (
              <div key={e.id} className="entry">
                <p className="prompt-line"><span aria-hidden="true">&gt; </span>{e.command}</p>
                {e.ask && <AskStatus ask={e.ask} />}
                <Blocks blocks={e.blocks} onCommand={execute} />
              </div>
            ))}
          </div>
          <form className="term-form" onSubmit={(e) => { e.preventDefault(); execute(value); setValue('') }}>
            <label htmlFor="terminal-input"><span aria-hidden="true">&gt;</span><span className="sr">Question or command</span></label>
            <input
              id="terminal-input" value={value} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Ask a question or type help"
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
          <p className="term-send">{ai ? `A question you run is sent to the AI model with ${sample ? 'the sample' : 'your'} summary.` : 'AI is off for your data: nothing you type here is sent.'}</p>
        </div>

        <div className="agent-side">
          <h2>Or pick a command</h2>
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

function AskStatus({ ask }: { ask: Ask }) {
  if (ask.status === 'pending') return <p className="term-muted">Asking the AI model...</p>
  if (ask.status === 'rule') {
    return <p className="ask-head"><span className="ask-source">Rule answer</span> <span>{WHY[ask.why]} Closest command: {ask.command}.</span></p>
  }
  return (
    <>
      <p className="ask-head">
        <span className="ask-source ai">AI answer</span>{' '}
        <span>figures checked against your data{ask.usesQuestionFigure && ', except any repeated from your question'}</span>
      </p>
      <p className="ask-answer">{ask.answer}</p>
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
