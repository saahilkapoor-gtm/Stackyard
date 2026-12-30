import { CATALOG, type Product } from './catalog'
import { count, list, money, norm } from './format'
import type { Analysis } from './score'
import type { Org, State } from './types'

/** Thresholds used by the recommendation rules. The rules shown in the app are written from these values. */
export const RULES = { cutBelow: 40, overlapGap: 15, overlapBelow: 60, trimSeats: 2, trimShare: 0.15, buyPeople: 2, buyMax: 3 } as const

export type Verdict = 'Keep' | 'Trim' | 'Cut' | 'Buy' | 'Wait'
export interface Recommendation {
  verdict: Verdict
  name: string
  toolId?: string
  productId?: string
  reason: string
  rule: string
  /** Change in monthly spend. Negative saves money. */
  monthly: number
}

export const RULE_TEXT: { verdict: Verdict; text: string }[] = [
  { verdict: 'Cut', text: `The score is below ${RULES.cutBelow}. Or two tools share a category, and this one scores under ${RULES.overlapBelow} and at least ${RULES.overlapGap} points below the other.` },
  { verdict: 'Trim', text: `The tool stays, but at least ${RULES.trimSeats} seats and ${RULES.trimShare * 100}% of all its seats had no usage.` },
  { verdict: 'Keep', text: 'Neither of the rules above applies.' },
  { verdict: 'Buy', text: `You have no tool in a category, and at least ${RULES.buyPeople} people work in teams it is made for. Stackyard picks the catalog product that costs least for that group, and shows at most ${RULES.buyMax}.` },
  { verdict: 'Wait', text: 'The tool was added after your usage data ends, so there is nothing to judge yet.' },
]

export const matchingPeople = (product: Product, org: Org) =>
  !product.teams.length
    ? org.people.length
    : org.people.filter((p) => product.teams.includes(org.teams.find((t) => t.id === p.teamId)?.fn ?? 'Other')).length

export const toolForProduct = (product: Product, org: Org) => org.tools.find((t) => norm(t.name) === norm(product.name))

export function recommend(org: Org, a: Analysis | null): Recommendation[] {
  if (!a) return []
  const cuts = new Map<string, string | null>() // toolId -> toolId people move to
  for (const t of a.tools) {
    if (t.score === null) continue
    const better = a.tools
      .filter((o) => o !== t && o.score !== null && t.tool.category !== 'Other' && o.tool.category === t.tool.category && o.score - t.score! >= RULES.overlapGap && o.score >= RULES.cutBelow)
      .sort((x, y) => y.score! - x.score!)[0]
    if (better && t.score < RULES.overlapBelow) cuts.set(t.tool.id, better.tool.id)
    else if (t.score < RULES.cutBelow) cuts.set(t.tool.id, null)
  }

  // People who would move onto a tool that stays, so trimmed seats leave room for them.
  const needs = new Map<string, Set<string>>()
  for (const t of a.tools) if (!cuts.has(t.tool.id)) needs.set(t.tool.id, new Set(t.activeIds))
  for (const [from, to] of cuts) if (to) for (const id of a.byTool.get(from)!.activeIds) needs.get(to)?.add(id)

  const out: Recommendation[] = []
  for (const t of a.tools) {
    const base = { name: t.tool.name, toolId: t.tool.id }
    if (t.score === null) {
      out.push({ ...base, verdict: 'Wait', rule: 'Too new to score', monthly: 0, reason: 'Added after your usage data ends. Import newer usage to score it.' })
      continue
    }
    if (cuts.has(t.tool.id)) {
      const to = cuts.get(t.tool.id)
      const other = to ? a.byTool.get(to)! : null
      const active = t.activeIds.length
      if (other) {
        const extra = Math.max(0, needs.get(other.tool.id)!.size - Math.max(other.tool.seats, other.activeIds.length))
        out.push({
          ...base, verdict: 'Cut', rule: 'Overlap', monthly: extra * other.tool.price - t.monthly,
          reason: `Scores ${t.score}. ${other.tool.name} covers the same category and scores ${other.score}. ${active ? `Move ${count(active, 'active person', 'active people')} there.` : 'Nobody would need to move.'}${extra ? ` This needs ${count(extra, 'more seat')} on ${other.tool.name}, already counted here.` : ''}`,
        })
      } else {
        out.push({
          ...base, verdict: 'Cut', rule: 'Low score', monthly: -t.monthly,
          reason: active
            ? `Scores ${t.score}. ${active} of ${count(t.tool.seats, 'seat')} used in the last ${a.windowDays} days.`
            : `Scores ${t.score}. No usage recorded in the last ${a.windowDays} days. If people do use it, check that your import includes it.`,
        })
      }
      continue
    }
    const need = Math.max(1, needs.get(t.tool.id)!.size)
    const spare = t.tool.seats - need
    if (spare >= RULES.trimSeats && spare / t.tool.seats >= RULES.trimShare) {
      const moved = need - t.activeIds.length
      out.push({ ...base, verdict: 'Trim', rule: 'Unused seats', monthly: -spare * t.tool.price, reason: `Scores ${t.score}. Go from ${t.tool.seats} to ${count(need, 'seat')}. ${t.activeIds.length} in use${moved > 0 ? `, plus ${moved} for people moving over` : ''}.` })
    } else {
      const over = t.activeIds.length - t.tool.seats
      out.push({ ...base, verdict: 'Keep', rule: 'No rule against it', monthly: 0, reason: `Scores ${t.score}. ${over > 0 ? `${count(over, 'more person', 'more people')} used it than you have seats for. Check whether logins are shared.` : `${t.activeIds.length} of ${count(t.tool.seats, 'seat')} in use.`}` })
    }
  }

  const covered = new Set(org.tools.map((t) => t.category))
  const gaps = new Map<string, { product: Product; people: number; cost: number }>()
  for (const product of CATALOG) {
    if (covered.has(product.category)) continue
    const people = matchingPeople(product, org)
    if (people < RULES.buyPeople) continue
    const cost = Math.max(people, product.minSeats) * product.price
    const best = gaps.get(product.category)
    if (!best || cost < best.cost) gaps.set(product.category, { product, people, cost })
  }
  const buys = [...gaps.values()].sort((x, y) => y.people - x.people || x.cost - y.cost).slice(0, RULES.buyMax)
  for (const { product, people, cost } of buys) {
    const seats = Math.max(people, product.minSeats)
    out.push({
      verdict: 'Buy', name: product.name, productId: product.id, rule: 'Category gap', monthly: cost,
      reason: `You have no ${product.category.toLowerCase()} tool. ${product.teams.length ? `${people} people work in ${list(product.teams).toLowerCase()}` : `All ${people} people could use it`}. ${count(seats, 'seat')} at ${money(product.price)} each.`,
    })
  }
  const order: Verdict[] = ['Cut', 'Trim', 'Buy', 'Keep', 'Wait']
  return out.sort((x, y) => order.indexOf(x.verdict) - order.indexOf(y.verdict) || x.monthly - y.monthly)
}

export interface FitCheck { ok: boolean; label: string; detail: string }

export function fitChecks(product: Product, state: State, a: Analysis | null, seats: number, unitPrice: number): FitCheck[] {
  const { org } = state
  const people = matchingPeople(product, org)
  const owned = toolForProduct(product, org)
  const same = org.tools.filter((t) => t.category === product.category && t !== owned)
  const cost = seats * unitPrice
  const checks: FitCheck[] = [
    owned
      ? { ok: false, label: 'You already pay for this', detail: `${count(owned.seats, 'seat')} in your stack. Check those are used before adding more.` }
      : same.length
        ? { ok: false, label: `You already have a ${product.category.toLowerCase()} tool`, detail: `${list(same.map((t) => { const s = a?.byTool.get(t.id)?.score; return s == null ? t.name : `${t.name} (score ${s})` }))}.` }
        : { ok: true, label: `Fills a gap in ${product.category.toLowerCase()}`, detail: 'Nothing in your stack covers this category.' },
    people >= RULES.buyPeople
      ? { ok: true, label: 'Made for people you have', detail: product.teams.length ? `${people} of ${count(org.people.length, 'person', 'people')} work in ${list(product.teams).toLowerCase()}.` : `Made for everyone. You have ${count(org.people.length, 'person', 'people')}.` }
      : { ok: false, label: 'Few people it is made for', detail: product.teams.length ? `It is made for ${list(product.teams).toLowerCase()}. You have ${count(people, 'person', 'people')} there.` : `You have ${count(people, 'person', 'people')} in your org.` },
    people >= product.minSeats
      ? { ok: true, label: 'Your team meets the minimum', detail: product.minSeats === 1 ? 'You can start with one seat.' : `The minimum is ${product.minSeats} seats.` }
      : { ok: false, label: 'You would pay for spare seats', detail: `The minimum is ${count(product.minSeats, 'seat')} and ${count(people, 'person fits', 'people fit')}.` },
  ]
  if (a) {
    const freed = recommend(org, a).reduce((s, r) => s + (r.verdict === 'Cut' || r.verdict === 'Trim' ? -r.monthly : 0), 0)
    checks.push(freed >= cost
      ? { ok: true, label: 'Covered by savings', detail: `Cuts and trims would free ${money(freed)} a month. This costs ${money(cost)}.` }
      : { ok: false, label: 'Adds to your spend', detail: `This costs ${money(cost)} a month. Cuts and trims would free ${money(Math.max(0, freed))}.` })
  }
  return checks
}
