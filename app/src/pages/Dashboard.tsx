import { useState } from 'react'
import { Formula } from '../components/Formula'
import { Spark, TrendChart } from '../components/TrendChart'
import { Change, Empty, PageHead, ScoreBar, Section, VerdictTag } from '../components/ui'
import { longDate } from '../lib/dates'
import { count, hours, money } from '../lib/format'
import type { Analysis } from '../lib/score'
import { useStore } from '../lib/store'
import type { Org } from '../lib/types'

export function Dashboard() {
  const { state: { org }, analysis: a, recs } = useStore()
  const [pick, setPick] = useState('')

  if (!a) {
    const noTools = !org.tools.length
    return (
      <>
        <PageHead title="Dashboard" />
        <Empty
          title={noTools ? 'Add the tools you pay for' : 'Add usage data to see scores'}
          action={<a className="btn primary" href={noTools ? '#/setup/tools' : '#/usage'}>{noTools ? 'Add tools' : 'Add usage data'}</a>}
        >
          {noTools ? 'Stackyard scores each tool from its seats, its price and how much people use it.' : `You have ${count(org.tools.length, 'tool')} set up. Import a CSV or generate sample data to score them.`}
        </Empty>
      </>
    )
  }

  const chosen = a.byTool.get(pick)
  const verdict = new Map(recs.filter((r) => r.toolId).map((r) => [r.toolId, r.verdict]))
  const saving = recs.filter((r) => r.verdict === 'Cut' || r.verdict === 'Trim').reduce((s, r) => s - r.monthly, 0)
  return (
    <>
      <PageHead title="Dashboard">Usage through {longDate(a.lastDay)}. Scores look at the last {count(a.windowDays, 'day')}.</PageHead>

      <div className="hero">
        <div className="hero-score">
          <h2>Overall score</h2>
          <p className="big"><span>{a.overall ?? 'n/a'}</span> <small>out of 100</small></p>
          <p><Change value={a.overallChange} /></p>
          <a href="#formula" onClick={(e) => { e.preventDefault(); const h = document.getElementById('formula'); h?.scrollIntoView(); h?.focus({ preventScroll: true }) }}>How this is worked out</a>
        </div>
        <div className="hero-chart">
          <label className="inline-label">Daily trend for <select value={chosen ? pick : ''} onChange={(e) => setPick(e.target.value)}>
            <option value="">all tools</option>
            {org.tools.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select></label>
          <TrendChart days={a.days} main={chosen ? { name: chosen.tool.name, values: chosen.series } : { name: 'Overall', values: a.overallSeries }} reference={chosen ? { name: 'Overall', values: a.overallSeries } : undefined} />
        </div>
      </div>

      <dl className="facts">
        <div><dt>Monthly spend</dt><dd>{money(a.monthly)}</dd></div>
        <div><dt>Unused seats</dt><dd>{a.unusedSeats} <small>of {a.tools.reduce((s, t) => s + t.tool.seats, 0)}</small></dd></div>
        <div><dt>Money at stake</dt><dd>{money(a.atStake)} <small>a month</small></dd></div>
        <div><dt>Suggested savings</dt><dd>{money(Math.max(0, saving))} <small>a month</small></dd></div>
      </dl>

      <Section title="Tools" note="Unused seats had no recorded usage in the scoring window. Money at stake is those seats times the price." actions={<a className="btn" href="#/agent/run/recommend">See recommendations</a>}>
        <table className="stack-table">
          <thead><tr><th scope="col">Tool</th><th scope="col">Score</th><th scope="col">Trend</th><th scope="col" className="num">Active / seats</th><th scope="col" className="num">Unused</th><th scope="col" className="num">At stake</th><th scope="col">Verdict</th></tr></thead>
          <tbody>
            {[...a.tools].sort((x, y) => (y.score ?? -1) - (x.score ?? -1)).map((t) => (
              <tr key={t.tool.id}>
                <th scope="row"><a href={`#/tool/${encodeURIComponent(t.tool.id)}`}>{t.tool.name}</a><small>{t.tool.category}, {money(t.monthly)} a month</small></th>
                <td data-label="Score"><ScoreBar score={t.score} /></td>
                <td data-label="Trend" className="hide-small"><Spark values={t.series} /></td>
                <td data-label="Active / seats" className="num">{t.activeIds.length} / {t.tool.seats}</td>
                <td data-label="Unused" className="num">{t.unusedSeats}</td>
                <td data-label="At stake" className="num">{money(t.atStake)}</td>
                <td data-label="Verdict"><VerdictTag verdict={verdict.get(t.tool.id) ?? 'Keep'} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <People org={org} a={a} />

      <Section id="formula" title="How scores are worked out" note={`Each day, a tool is scored on the last ${a.windowDays} days of usage. The overall score is the average of all tools, weighted by what each one costs. Open a tool to see its own numbers.`}>
        <Formula />
      </Section>
    </>
  )
}

const LIMIT = 25

function People({ org, a }: { org: Org; a: Analysis }) {
  const [team, setTeam] = useState('')
  const [all, setAll] = useState(false)
  const total = (id: string) => [...(a.matrix.get(id)?.values() ?? [])].reduce((s, m) => s + m, 0)
  const people = org.people.filter((p) => !team || (p.teamId ?? 'none') === team).map((p) => ({ p, sum: total(p.id) })).sort((x, y) => y.sum - x.sum || x.p.name.localeCompare(y.p.name))
  const shown = all ? people : people.slice(0, LIMIT)
  const step = (m: number) => (m <= 0 ? 0 : m < 60 ? 1 : m < 180 ? 2 : m < 480 ? 3 : 4)
  return (
    <Section
      title="Usage by person" note={`Hours in the last ${count(a.windowDays, 'day')}. Darker means more.`}
      actions={<label className="inline-label">Team <select value={team} onChange={(e) => setTeam(e.target.value)}><option value="">all</option>{org.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}{org.people.some((p) => !p.teamId) && <option value="none">No team</option>}</select></label>}
    >
      {people.length === 0 ? <p className="muted">Nobody is on this team yet.</p> : (
        <div className="scroll" tabIndex={0} role="group" aria-label="Hours by person and tool">
          <table className="matrix">
            <thead><tr><th scope="col">Person</th>{a.tools.map((t) => <th key={t.tool.id} scope="col" className="num">{t.tool.name}</th>)}<th scope="col" className="num">Total</th></tr></thead>
            <tbody>{shown.map(({ p, sum }) => (
              <tr key={p.id}><th scope="row">{p.name}</th>
                {a.tools.map((t) => { const m = a.matrix.get(p.id)?.get(t.tool.id) ?? 0; return <td key={t.tool.id} className={`num heat-${step(m)}`}>{m ? hours(m).replace(' h', '') : <span className="none">0</span>}</td> })}
                <td className="num total">{hours(sum).replace(' h', '')}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {people.length > LIMIT && <button className="btn" onClick={() => setAll(!all)}>{all ? `Show the top ${LIMIT}` : `Show all ${people.length} people`}</button>}
    </Section>
  )
}
