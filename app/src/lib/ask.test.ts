// src/lib/ask.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ASK_TIMEOUT, buildPayload, fallbackCommand, fetchAnswer, toQuestion, ungrounded } from './ask'
import { today } from './dates'
import { recommend, type Recommendation } from './rules'
import { sampleOrg, sampleUsage } from './sample'
import { analyze } from './score'
import type { Org } from './types'

const org: Org = {
  name: 'Acme Robotics',
  teams: [{ id: 't1', name: 'Product', fn: 'Engineering' }],
  people: [
    { id: 'p1', name: 'Priya Shah', teamId: 't1' },
    { id: 'p2', name: 'Will Okafor', teamId: 't1' },
  ],
  tools: [
    { id: 'a', name: 'Jasper', category: 'Writing', seats: 10, price: 49 },
    { id: 'b', name: 'Cursor', category: 'Coding', seats: 30, price: 40 },
  ],
}
const recs: Recommendation[] = [
  { verdict: 'Cut', name: 'Jasper', toolId: 'a', reason: 'Priya Shah is the only user at Acme Robotics.', rule: '', monthly: -490 },
  { verdict: 'Buy', name: 'Fathom', productId: 'fathom', reason: 'No meetings tool.', rule: '', monthly: 45 },
  { verdict: 'Keep', name: 'Cursor', toolId: 'b', reason: 'No rule applies.', rule: '', monthly: 0 },
]
const payload = buildPayload('What should we cut?', org, null, recs)

describe('toQuestion', () => {
  it('leaves commands alone and treats the rest as questions', () => {
    expect(toQuestion('score Cursor')).toBeNull()
    expect(toQuestion('  RECOMMEND ')).toBeNull()
    expect(toQuestion('')).toBeNull()
    expect(toQuestion('What should we cut?')).toBe('What should we cut?')
    expect(toQuestion('ask score of Cursor?')).toBe('score of Cursor?')
    expect(toQuestion('ask')).toBe('')
  })
})

describe('buildPayload', () => {
  it('works out monthly and yearly figures', () => {
    expect(payload.data.totals).toMatchObject({
      spendMonthly: 1690, spendYearly: 20280,
      savingsFromCutsAndTrimsMonthly: 490, savingsFromCutsAndTrimsYearly: 5880,
      spendAfterCutsAndTrimsMonthly: 1200,
    })
    expect(payload.data.tools[0]).toMatchObject({ name: 'Jasper', verdict: 'Cut', costYearly: 5880, verdictChangeYearly: -5880, score: null })
    expect(payload.data.suggestedBuys).toEqual([{ name: 'Fathom', costMonthly: 45, costYearly: 540, reason: 'No meetings tool.' }])
  })

  it('removes names from reasons and typed questions', () => {
    const sent = JSON.stringify(buildPayload('Does priya at acme robotics or Will use Jasper?', org, null, recs))
    expect(sent).not.toMatch(/priya|shah|\bWill\b|okafor|acme/i)
    expect(sent).toContain('Jasper')
  })

  it('keeps an ordinary word that is also a name', () => {
    expect(buildPayload('Will we save money?', org, null, recs).question).toBe('Will we save money?')
  })

  it('stays under 6000 characters and drops the least important tools', () => {
    const tools = Array.from({ length: 300 }, (_, i) => ({ id: `x${i}`, name: `Tool ${i} ${'long name '.repeat(10)}`, category: 'Other' as const, seats: 5, price: 10 + i }))
    const cut: Recommendation = { verdict: 'Cut', name: 'Tool 0', toolId: 'x0', reason: 'Low score. '.repeat(50), rule: '', monthly: -50 }
    const big = buildPayload('"'.repeat(5000), { ...org, tools }, null, [cut])
    expect(JSON.stringify(big).length).toBeLessThan(6000)
    expect(big.data.tools[0].name).toMatch(/^Tool 0 /)
    expect(big.data.tools[1].name).toMatch(/^Tool 299 /)
    expect(big.data.tools.length + big.data.toolsNotListed).toBe(300)
    expect(big.data.totals.toolsPaidFor).toBe(300)
  })

  it('sends no names from the sample company', () => {
    const sample = sampleOrg()
    const analysis = analyze(sample, sampleUsage(sample, today()))
    const sent = JSON.stringify(buildPayload('What should we cut?', sample, analysis, recommend(sample, analysis)))
    expect(sent.length).toBeLessThan(6000)
    for (const name of [sample.name, ...sample.people.map((p) => p.name)]) expect(sent).not.toContain(name)
  })
})

describe('ungrounded', () => {
  it('accepts figures from the payload in any common format', () => {
    expect(ungrounded('Cutting Jasper saves $490 a month, or $5,880.00 a year. Spend is 20280 a year.', payload)).toEqual([])
  })
  it('reports invented figures', () => {
    expect(ungrounded('Save $5,900 a year, 37% of spend, or $7 a seat.', payload)).toEqual(['$5,900', '37', '$7'])
  })
  it('ignores small plain numbers and reads scaled amounts', () => {
    expect(ungrounded('There are 3 options.', payload)).toEqual([])
    expect(ungrounded('About $45k.', payload)).toEqual(['$45k'])
    expect(ungrounded('About $1.2k.', payload)).toEqual([])
  })
})

describe('fallbackCommand', () => {
  it.each([
    ['What should we cut first?', 'recommend'],
    ['Which licenses are idle?', 'seats'],
    ['Which tool is earning its price?', 'score'],
    ['Who is active in Cursor?', 'usage'],
    ['Hello there', 'recommend'],
  ])('%s', (question, command) => expect(fallbackCommand(question)).toBe(command))
})

describe('fetchAnswer', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })
  const reply = (body: unknown, status = 200) => vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })))

  it('returns the answer as plain text', async () => {
    reply({ ai: true, result: { answer: ' Cut **Jasper** \u2014 it is unused. ' } })
    expect(await fetchAnswer(payload)).toEqual({ ok: true, answer: 'Cut Jasper, it is unused.' })
  })
  it('tells a limit from other failures', async () => {
    reply({}, 429)
    expect(await fetchAnswer(payload)).toEqual({ ok: false, why: 'limit' })
    reply({}, 503)
    expect(await fetchAnswer(payload)).toEqual({ ok: false, why: 'unavailable' })
  })
  it.each([null, {}, { ai: false, result: { answer: 'x' } }, { ai: true, result: null }, { ai: true, result: { answer: '' } }])('rejects a bad shape: %j', async (body) => {
    reply(body)
    expect(await fetchAnswer(payload)).toEqual({ ok: false, why: 'unavailable' })
  })
  it('gives up after the timeout', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(new Error('aborted')))
    })))
    const pending = fetchAnswer(payload)
    await vi.advanceTimersByTimeAsync(ASK_TIMEOUT)
    expect(await pending).toEqual({ ok: false, why: 'unavailable' })
  })
})
