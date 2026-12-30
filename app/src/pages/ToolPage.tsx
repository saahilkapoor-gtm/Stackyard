import { Formula } from '../components/Formula'
import { TrendChart } from '../components/TrendChart'
import { Change, Empty, PageHead, Section, VerdictTag } from '../components/ui'
import { CATALOG } from '../lib/catalog'
import { shortDate } from '../lib/dates'
import { count, hours, money, norm } from '../lib/format'
import { useStore } from '../lib/store'

export function ToolPage({ id }: { id: string }) {
  const { state: { org }, analysis: a, recs } = useStore()
  const tool = org.tools.find((t) => t.id === id)!
  const s = a?.byTool.get(id)
  const rec = recs.find((r) => r.toolId === id)
  const product = CATALOG.find((p) => norm(p.name) === norm(tool.name))
  const people = org.people.map((p) => ({ p, m: a?.matrix.get(p.id)?.get(id) ?? 0 })).filter((x) => x.m > 0).sort((x, y) => y.m - x.m)
  const max = people[0]?.m ?? 1
  const head = <PageHead title={tool.name} actions={product && <a className="btn" href={`#/product/${product.id}`}>View in catalog</a>}>{tool.category}. {count(tool.seats, 'seat')} at {money(tool.price)}, {money(tool.seats * tool.price)} a month.</PageHead>
  if (!a || !s?.now) {
    return <>{head}<Empty title="No score yet" action={<a className="btn primary" href="#/usage">Add usage data</a>}>{a ? `This tool was added after your usage data ends on ${shortDate(a.lastDay)}. Import newer usage to score it.` : 'Import a CSV or generate sample data to score this tool.'}</Empty></>
  }
  return (
    <>
      {head}
      <div className="hero">
        <div className="hero-score">
          <h2>Score</h2>
          <p className="big"><span>{s.score}</span> <small>out of 100</small></p>
          <p><Change value={s.change} /></p>
        </div>
        <div className="hero-chart"><TrendChart days={a.days} main={{ name: tool.name, values: s.series }} reference={{ name: 'Overall', values: a.overallSeries }} /></div>
      </div>
      <dl className="facts">
        <div><dt>Active people</dt><dd>{s.activeIds.length} <small>of {count(tool.seats, 'seat')}</small></dd></div>
        <div><dt>Unused seats</dt><dd>{s.unusedSeats}</dd></div>
        <div><dt>Money at stake</dt><dd>{money(s.atStake)} <small>a month</small></dd></div>
      </dl>
      {rec && (
        <Section title="Recommendation" note={`Rule: ${rec.rule.toLowerCase()}`} actions={<a className="btn" href="#/agent/rules">Read the rules</a>}>
          <p className="rec-line"><VerdictTag verdict={rec.verdict} /> <span>{rec.reason}{rec.monthly < 0 && ` Saves ${money(-rec.monthly)} a month.`}</span></p>
        </Section>
      )}
      <Section title="How this score was worked out" note={`From the ${count(s.now.windowDays, 'day')} ending ${shortDate(a.lastDay)}.`}><Formula now={s.now} seats={tool.seats} /></Section>
      <Section title="Who uses it" note={`Hours in the last ${count(a.windowDays, 'day')}.`}>
        {people.length ? (
          <table className="bars"><thead className="sr"><tr><th scope="col">Person</th><th scope="col">Hours</th></tr></thead><tbody>
            {people.map(({ p, m }) => <tr key={p.id}><th scope="row">{p.name}<small>{org.teams.find((t) => t.id === p.teamId)?.name ?? 'No team'}</small></th><td><span className="bar" style={{ width: `${(m / max) * 72}%` }} aria-hidden="true" /><span>{hours(m)}</span></td></tr>)}
          </tbody></table>
        ) : <p className="muted">Nobody used it in this window.</p>}
      </Section>
    </>
  )
}
