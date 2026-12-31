// src/lib/plan.ts
import { money } from './format'
import type { Recommendation } from './rules'
import type { Org } from './types'

export type PlanVerdict = 'Cut' | 'Trim' | 'Buy'
export interface PlanItem {
  id: string
  verdict: PlanVerdict
  name: string
  reason: string
  /** Change in monthly spend. Negative saves money. */
  monthly: number
}
export interface PlanTotals {
  now: number
  after: number
  /** Negative when the plan costs more than today. */
  yearlySavings: number
}
/** Only the boxes someone has touched. Everything else follows the default. */
export type Choices = Readonly<Record<string, boolean>>

export const LEFT_OUT_CUT =
  'A cut is left out, so treat these totals as an estimate. Trim figures assume every cut happens, and each cut already counts extra seats on the tool people move to.'

const inPlan = (v: Recommendation['verdict']): v is PlanVerdict => v === 'Cut' || v === 'Trim' || v === 'Buy'

export function planItems(recs: Recommendation[]): PlanItem[] {
  return recs.flatMap(({ verdict, name, reason, monthly, toolId, productId }) =>
    inPlan(verdict) ? [{ id: `${verdict}:${toolId ?? productId ?? name}`, verdict, name, reason, monthly }] : [])
}

/** Cuts and trims start checked. Buys do not. */
export const isChosen = (item: PlanItem, choices: Choices = {}) => choices[item.id] ?? item.verdict !== 'Buy'

export const monthlySpend = (org: Org) => org.tools.reduce((sum, t) => sum + t.seats * t.price, 0)

export function planTotals(now: number, chosen: PlanItem[]): PlanTotals {
  const change = chosen.reduce((sum, i) => sum + i.monthly, 0)
  // "|| 0" turns -0 into 0.
  return { now, after: now + change, yearlySavings: -change * 12 || 0 }
}

/** True when a cut is left out while other cuts or trims, whose figures may depend on it, stay in. */
export function dependsOnLeftOutCut(items: PlanItem[], chosen: PlanItem[]): boolean {
  const ids = new Set(chosen.map((i) => i.id))
  return items.some((i) => i.verdict === 'Cut' && !ids.has(i.id)) && chosen.some((i) => i.verdict !== 'Buy')
}

/** "-$120", "+$45" or "$0". */
export function signedMoney(n: number): string {
  if (n === 0) return money(0)
  return `${n < 0 ? '-' : '+'}${money(Math.abs(n))}`
}

export const yearlyLabel = (t: PlanTotals) => (t.yearlySavings < 0 ? 'Extra cost per year' : 'Yearly savings')

export function planText(items: PlanItem[], chosen: PlanItem[], totals: PlanTotals, sampleUsage: boolean): string {
  return [
    'AI tool savings plan',
    '',
    ...chosen.map((i) => `- ${i.verdict} ${i.name}: ${signedMoney(i.monthly)} a month. ${i.reason}`),
    '',
    `Monthly spend now: ${money(totals.now)}`,
    `Monthly spend after this plan: ${money(totals.after)}`,
    `${yearlyLabel(totals)}: ${money(Math.abs(totals.yearlySavings))}`,
    '',
    ...(dependsOnLeftOutCut(items, chosen) ? [LEFT_OUT_CUT] : []),
    "Source: Stackyard's fixed rules.",
    ...(sampleUsage ? ['The usage behind this plan is sample data, not real usage.'] : []),
  ].join('\n')
}
