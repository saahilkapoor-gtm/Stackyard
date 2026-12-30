import { useState } from 'react'
import { PageHead } from '../components/ui'
import { toggleShortlist } from '../lib/actions'
import { CATALOG } from '../lib/catalog'
import { count, money, norm } from '../lib/format'
import { matchingPeople, toolForProduct } from '../lib/rules'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../lib/types'

export function Catalog() {
  const { state, update } = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [gaps, setGaps] = useState(false)
  const owned = new Set(state.org.tools.map((t) => t.category))
  const shown = CATALOG.filter((p) =>
    (!category || p.category === category) && (!gaps || !owned.has(p.category)) &&
    norm(`${p.name} ${p.category} ${p.tagline} ${p.does.join(' ')}`).includes(norm(query)))
  return (
    <>
      <PageHead title="Catalog">Prices are listed and nobody will call you. These companies and products are made up.</PageHead>
      <div className="filters">
        <div className="field grow"><label htmlFor="q">Search</label><input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="field"><label htmlFor="cat">Category</label><select id="cat" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All</option>{CATEGORIES.filter((c) => CATALOG.some((p) => p.category === c)).map((c) => <option key={c}>{c}</option>)}</select></div>
        <label className="check"><input type="checkbox" checked={gaps} onChange={(e) => setGaps(e.target.checked)} />Only categories you lack</label>
      </div>
      <p className="note" role="status">{count(shown.length, 'product')}</p>
      {shown.length === 0 && <div className="empty"><p>No products match. </p><button className="btn" onClick={() => { setQuery(''); setCategory(''); setGaps(false) }}>Clear filters</button></div>}
      <ul className="products">
        {shown.map((p) => {
          const people = matchingPeople(p, state.org)
          const listed = state.shortlist.includes(p.id)
          return (
            <li key={p.id}>
              <div><h2><a href={`#/product/${p.id}`}>{p.name}</a></h2><p className="note">{p.category}</p></div>
              <p>{p.tagline}<small>{toolForProduct(p, state.org) ? 'You pay for this already.' : `Made for ${p.teams.length ? count(people, 'person', 'people') : 'everyone'} in your org.`}</small></p>
              <p className="price"><b>{money(p.price)}</b> <small>per seat a month</small></p>
              <button className="btn" aria-pressed={listed} aria-label={`${listed ? 'Remove' : 'Add'} ${p.name} ${listed ? 'from' : 'to'} shortlist`} onClick={() => update(toggleShortlist(p.id), listed ? `${p.name} removed from your shortlist.` : `${p.name} added to your shortlist.`)}>{listed ? 'On shortlist' : 'Add to shortlist'}</button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
