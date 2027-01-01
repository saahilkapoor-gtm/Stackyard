import { useEffect } from 'react'
import { Mark } from '../components/Layout'
import { today } from '../lib/dates'
import { go } from '../lib/router'
import { sampleOrg, sampleUsage } from '../lib/sample'
import { emptyState } from '../lib/storage'
import { useStore } from '../lib/store'
import { clearSession } from './Agent'

const PREVIEW: [string, string][] = [
  ['score forgewren', 'How much value you get from one tool, out of 100'],
  ['seats', 'What you pay for that nobody uses'],
  ['recommend', 'What to keep, cut or buy, with the reason'],
]

export function Start() {
  const { update } = useStore()
  useEffect(clearSession, [])
  const load = () => {
    const org = sampleOrg()
    update(() => ({ ...emptyState(), org, isSampleOrg: true, usage: sampleUsage(org, today() - 1), usageSource: 'sample' }), 'Sample org loaded.')
    go('#/')
  }
  return (
    <main className="start">
      <p className="brand"><Mark />Stackyard</p>
      <h1 tabIndex={-1}>Know which AI tools earn their price.</h1>
      <p className="start-lede">See every AI product your startup pays for, who uses it, and a daily score for the value you get. Then buy what is missing without a sales call.</p>
      <div className="row">
        <a className="btn primary large" href="#/setup/company">Set up your org</a>
        <button className="btn large" onClick={load}>Load sample org</button>
      </div>
      <dl className="start-preview">
        {PREVIEW.map(([c, d]) => <div key={c}><dt>{c}</dt><dd>{d}</dd></div>)}
      </dl>
      <p className="note">This is a prototype. It does not track anyone's computer: you import usage or generate sample data. Your data is saved in this browser. If you ask the agent a question, the question, tool names and summary numbers are sent to an AI model. With your own data that stays off until you turn it on. The companies and products in the catalog are made up.</p>
    </main>
  )
}
