import { useRef, useState, type FormEvent } from 'react'
import { ErrorIcon, Field, PageHead, Section } from '../components/ui'
import { CATALOG } from '../lib/catalog'
import { today } from '../lib/dates'
import { count, money, norm, uid } from '../lib/format'
import { go } from '../lib/router'
import { useStore } from '../lib/store'
import { CATEGORIES, FUNCTIONS, type Category, type Org, type Team, type State, type TeamFunction, type Tool } from '../lib/types'

const STEPS = [['company', 'Company'], ['people', 'Teams and people'], ['tools', 'Tools']] as const

const guess = (name: string): TeamFunction => {
  const n = name.toLowerCase()
  const has = (re: RegExp) => re.test(n)
  if (has(/eng|dev|tech|product|data/)) return 'Engineering'
  if (has(/sale|revenue|account/)) return 'Sales'
  if (has(/support|success|service/)) return 'Support'
  if (has(/market|growth|brand|content/)) return 'Marketing'
  if (has(/design|ux|creative/)) return 'Design'
  if (has(/op|financ|people|hr|legal|admin|talent/)) return 'Operations'
  return 'Other'
}

export function Setup({ step }: { step: string }) {
  const { state: { org } } = useStore()
  const at = step === 'people' || step === 'tools' ? step : 'company'
  const done = { company: !!org.name, people: org.people.length > 0, tools: org.tools.length > 0 }
  return (
    <>
      <PageHead title="Org setup">Tell Stackyard who works with you and what you pay for. You can change any of this later.</PageHead>
      <nav className="steps" aria-label="Setup steps">
        {STEPS.map(([id, label], i) => <a key={id} href={`#/setup/${id}`} aria-current={at === id ? 'step' : undefined}><span>{i + 1}</span>{label}<span className="sr">{done[id] ? ' (done)' : ' (not done)'}</span></a>)}
      </nav>
      {at === 'company' && <Company />}
      {at === 'people' && <People />}
      {at === 'tools' && <Tools />}
    </>
  )
}

function Company() {
  const { state: { org }, update } = useStore()
  const [name, setName] = useState(org.name)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  return (
    <form className="form" noValidate onSubmit={(e) => {
      e.preventDefault()
      if (!name.trim()) { setError('Enter your company name.'); input.current?.focus(); return }
      update((s) => ({ ...s, org: { ...s.org, name: name.trim() } }))
      go('#/setup/people')
    }}>
      <Field label="Company name" error={error}>{(a) => <input {...a} ref={input} value={name} maxLength={80} autoComplete="organization" onChange={(e) => { setName(e.target.value); setError('') }} />}</Field>
      <button className="btn primary">Save and continue</button>
    </form>
  )
}

const edit = (fn: (org: Org) => Partial<Org>) => (s: State) => ({ ...s, org: { ...s.org, ...fn(s.org) } })

function People() {
  const { state: { org }, update } = useStore()
  const [team, setTeam] = useState('')
  const [teamError, setTeamError] = useState('')
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [teamId, setTeamId] = useState('')
  const [paste, setPaste] = useState('')
  const [pasteNote, setPasteNote] = useState('')
  const [pasteError, setPasteError] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)
  const teamInput = useRef<HTMLInputElement>(null)

  const addTeam = (e: FormEvent) => {
    e.preventDefault()
    const n = team.trim()
    const error = !n ? 'Enter a team name.' : org.teams.some((t) => norm(t.name) === norm(n)) ? `You already have a team called ${n}.` : ''
    setTeamError(error)
    teamInput.current?.focus()
    if (error) return
    const t: Team = { id: uid(), name: n, fn: guess(n) }
    update(edit((o) => ({ teams: [...o.teams, t] })))
    setTeam('')
    if (!teamId) setTeamId(t.id)
  }
  const addPerson = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    const error = !n ? 'Enter a name.' : org.people.some((p) => norm(p.name) === norm(n)) ? `${n} is already in your org. Names must be different so usage can be matched.` : ''
    setNameError(error)
    nameInput.current?.focus()
    if (error) return
    update(edit((o) => ({ people: [...o.people, { id: uid(), name: n, teamId: teamId || null }] })))
    setName('')
  }
  const addPasted = (e: FormEvent) => {
    e.preventDefault()
    const teams = [...org.teams]
    const people = [...org.people]
    let skipped = 0
    for (const line of paste.split(/\r?\n/)) {
      const [who = '', ...rest] = line.split(/[,\t]/)
      const person = who.trim()
      const group = rest.join(' ').trim()
      if (!person) continue
      if (people.some((p) => norm(p.name) === norm(person))) { skipped++; continue }
      let t = teams.find((x) => norm(x.name) === norm(group))
      if (group && !t) { t = { id: uid(), name: group, fn: guess(group) }; teams.push(t) }
      people.push({ id: uid(), name: person, teamId: t?.id ?? null })
    }
    const added = people.length - org.people.length
    if (added) { update(edit(() => ({ teams, people })), `${count(added, 'person', 'people')} added.`); setPaste('') }
    setPasteError(!added && !skipped ? 'Paste at least one name.' : '')
    setPasteNote(skipped ? `${count(skipped, 'name was', 'names were')} already in your org and skipped.` : '')
  }

  return (
    <>
      <Section title="Teams" note="The type of work decides which catalog products are suggested for a team.">
        <form className="inline-form" onSubmit={addTeam} noValidate>
          <Field label="Team name" error={teamError}>{(a) => <input {...a} ref={teamInput} value={team} maxLength={60} autoComplete="off" onChange={(e) => { setTeam(e.target.value); setTeamError('') }} />}</Field>
          <button className="btn">Add team</button>
        </form>
        {org.teams.length > 0 && (
          <table className="edit-table"><thead><tr><th scope="col">Team</th><th scope="col">Type of work</th><th scope="col" className="num">People</th><th><span className="sr">Remove</span></th></tr></thead><tbody>
            {org.teams.map((t) => <tr key={t.id}><th scope="row">{t.name}</th>
              <td><select aria-label={`Type of work for ${t.name}`} value={t.fn} onChange={(e) => update(edit((o) => ({ teams: o.teams.map((x) => (x.id === t.id ? { ...x, fn: e.target.value as TeamFunction } : x)) })))}>{FUNCTIONS.map((f) => <option key={f}>{f}</option>)}</select></td>
              <td className="num">{org.people.filter((p) => p.teamId === t.id).length}</td>
              <td className="num"><button className="link" aria-label={`Remove team ${t.name}`} onClick={() => { update(edit((o) => ({ teams: o.teams.filter((x) => x.id !== t.id), people: o.people.map((p) => (p.teamId === t.id ? { ...p, teamId: null } : p)) })), `${t.name} removed. Its people are still in your org.`); if (teamId === t.id) setTeamId('') }}>Remove</button></td></tr>)}
          </tbody></table>
        )}
      </Section>
      <Section title="People" note={count(org.people.length, 'person', 'people')}>
        <form className="inline-form" onSubmit={addPerson} noValidate>
          <Field label="Name" error={nameError}>{(a) => <input {...a} ref={nameInput} value={name} maxLength={80} autoComplete="off" onChange={(e) => { setName(e.target.value); setNameError('') }} />}</Field>
          <Field label="Team">{(a) => <select {...a} value={teamId} onChange={(e) => setTeamId(e.target.value)}><option value="">No team</option>{org.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}</Field>
          <button className="btn">Add person</button>
        </form>
        <details className="example"><summary>Paste a list instead</summary>
          <form onSubmit={addPasted}>
            <Field label="One person per line, as name, team" error={pasteError || undefined} hint={pasteNote || 'New teams are created for you.'}>{(a) => <textarea {...a} rows={5} value={paste} placeholder={'Ada Example, Engineering\nBen Example, Sales'} onChange={(e) => { setPaste(e.target.value); setPasteNote(''); setPasteError('') }} />}</Field>
            <button className="btn">Add people</button>
          </form>
        </details>
        {org.people.length > 0 && (
          <div className="scroll tall" tabIndex={0} role="group" aria-label="People in your org">
            <table className="edit-table"><thead><tr><th scope="col">Name</th><th scope="col">Team</th><th><span className="sr">Remove</span></th></tr></thead><tbody>
              {org.people.map((p) => <tr key={p.id}><th scope="row">{p.name}</th>
                <td><select aria-label={`Team for ${p.name}`} value={p.teamId ?? ''} onChange={(e) => update(edit((o) => ({ people: o.people.map((x) => (x.id === p.id ? { ...x, teamId: e.target.value || null } : x)) })))}><option value="">No team</option>{org.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></td>
                <td className="num"><button className="link" aria-label={`Remove ${p.name}`} onClick={() => update((s) => ({ ...s, org: { ...s.org, people: s.org.people.filter((x) => x.id !== p.id) }, usage: s.usage.filter((r) => r.personId !== p.id) }), `${p.name} and their usage removed.`)}>Remove</button></td></tr>)}
            </tbody></table>
          </div>
        )}
      </Section>
      <div className="row next">{org.people.length ? <a className="btn primary" href="#/setup/tools">Continue to tools</a> : <><button className="btn primary" disabled>Continue to tools</button><span className="note">Add at least one person first.</span></>}</div>
    </>
  )
}

const seatsError = (v: string) => (/^\d+$/.test(v.trim()) && +v >= 1 && +v <= 9999 ? '' : 'Enter a whole number from 1 to 9,999.')
const priceError = (v: string) => (/^\d+(\.\d{1,2})?$/.test(v.trim()) && +v <= 9999 ? '' : 'Enter dollars from 0 to 9,999, like 24 or 24.50.')

function Tools() {
  const { state: { org }, update } = useStore()
  const blank = { name: '', category: '' as Category | '', seats: '', price: '' }
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const ref = useRef<HTMLFormElement>(null)
  const set = (part: Partial<typeof blank>) => { setForm({ ...form, ...part }); setErrors({}) }

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = form.name.trim()
    const next: Record<string, string> = {}
    if (!n) next.name = 'Enter a tool name.'
    else if (org.tools.some((t) => norm(t.name) === norm(n))) next.name = `${n} is already listed. Change its seats below.`
    if (!form.category) next.category = 'Choose a category.'
    if (seatsError(form.seats)) next.seats = seatsError(form.seats)
    if (priceError(form.price)) next.price = priceError(form.price)
    setErrors(next)
    if (Object.keys(next).length) { setTimeout(() => ref.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus(), 0); return }
    update((s) => ({ ...s, org: { ...s.org, tools: [...s.org.tools, { id: uid(), name: n, category: form.category as Category, seats: +form.seats, price: +form.price, ...(s.usage.length ? { addedOn: today() } : {}) }] } }))
    setForm(blank)
    ref.current?.querySelector('input')?.focus()
  }
  const change = (id: string, part: Partial<Tool>) => update(edit((o) => ({ tools: o.tools.map((t) => (t.id === id ? { ...t, ...part } : t)) })))
  const total = org.tools.reduce((s, t) => s + t.seats * t.price, 0)
  return (
    <>
      <Section title="Tools you pay for" note="Type any name. If it matches a catalog product, the category and price fill in for you.">
        <form className="inline-form tools" ref={ref} onSubmit={add} noValidate>
          <Field label="Tool name" error={errors.name}>{(a) => <input {...a} list="catalog-names" value={form.name} maxLength={60} autoComplete="off" onChange={(e) => {
            const match = CATALOG.find((p) => norm(p.name) === norm(e.target.value))
            set({ name: e.target.value, ...(match ? { category: match.category, price: form.price || String(match.price) } : {}) })
          }} />}</Field>
          <datalist id="catalog-names">{CATALOG.filter((p) => !org.tools.some((t) => norm(t.name) === norm(p.name))).map((p) => <option key={p.id} value={p.name} />)}</datalist>
          <Field label="Category" error={errors.category}>{(a) => <select {...a} value={form.category} onChange={(e) => set({ category: e.target.value as Category })}><option value="">Choose</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>}</Field>
          <Field label="Seats" error={errors.seats}>{(a) => <input {...a} inputMode="numeric" value={form.seats} onChange={(e) => set({ seats: e.target.value })} />}</Field>
          <Field label="$ per seat a month" error={errors.price}>{(a) => <input {...a} inputMode="decimal" value={form.price} onChange={(e) => set({ price: e.target.value })} />}</Field>
          <button className="btn">Add tool</button>
        </form>
        {org.tools.length > 0 && (
          <table className="edit-table tools-table"><thead><tr><th scope="col">Tool</th><th scope="col">Seats</th><th scope="col">$ per seat</th><th scope="col" className="num">A month</th><th><span className="sr">Remove</span></th></tr></thead><tbody>
            {org.tools.map((t) => <tr key={t.id}><th scope="row">{t.name}<small>{t.category}</small></th>
              <td><Cell key={`s${t.seats}`} label={`Seats for ${t.name}`} value={t.seats} check={seatsError} onSave={(seats) => change(t.id, { seats })} /></td>
              <td><Cell key={`p${t.price}`} label={`Price per seat for ${t.name}`} value={t.price} check={priceError} onSave={(price) => change(t.id, { price })} /></td>
              <td className="num">{money(t.seats * t.price)}</td>
              <td className="num"><button className="link" aria-label={`Remove ${t.name}`} onClick={() => update((s) => ({ ...s, org: { ...s.org, tools: s.org.tools.filter((x) => x.id !== t.id) }, usage: s.usage.filter((r) => r.toolId !== t.id) }), `${t.name} and its usage removed.`)}>Remove</button></td></tr>)}
          </tbody><tfoot><tr><th scope="row">Total</th><td /><td /><td className="num"><b>{money(total)}</b></td><td /></tr></tfoot></table>
        )}
      </Section>
      <div className="row next">{org.tools.length ? <a className="btn primary" href="#/usage">Continue to usage data</a> : <><button className="btn primary" disabled>Continue to usage data</button><span className="note">Add at least one tool first.</span></>}</div>
    </>
  )
}

/** A number you can edit in place. Saves when you leave the box or press Enter, and only if it is valid. */
function Cell({ label, value, check, onSave }: { label: string; value: number; check: (v: string) => string; onSave: (n: number) => void }) {
  const [text, setText] = useState(String(value))
  const [error, setError] = useState('')
  const save = () => {
    const e = check(text)
    setError(e)
    if (!e && +text !== value) onSave(+text)
  }
  return (
    <>
      <input className="cell" aria-label={label} inputMode="decimal" value={text} aria-invalid={!!error || undefined} onChange={(e) => { setText(e.target.value); setError('') }} onBlur={save}
        onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setText(String(value)); setError('') } }} />
      {error && <p className="error" role="alert"><ErrorIcon />{error}</p>}
    </>
  )
}
