// src/lib/plan.test.ts
import { describe, expect, it } from 'vitest'
import { dependsOnLeftOutCut, isChosen, LEFT_OUT_CUT, planItems, planText, planTotals, signedMoney } from './plan'
import type { Recommendation } from './rules'

const recs: Recommendation[] = [
  { verdict: 'Cut', name: 'Jasper', toolId: 'a', reason: 'The score is 22.', rule: '', monthly: -490 },
  { verdict: 'Trim', name: 'Cursor', toolId: 'b', reason: '4 seats had no usage.', rule: '', monthly: -160 },
  { verdict: 'Buy', name: 'Fathom', productId: 'fathom', reason: 'No meetings tool.', rule: '', monthly: 45 },
  { verdict: 'Keep', name: 'Linear', toolId: 'c', reason: 'No rule applies.', rule: '', monthly: 0 },
  { verdict: 'Wait', name: 'Granola', toolId: 'd', reason: 'Added too recently.', rule: '', monthly: 0 },
]
const items = planItems(recs)
const [cut, trim, buy] = items

describe('plan', () => {
  it('lists cuts, trims and buys, with buys off by default', () => {
    expect(items.map((i) => i.id)).toEqual(['Cut:a', 'Trim:b', 'Buy:fathom'])
    expect(items.map((i) => isChosen(i))).toEqual([true, true, false])
    expect(items.map((i) => isChosen(i, { 'Cut:a': false, 'Buy:fathom': true }))).toEqual([false, true, true])
  })

  it('adds up the chosen changes', () => {
    expect(planTotals(2000, [cut, trim])).toEqual({ now: 2000, after: 1350, yearlySavings: 7800 })
    expect(planTotals(2000, [buy])).toEqual({ now: 2000, after: 2045, yearlySavings: -540 })
    expect(planTotals(2000, [])).toEqual({ now: 2000, after: 2000, yearlySavings: 0 })
  })

  it('warns only when a remaining figure may depend on a left out cut', () => {
    expect(dependsOnLeftOutCut(items, [cut, trim])).toBe(false)
    expect(dependsOnLeftOutCut(items, [cut])).toBe(false)
    expect(dependsOnLeftOutCut(items, [trim])).toBe(true)
    expect(dependsOnLeftOutCut(items, [buy])).toBe(false)
  })

  it('formats signed amounts', () => {
    expect([signedMoney(-1490), signedMoney(45), signedMoney(0)]).toEqual(['-$1,490', '+$45', '$0'])
  })

  it('writes a plan that can be pasted', () => {
    const text = planText(items, [cut, trim], planTotals(2000, [cut, trim]), true)
    expect(text).toContain('- Cut Jasper: -$490 a month. The score is 22.')
    expect(text).toContain('Yearly savings: $7,800')
    expect(text).toContain("Stackyard's fixed rules")
    expect(text).toContain('sample data')
    expect(text).not.toContain('Fathom')
    expect(text).not.toContain(LEFT_OUT_CUT)
  })

  it('carries the caveat, names extra cost, and leaves out the sample line for real usage', () => {
    expect(planText(items, [trim], planTotals(2000, [trim]), false)).toContain(LEFT_OUT_CUT)
    const text = planText(items, [buy], planTotals(2000, [buy]), false)
    expect(text).toContain('Extra cost per year: $540')
    expect(text).not.toContain('sample data')
  })
})
