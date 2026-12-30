import { useState } from 'react'
import { Confirm, Empty, PageHead, Section } from '../components/ui'
import { addToStack, toggleShortlist } from '../lib/actions'
import { productById } from '../lib/catalog'
import { longDate } from '../lib/dates'
import { count, list, money } from '../lib/format'
import { fitChecks, matchingPeople } from '../lib/rules'
import { useStore } from '../lib/store'
import type { PurchaseRequest } from '../lib/types'

export function Shortlist() {
  const { state, analysis, update } = useStore()
  const [deleting, setDeleting] = useState<PurchaseRequest | null>(null)
  const items = state.shortlist.map((id) => productById(id)!)
  return (
    <>
      <PageHead title="Shortlist">Compare what you are considering, then request the one you want.</PageHead>
      {items.length === 0 ? (
        <Empty title="Your shortlist is empty" action={<div className="row"><a className="btn primary" href="#/catalog">Browse the catalog</a><a className="btn" href="#/agent/run/recommend">See recommendations</a></div>}>Add products from the catalog or from a recommendation to compare them here.</Empty>
      ) : (
        <div className="scroll" tabIndex={0} role="group" aria-label="Shortlisted products side by side">
          <table className="versus">
            <thead><tr><td />{items.map((p) => <th key={p.id} scope="col"><a href={`#/product/${p.id}`}>{p.name}</a></th>)}</tr></thead>
            <tbody>
              {([
                ['Category', (p) => p.category],
                ['Price per seat', (p) => `${money(p.price)} a month`],
                ['Seats for your org', (p) => Math.max(p.minSeats, matchingPeople(p, state.org))],
                ['Cost for those seats', (p) => `${money(Math.max(p.minSeats, matchingPeople(p, state.org)) * p.price)} a month`],
                ['Fit checks passed', (p) => { const c = fitChecks(p, state, analysis, Math.max(p.minSeats, matchingPeople(p, state.org)), p.price); return `${c.filter((x) => x.ok).length} of ${c.length}` }],
                ['Made for', (p) => (p.teams.length ? list(p.teams) : 'Everyone')],
                ['Free trial', (p) => (p.trialDays ? `${p.trialDays} days` : 'None')],
                ['Single sign-on', (p) => (p.sso ? 'Included' : 'Not available')],
              ] as [string, (p: (typeof items)[number]) => string | number][]).map(([label, get]) => (
                <tr key={label}><th scope="row">{label}</th>{items.map((p) => <td key={p.id}>{get(p)}</td>)}</tr>
              ))}
              <tr><td />{items.map((p) => <td key={p.id}><div className="stack"><a className="btn primary" href={`#/buy/${p.id}`} aria-label={`Request ${p.name}`}>Request</a><button className="btn" aria-label={`Remove ${p.name}`} onClick={() => update(toggleShortlist(p.id), `${p.name} removed from your shortlist.`)}>Remove</button></div></td>)}</tr>
            </tbody>
          </table>
        </div>
      )}

      {state.requests.length > 0 && (
        <Section title="Purchase requests" note="Simulated. None of these were sent or charged.">
          <ul className="requests">
            {state.requests.map((r) => {
              const p = productById(r.productId)!
              return (
                <li key={r.id}>
                  <div><b>{p.name}</b> <span className="tag">Simulated</span>
                    <p>{count(r.seats, 'seat')}, {r.billing}, {money(r.seats * r.unitPrice)} a month. Starts {longDate(r.startDay)}. Approver: {r.approver}.</p>
                    {r.note && <p className="note">{r.note}</p>}</div>
                  <div className="row">
                    {r.addedToStack ? <span className="muted">In your stack</span> : <button className="btn" onClick={() => update(addToStack(r), `${p.name} added to your stack.`)}>Add to my stack</button>}
                    <button className="btn" aria-label={`Delete request for ${p.name}`} onClick={() => setDeleting(r)}>Delete</button>
                  </div>
                </li>
              )
            })}
          </ul>
        </Section>
      )}
      {deleting && <Confirm title="Delete this request?" confirm="Delete" onClose={() => setDeleting(null)} onConfirm={() => update((s) => ({ ...s, requests: s.requests.filter((r) => r.id !== deleting.id) }), 'Request deleted.')}><p>The simulated request for {productById(deleting.productId)!.name} will be removed.{deleting.addedToStack ? ' The tool stays in your stack.' : ''}</p></Confirm>}
    </>
  )
}
