import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ErrorIcon, Field, PageHead } from '../components/ui'
import { addToStack } from '../lib/actions'
import type { Product } from '../lib/catalog'
import { isoDay, longDate, parseIso, today } from '../lib/dates'
import { count, money, uid } from '../lib/format'
import { useRoute } from '../lib/router'
import { matchingPeople, toolForProduct } from '../lib/rules'
import { useStore } from '../lib/store'
import type { PurchaseRequest } from '../lib/types'

export function Buy({ product: p }: { product: Product }) {
  const { state, update } = useStore()
  const [, , seatPart, billPart] = useRoute()
  const [seats, setSeats] = useState(() => (/^\d+$/.test(seatPart ?? '') ? seatPart : String(Math.max(p.minSeats, matchingPeople(p, state.org)))))
  const [billing, setBilling] = useState<'monthly' | 'annual'>(billPart === 'annual' ? 'annual' : 'monthly')
  const [start, setStart] = useState(() => isoDay(today()))
  const [approver, setApprover] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [step, setStep] = useState<'form' | 'review' | 'done'>('form')
  const [saved, setSaved] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const unit = billing === 'annual' ? p.annualPrice : p.price
  const n = Number(seats)
  const request = state.requests.find((r) => r.id === saved)

  useEffect(() => { if (step !== 'form') { document.querySelector<HTMLElement>('main h1')?.focus(); scrollTo(0, 0) } }, [step])
  useEffect(() => { if (Object.keys(errors).length) form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus() }, [errors])

  const review = (e: FormEvent) => {
    e.preventDefault()
    const day = parseIso(start)
    const next: Record<string, string> = {}
    if (!/^\d+$/.test(seats) || n < p.minSeats) next.seats = `Enter a whole number, ${p.minSeats} or more.`
    else if (n > 9999) next.seats = 'Enter 9,999 or fewer.'
    if (day === null) next.start = 'Enter a start date.'
    else if (day < today()) next.start = 'Choose today or a later date.'
    if (!approver.trim()) next.approver = 'Enter who approves this spend.'
    setErrors(next)
    if (!Object.keys(next).length) setStep('review')
  }
  const submit = () => {
    const r: PurchaseRequest = { id: uid(), productId: p.id, seats: n, billing, startDay: parseIso(start)!, approver: approver.trim(), note: note.trim(), createdDay: today(), unitPrice: unit, addedToStack: false }
    update((s) => ({ ...s, requests: [r, ...s.requests], shortlist: s.shortlist.filter((x) => x !== p.id) }))
    setSaved(r.id)
    setStep('done')
  }

  const summary = (
    <dl className="pairs">
      <div><dt>Product</dt><dd>{p.name}</dd></div>
      <div><dt>Seats</dt><dd>{seats}</dd></div>
      <div><dt>Billing</dt><dd>{billing === 'annual' ? 'Annual' : 'Monthly'}, {money(unit)} per seat a month</dd></div>
      <div><dt>First payment</dt><dd><b>{money(n * unit * (billing === 'annual' ? 12 : 1))}</b></dd></div>
      <div><dt>Start date</dt><dd>{parseIso(start) !== null && longDate(parseIso(start)!)}</dd></div>
      <div><dt>Approver</dt><dd>{approver}</dd></div>
      {note.trim() && <div><dt>Note</dt><dd>{note}</dd></div>}
    </dl>
  )

  if (step === 'done') {
    return (
      <div className="narrow">
        <PageHead title="Simulated request saved">Nothing was sent to a vendor and nobody was charged. The request is saved in this browser.</PageHead>
        {summary}
        <div className="row">
          {request && !request.addedToStack && <button className="btn primary" onClick={() => update(addToStack(request), `${p.name} added to your stack.`)}>Add to my stack</button>}
          {request?.addedToStack && <a className="btn primary" href="#/setup/tools">See your tools</a>}
          <a className="btn" href="#/shortlist">See requests</a>
        </div>
        {request && !request.addedToStack && <p className="note">Adding it to your stack lets Stackyard score it once you import usage.</p>}
      </div>
    )
  }
  if (step === 'review') {
    return (
      <div className="narrow">
        <PageHead title="Review your request">This is a simulation. Submitting saves it in this browser only.</PageHead>
        {summary}
        <div className="row"><button className="btn primary" onClick={submit}>Submit simulated request</button><button className="btn" onClick={() => setStep('form')}>Edit</button></div>
      </div>
    )
  }
  return (
    <div className="narrow">
      <PageHead title={`Request ${p.name}`}>This is a simulation of buying without a sales call. Nothing is sent or charged, and no payment details are needed.</PageHead>
      {toolForProduct(p, state.org) && <p className="callout">You already pay for {count(toolForProduct(p, state.org)!.seats, 'seat')} of {p.name}. This request would add more.</p>}
      <form ref={form} className="form" onSubmit={review} noValidate>
        {Object.keys(errors).length > 0 && <p className="error" role="alert"><ErrorIcon />Fix {count(Object.keys(errors).length, 'field')} to continue.</p>}
        <Field label="Seats" error={errors.seats} hint={`Minimum ${p.minSeats}`}>{(a) => <input {...a} inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} />}</Field>
        <Field label="Billing">{(a) => <select {...a} value={billing} onChange={(e) => setBilling(e.target.value as typeof billing)}><option value="monthly">Monthly, {money(p.price)} per seat</option><option value="annual">Annual, {money(p.annualPrice)} per seat a month</option></select>}</Field>
        <Field label="Start date" error={errors.start}>{(a) => <input {...a} type="date" value={start} min={isoDay(today())} onChange={(e) => setStart(e.target.value)} />}</Field>
        <Field label="Approver" error={errors.approver} hint="The person who signs off on this spend">{(a) => <input {...a} value={approver} maxLength={80} autoComplete="off" onChange={(e) => setApprover(e.target.value)} />}</Field>
        <Field label="Note (optional)">{(a) => <textarea {...a} rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
        <div className="row"><button className="btn primary">Review request</button><a className="btn" href={`#/product/${p.id}`}>Cancel</a></div>
      </form>
    </div>
  )
}
