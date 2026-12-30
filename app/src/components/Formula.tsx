import { FORMULA as F, type Breakdown } from '../lib/score'
import { money } from '../lib/format'

/** The formula in words, with one tool's real numbers beside it when given. */
export function Formula({ now, seats }: { now?: Breakdown | null; seats?: number }) {
  const w = F.weights
  const rows = [
    { name: 'Adoption', max: w.adoption, how: 'Active people divided by paid seats.', got: now && `${now.activePeople} of ${seats}`, pts: now?.adoption },
    { name: 'Habit', max: w.habit, how: `Days a week each active person uses it. Full marks at ${F.habitDaysPerWeek}.`, got: now && `${now.daysPerWeek.toFixed(1)} days`, pts: now?.habit },
    { name: 'Depth', max: w.depth, how: `Minutes per person on a day it is used. Full marks at ${F.depthMinutes}.`, got: now && `${Math.round(now.minutesPerDay)} min`, pts: now?.depth },
    { name: 'Cost', max: w.cost, how: `Spend per hour of use. Full marks at ${money(F.costFull)} or less, none at ${money(F.costZero)} or more.`, got: now && (now.costPerHour === null ? 'No use' : money(Math.round(now.costPerHour * 100) / 100)), pts: now?.cost },
  ]
  return (
    <table className="stack-table formula">
      <thead><tr><th scope="col">Part</th><th scope="col">How it is worked out</th>{now && <th scope="col" className="num">Your data</th>}<th scope="col" className="num">{now ? 'Points' : 'Worth'}</th></tr></thead>
      <tbody>
        {rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td data-label="How">{r.how}</td>{now && <td className="num" data-label="Your data">{r.got}</td>}<td className="num" data-label={now ? 'Points' : 'Worth'}><span>{now ? <>{r.pts!.toFixed(1)} <span className="muted">of {r.max}</span></> : r.max}</span></td></tr>)}
      </tbody>
      <tfoot><tr><th scope="row">Score</th><td data-label="How">All four added together, then rounded.</td>{now && <td className="empty-cell" />}<td className="num" data-label="Total"><span>{now ? <><b>{now.total.toFixed(1)}</b> <span className="muted">of 100</span></> : 100}</span></td></tr></tfoot>
    </table>
  )
}
