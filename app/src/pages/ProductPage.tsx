import { useState } from 'react'
import { Fit } from '../components/Fit'
import { PageHead, Section } from '../components/ui'
import { toggleShortlist } from '../lib/actions'
import type { Product } from '../lib/catalog'
import { count, list, money } from '../lib/format'
import { fitChecks, matchingPeople, toolForProduct } from '../lib/rules'
import { useStore } from '../lib/store'

export function ProductPage({ product: p }: { product: Product }) {
  const { state, analysis, update } = useStore()
  const [seats, setSeats] = useState(() => String(Math.max(p.minSeats, matchingPeople(p, state.org))))
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')
  const n = /^\d+$/.test(seats) ? Number(seats) : 0
  const error = n < p.minSeats ? `Enter ${p.minSeats} or more. That is the minimum.` : n > 9999 ? 'Enter 9,999 or fewer.' : ''
  const unit = billing === 'annual' ? p.annualPrice : p.price
  const listed = state.shortlist.includes(p.id)
  const owned = toolForProduct(p, state.org)
  const checks = fitChecks(p, state, analysis, error ? p.minSeats : n, unit)
  return (
    <>
      <PageHead title={p.name} actions={owned && <a className="btn" href={`#/tool/${encodeURIComponent(owned.id)}`}>See your usage</a>}>{p.tagline}</PageHead>
      <div className="split">
        <aside className="price-box" aria-label="Pricing">
          <h2>Pricing</h2>
          <fieldset className="radios"><legend className="sr">Billing</legend>
            {(['monthly', 'annual'] as const).map((b) => <label key={b}><input type="radio" name="billing" checked={billing === b} onChange={() => setBilling(b)} /><span>{b === 'monthly' ? 'Monthly' : 'Annual'}<small>{money(b === 'monthly' ? p.price : p.annualPrice)} per seat a month</small></span></label>)}
          </fieldset>
          <div className="field">
            <label htmlFor="seats">Seats</label>
            <div className="stepper">
              <button className="btn" aria-label="One seat fewer" disabled={n <= p.minSeats} onClick={() => setSeats(String(n - 1))}>&minus;</button>
              <input id="seats" inputMode="numeric" value={seats} aria-invalid={!!error || undefined} aria-describedby={error ? 'seats-e' : undefined} onChange={(e) => setSeats(e.target.value)} />
              <button className="btn" aria-label="One seat more" onClick={() => setSeats(String(Math.max(n, p.minSeats - 1) + 1))}>+</button>
            </div>
            {error && <p className="error" id="seats-e">{error}</p>}
          </div>
          {!error && <p className="total"><b>{money(n * unit)}</b> a month{billing === 'annual' && <small>{money(n * unit * 12)} billed once a year. Saves {money(n * (p.price - p.annualPrice) * 12)} a year.</small>}</p>}
          {error ? <button className="btn primary" disabled>Request purchase</button> : <a className="btn primary" href={`#/buy/${p.id}/${n}/${billing}`}>Request purchase</a>}
          <button className="btn" aria-pressed={listed} onClick={() => update(toggleShortlist(p.id), listed ? `${p.name} removed from your shortlist.` : `${p.name} added to your shortlist.`)}>{listed ? 'Remove from shortlist' : 'Add to shortlist'}</button>
          <p className="note">Purchases here are simulated. Nothing is sent or charged.</p>
        </aside>
        <div>
          <Section title="Fit for your org" note={`${checks.filter((c) => c.ok).length} of ${count(checks.length, 'check')} passed. Based on your org data, not on reviews.`}><Fit checks={checks} /></Section>
          <Section title="What it does"><ul className="plain">{p.does.map((d) => <li key={d}>{d}</li>)}</ul><p><b>Not a good fit for:</b> {p.notFor.charAt(0).toLowerCase() + p.notFor.slice(1)}</p></Section>
          <Section title="Details">
            <dl className="pairs">
              <div><dt>Category</dt><dd>{p.category}</dd></div>
              <div><dt>Made for</dt><dd>{p.teams.length ? list(p.teams) : 'Everyone'}</dd></div>
              <div><dt>Free trial</dt><dd>{p.trialDays ? `${p.trialDays} days` : 'None'}</dd></div>
              <div><dt>Single sign-on</dt><dd>{p.sso ? 'Included' : 'Not available'}</dd></div>
              <div><dt>Minimum seats</dt><dd>{p.minSeats}</dd></div>
            </dl>
          </Section>
        </div>
      </div>
    </>
  )
}
