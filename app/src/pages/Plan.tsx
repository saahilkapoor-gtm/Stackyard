// src/pages/Plan.tsx
import { useState } from 'react'
import { Empty, PageHead, Section, VerdictTag } from '../components/ui'
import { money } from '../lib/format'
import { dependsOnLeftOutCut, isChosen, LEFT_OUT_CUT, monthlySpend, planItems, planText, planTotals, signedMoney, yearlyLabel, type Choices } from '../lib/plan'
import { useStore } from '../lib/store'

export function Plan() {
  const { state, analysis, recs } = useStore()
  const [choices, setChoices] = useState<Choices>({})
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')

  const head = <PageHead title="Savings plan">Choose which changes to make and see what they do to your spend. Every line comes from fixed rules, not an AI model.</PageHead>
  if (!analysis) {
    return <>{head}<Empty title="No usage data yet" action={<a className="btn primary" href="#/usage">Add usage data</a>}>Stackyard needs usage to tell which tools to cut or trim.</Empty></>
  }
  const items = planItems(recs)
  if (!items.length) {
    return <>{head}<Empty title="Nothing to change" action={<a className="btn" href="#/agent/rules">See the rules</a>}>No tool meets the rules for a cut or a trim, and there is nothing to buy.</Empty></>
  }

  const chosen = items.filter((i) => isChosen(i, choices))
  const totals = planTotals(monthlySpend(state.org), chosen)
  const sample = state.usageSource === 'sample'
  const text = planText(items, chosen, totals, sample)

  const toggle = (id: string, on: boolean) => {
    setChoices((c) => ({ ...c, [id]: on }))
    setCopy('idle')
  }
  const copyPlan = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopy('copied')
    } catch {
      setCopy('failed')
    }
  }

  return (
    <>
      {head}
      <div aria-live="polite">
        <dl className="facts">
          <div><dt>Monthly spend now</dt><dd>{money(totals.now)}</dd></div>
          <div><dt>Monthly spend after this plan</dt><dd>{money(totals.after)}</dd></div>
          <div><dt>{yearlyLabel(totals)}</dt><dd>{money(Math.abs(totals.yearlySavings))}</dd></div>
        </dl>
        {dependsOnLeftOutCut(items, chosen) && <p className="plan-warning">{LEFT_OUT_CUT}</p>}
      </div>

      <Section title="Changes" note="A cut already counts any extra seats needed on the tool people move to. Trim figures assume the cuts happen. Buys start unchecked because they add cost.">
        <ul className="plan-list">
          {items.map((i) => (
            <li key={i.id}>
              <label>
                <input type="checkbox" checked={isChosen(i, choices)} onChange={(e) => toggle(i.id, e.target.checked)} />
                <span className="plan-name"><VerdictTag verdict={i.verdict} /> <b>{i.name}</b></span>
                <span className="num">{signedMoney(i.monthly)} <small>a month</small></span>
                <span className="plan-reason">{i.reason}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="row plan-copy">
          <button className="btn primary" disabled={!chosen.length} onClick={copyPlan}>Copy plan</button>
          <span className="note" role="status">
            {copy === 'copied' && 'Copied. Paste it into Slack or an email.'}
            {copy === 'failed' && 'Your browser blocked copying. Select the text below instead.'}
            {copy === 'idle' && (chosen.length ? sample && 'The copied plan says the usage is sample data.' : 'Check at least one change to copy a plan.')}
          </span>
        </div>
        {copy === 'failed' && <textarea className="plan-text" aria-label="Plan text" readOnly rows={12} value={text} onFocus={(e) => e.target.select()} />}
      </Section>
    </>
  )
}
