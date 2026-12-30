import { useMemo, useRef, useState } from 'react'
import { Confirm, Empty, ErrorIcon, Field, PageHead, Section } from '../components/ui'
import { parseUsageCsv, templateCsv } from '../lib/csv'
import { isoDay, longDate, today } from '../lib/dates'
import { count, list, uid } from '../lib/format'
import { go } from '../lib/router'
import { SAMPLE_DAYS, sampleUsage } from '../lib/sample'
import { useStore } from '../lib/store'
import type { UsageRow } from '../lib/types'

export function Usage() {
  const { state, analysis, update } = useStore()
  const { org, usage, usageSource } = state
  const [file, setFile] = useState<{ name: string; text: string } | null>(null)
  const [readError, setReadError] = useState('')
  const [slashDates, setSlashDates] = useState<'mdy' | 'dmy'>('mdy')
  const [session, setSession] = useState('15')
  const [mode, setMode] = useState<'replace' | 'add'>('replace')
  const [confirming, setConfirming] = useState<'sample' | 'clear' | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLDivElement>(null)

  const perSession = /^\d+(\.\d+)?$/.test(session) && Number(session) > 0 && Number(session) <= 480 ? Number(session) : 0
  const result = useMemo(() => (file ? parseUsageCsv(file.text, org, { slashDates, minutesPerSession: perSession || 15, today: today() }) : null), [file, org, slashDates, perSession])

  if (!org.people.length || !org.tools.length) {
    const need = !org.people.length ? 'people' : 'tools'
    return <><PageHead title="Usage data" /><Empty title={`Add your ${need} first`} action={<a className="btn primary" href={`#/setup/${need}`}>Add {need}</a>}>Usage is matched to the people and tools in your org.</Empty></>
  }

  const open = async (f: File | undefined) => {
    setReadError('')
    if (!f) return
    if (f.size > 20_000_000) { setFile(null); setReadError(`${f.name} is larger than 20 MB. Split it into shorter date ranges.`); return }
    try {
      setFile({ name: f.name, text: await f.text() })
      setTimeout(() => heading.current?.focus(), 0)
    } catch { setFile(null); setReadError(`${f.name} could not be read. Choose it again.`) }
  }
  const template = () => {
    const url = URL.createObjectURL(new Blob([templateCsv(org, isoDay(today() - 1))], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'stackyard-usage-template.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const generate = () => {
    update((s) => ({ ...s, usage: sampleUsage(s.org, today() - 1), usageSource: 'sample' }), 'Sample usage generated.')
    go('#/')
  }
  const importRows = (rows: UsageRow[]) => {
    const merge = mode === 'add' && usageSource === 'import'
    const key = (r: UsageRow) => `${r.personId}|${r.toolId}|${r.day}`
    const fresh = new Set(rows.map(key))
    update((s) => ({ ...s, usage: merge ? [...s.usage.filter((r) => !fresh.has(key(r))), ...rows] : rows, usageSource: 'import' }), `${count(rows.length, 'row')} imported.`)
    setFile(null)
    go('#/')
  }
  const addPeople = (names: string[]) => update((s) => ({ ...s, org: { ...s.org, people: [...s.org.people, ...names.map((name) => ({ id: uid(), name, teamId: null }))] } }), `${count(names.length, 'person', 'people')} added to your org.`)

  const badLines = result ? new Set(result.errors.map((e) => e.line)).size : 0
  const canImport = !!result && result.rows.some((r) => r.minutes > 0) && !(result.usesSessions && !perSession)
  return (
    <>
      <PageHead title="Usage data">Stackyard does not track anyone's computer. It only knows what you import here, or sample numbers it makes up.</PageHead>

      <Section title="What you have now">
        {usageSource === 'none' || !analysis ? <p className="muted">No usage data yet.</p> : <>
          <dl className="pairs">
            <div><dt>Source</dt><dd>{usageSource === 'sample' ? <><span className="tag">Sample</span> Generated, not measured</> : 'Imported from CSV'}</dd></div>
            <div><dt>Period</dt><dd>{longDate(analysis.firstDay)} to {longDate(analysis.lastDay)}</dd></div>
            <div><dt>Rows</dt><dd>{usage.length.toLocaleString('en-US')}</dd></div>
            <div><dt>Covers</dt><dd>{count(new Set(usage.map((r) => r.personId)).size, 'person', 'people')} and {count(new Set(usage.map((r) => r.toolId)).size, 'tool')}</dd></div>
          </dl>
          <button className="btn" onClick={() => setConfirming('clear')}>Clear usage data</button>
        </>}
      </Section>

      <Section title="Import a CSV" note="One line for each person, tool and day. Dates look like 2026-12-01. Use minutes, or sessions if that is all you have.">
        <div className="row">
          <input ref={picker} id="csv" hidden type="file" accept=".csv,text/csv,.txt" onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} />
          <button className="btn primary" onClick={() => picker.current?.click()}>Choose a CSV file</button>
          <button className="btn" onClick={template}>Download template</button>
        </div>
        {readError && <p className="error" role="alert"><ErrorIcon />{readError}</p>}
        {file && result && (
          <div className="import" ref={heading} tabIndex={-1} role="region" aria-label={`Check of ${file.name}`}>
            <h3>{file.name}</h3>
            {result.fatal ? <p className="error" role="alert"><ErrorIcon />{result.fatal}</p> : <>
              <p role="status">{result.errors.length === 0 ? `All ${count(result.dataLines, 'row')} are valid.` : `${(result.dataLines - badLines).toLocaleString('en-US')} of ${count(result.dataLines, 'row')} are valid. ${count(badLines, 'line has', 'lines have')} a problem.`}{result.merged > 0 && ` ${count(result.merged, 'repeat')} of the same person, tool and day will be added together.`}</p>
              {(result.usesSlashDates || result.usesSessions || usageSource === 'import') && (
                <div className="filters">
                  {result.usesSlashDates && <Field label="Dates with slashes are">{(a) => <select {...a} value={slashDates} onChange={(e) => setSlashDates(e.target.value as 'mdy')}><option value="mdy">Month first (12/31/2026)</option><option value="dmy">Day first (31/12/2026)</option></select>}</Field>}
                  {result.usesSessions && <Field label="Minutes in one session" error={perSession ? undefined : 'Enter 1 to 480.'}>{(a) => <input {...a} inputMode="numeric" value={session} onChange={(e) => setSession(e.target.value)} />}</Field>}
                  {usageSource === 'import' && <Field label="Usage you already imported">{(a) => <select {...a} value={mode} onChange={(e) => setMode(e.target.value as 'add')}><option value="replace">Replace it</option><option value="add">Keep it and add these rows</option></select>}</Field>}
                </div>
              )}
              {result.errors.length > 0 && <>
                <div className="scroll tall" tabIndex={0} role="group" aria-label="Problems found">
                  <table className="errors">
                    <thead><tr><th scope="col" className="num">Line</th><th scope="col">Column</th><th scope="col">Problem</th></tr></thead>
                    <tbody>{result.errors.slice(0, 200).map((e, i) => <tr key={i}><td className="num">{e.line}</td><td>{e.column}</td><td>{e.message}</td></tr>)}</tbody>
                  </table>
                </div>
                {result.errors.length > 200 && <p className="note">Showing the first 200 of {result.errors.length.toLocaleString('en-US')} problems.</p>}
                {result.unknownPeople.length > 0 && <p className="fix"><span>Not in your org: {list(result.unknownPeople.slice(0, 5))}{result.unknownPeople.length > 5 && ` and ${result.unknownPeople.length - 5} more`}.</span> <button className="btn small" onClick={() => addPeople(result.unknownPeople)}>Add {count(result.unknownPeople.length, 'person', 'people')} to org</button></p>}
                {result.unknownTools.length > 0 && <p className="fix"><span>Not in your tools: {list(result.unknownTools.slice(0, 5))}{result.unknownTools.length > 5 && ` and ${result.unknownTools.length - 5} more`}. Each tool needs seats and a price.</span> <a className="btn small" href="#/setup/tools">Add tools</a></p>}
              </>}
              {usageSource === 'sample' && canImport && <p className="note">Importing removes the sample data.</p>}
              {result.rows.length > 0 && !result.rows.some((r) => r.minutes > 0) && <p className="error"><ErrorIcon />Every valid row has zero usage, so there is nothing to score.</p>}
              <div className="row">
                {canImport && <button className="btn primary" onClick={() => importRows(result.rows)}>{result.errors.length ? `Import ${count(result.dataLines - badLines, 'valid row')}, skip ${badLines}` : `Import ${count(result.dataLines, 'row')}`}</button>}
                <button className="btn" onClick={() => setFile(null)}>Cancel</button>
              </div>
            </>}
          </div>
        )}
        <details className="example"><summary>See an example</summary><pre tabIndex={0}>{templateCsv(org, isoDay(today() - 1)).trim().replace(/\r/g, '')}</pre></details>
      </Section>

      <Section title="Use sample data" note={`Makes up ${SAMPLE_DAYS} days of usage for the people and tools in your org. It is labeled as sample data on every page.`}>
        <button className="btn" onClick={() => (usageSource === 'import' ? setConfirming('sample') : generate())}>{usageSource === 'sample' ? 'Generate again for the current org' : 'Generate sample data'}</button>
      </Section>
      {confirming === 'sample' && <Confirm title="Replace your imported data?" confirm="Replace with sample data" onClose={() => setConfirming(null)} onConfirm={generate}><p>Your imported usage will be replaced by generated numbers.</p></Confirm>}
      {confirming === 'clear' && <Confirm title="Clear usage data?" confirm="Clear usage data" onClose={() => setConfirming(null)} onConfirm={() => update((s) => ({ ...s, usage: [], usageSource: 'none' }), 'Usage data cleared.')}><p>Scores and recommendations stay empty until you add usage again. Your org is not changed.</p></Confirm>}
    </>
  )
}
