import { describe, expect, it } from 'vitest'
import { CATALOG } from './catalog'
import { complete, run } from './commands'
import { parseUsageCsv, templateCsv, type CsvOptions } from './csv'
import { isoDay, parseIso } from './dates'
import { fitChecks, recommend } from './rules'
import { sampleOrg, sampleUsage } from './sample'
import { analyze, breakdown } from './score'
import { emptyState, parse, serialize } from './storage'
import type { Org, State, UsageRow } from './types'

const D = parseIso('2026-12-01')!
const opt: CsvOptions = { slashDates: 'mdy', minutesPerSession: 15, today: parseIso('2026-12-30')! }
const org: Org = {
  name: 'Test', teams: [{ id: 'e', name: 'Eng', fn: 'Engineering' }],
  people: [{ id: 'a', name: 'Ada Lin', teamId: 'e' }, { id: 'b', name: 'Bo Park', teamId: 'e' }],
  tools: [{ id: 't', name: 'Forgewren', category: 'Coding', seats: 4, price: 30 }],
}
const csv = (body: string, head = 'person,tool,date,minutes') => parseUsageCsv(`${head}\n${body}`, org, opt)

describe('csv', () => {
  it('reads valid rows, merges repeats, ignores case and blank lines', () => {
    const r = csv('Ada Lin,Forgewren,2026-12-01,30\r\n ada  lin ,FORGEWREN,2026-12-01,15\r\n\r\n"Bo Park",Forgewren,2026-12-02,0\r\n')
    expect(r.errors).toEqual([])
    expect(r.rows).toHaveLength(2)
    expect(r.rows[0].minutes).toBe(45)
    expect(r.merged).toBe(1)
  })
  it('reports each problem with its line and column', () => {
    const r = csv('Ada Lin,Forgewren,2026-02-30,30\nAda Lim,Forgewren,2026-12-01,abc\n,Nope,2027-01-01,\nAda Lin,Forgewren,2026-12-01,-5\nAda Lin,Forgewren,2026-12-01,2000')
    expect(r.rows).toHaveLength(0)
    expect(r.errors.map((e) => [e.line, e.column])).toEqual([[2, 'date'], [3, 'person'], [3, 'minutes'], [4, 'person'], [4, 'tool'], [4, 'date'], [4, 'minutes'], [5, 'minutes'], [6, 'minutes']])
    expect(r.errors[1].message).toContain('Did you mean Ada Lin?')
  })
  it('explains files it cannot read', () => {
    expect(parseUsageCsv('', org, opt).fatal).toMatch(/empty/)
    expect(parseUsageCsv('name,tool\nx,y', org, opt).fatal).toMatch(/person, date, minutes/)
    expect(csv('"Ada Lin,Forgewren,2026-12-01,30').fatal).toMatch(/Line 2/)
    expect(parseUsageCsv('person,tool,date,minutes\n', org, opt).fatal).toMatch(/no usage rows/)
  })
  it('accepts sessions, semicolons, a BOM and slash dates', () => {
    const r = parseUsageCsv('\uFEFFPerson;Tool;Date;Sessions\nAda Lin;Forgewren;12/01/2026;3', org, opt)
    expect(r.errors).toEqual([])
    expect(r.rows[0]).toMatchObject({ minutes: 45, day: D })
    expect(r.usesSlashDates && r.usesSessions).toBe(true)
  })
  it('accepts its own template, even with awkward names', () => {
    const odd = { ...org, people: [{ id: 'q', name: 'Lin, "Ada"', teamId: null }] }
    const r = parseUsageCsv(templateCsv(odd, '2026-12-29'), odd, opt)
    expect([r.fatal, r.errors]).toEqual([null, []])
  })
})

describe('score', () => {
  it('matches a hand calculation', () => {
    // 2 of 4 seats, each used 3 of 14 days at 20 minutes. $30 x 4 seats x 14/30 = $56 over 2 hours = $28 an hour.
    const b = breakdown(org.tools[0], 14, new Map([['a', { days: 3, minutes: 60 }], ['b', { days: 3, minutes: 60 }]]))
    expect(b.adoption).toBeCloseTo(20)
    expect(b.habit).toBe(9.4)
    expect(b.depth).toBe(6.7)
    expect(b.cost).toBe(0)
    expect(b.total).toBe(36.1)
  })
  it('never leaves 0 to 100, and gives a free, well used tool full marks', () => {
    const full = breakdown({ ...org.tools[0], price: 0, seats: 1 }, 14, new Map([['a', { days: 14, minutes: 6000 }], ['b', { days: 14, minutes: 6000 }]]))
    expect(full.total).toBe(100)
    expect(breakdown(org.tools[0], 14, new Map()).total).toBe(0)
  })
  it('only counts the last 14 days', () => {
    const usage: UsageRow[] = [{ personId: 'a', toolId: 't', day: D, minutes: 60 }, { personId: 'b', toolId: 't', day: D + 14, minutes: 60 }]
    const a = analyze(org, usage)!
    expect(a.byTool.get('t')!.activeIds).toEqual(['b'])
    expect(a.unusedSeats).toBe(3)
    expect(a.atStake).toBe(90)
  })
  it('does not score a tool bought after the data ends', () => {
    const o = { ...org, tools: [...org.tools, { id: 'n', name: 'New', category: 'Data' as const, seats: 5, price: 50, addedOn: D + 5 }] }
    const a = analyze(o, [{ personId: 'a', toolId: 't', day: D, minutes: 60 }])!
    expect(a.byTool.get('n')!.score).toBeNull()
    expect(a.atStake).toBe(90)
    expect(recommend(o, a).find((r) => r.toolId === 'n')!.verdict).toBe('Wait')
  })
})

const sample = (): State => { const o = sampleOrg(); return { ...emptyState(), org: o, usage: sampleUsage(o, opt.today - 1), usageSource: 'sample', isSampleOrg: true } }

describe('sample org and rules', () => {
  const s = sample()
  const a = analyze(s.org, s.usage)!
  const recs = recommend(s.org, a)
  it('shows a mix of verdicts', () => {
    expect(new Set(recs.map((r) => r.verdict))).toEqual(new Set(['Cut', 'Trim', 'Keep', 'Buy']))
  })
  it('never trims below people in use, and buys only in empty categories', () => {
    for (const r of recs) {
      if (r.verdict === 'Trim') expect(-r.monthly).toBeLessThanOrEqual(a.byTool.get(r.toolId!)!.atStake)
      if (r.verdict === 'Buy') expect(s.org.tools.map((t) => t.category)).not.toContain(CATALOG.find((p) => p.id === r.productId)!.category)
    }
  })
  it('survives a save and reload, and rejects damaged data', () => {
    const back = parse(serialize(s))
    expect(analyze(back.org, back.usage)!.overall).toBe(a.overall)
    expect(back.usage).toHaveLength(s.usage.length)
    expect(parse('{"version":1}').org.name).toBe('')
    expect(parse('nope').usage).toEqual([])
  })
  it('flags a duplicate category in the fit check', () => {
    expect(fitChecks(CATALOG.find((p) => p.id === 'commitmoss')!, s, a, 5, 15)[0].ok).toBe(false)
    expect(fitChecks(CATALOG.find((p) => p.id === 'replyloam')!, s, a, 3, 35)[0].ok).toBe(true)
  })
})

describe('commands', () => {
  const s = sample()
  const ctx = { state: s, analysis: analyze(s.org, s.usage) }
  const first = (line: string) => { const b = run(line, ctx).blocks[0]; return b.kind === 'text' ? b.text : b.kind }
  it('runs every command', () => {
    for (const c of ['help', 'usage', 'usage pipewren', 'usage imara', 'score', 'score forge', 'seats', 'recommend', 'compare huddlefern minutewick', 'compare Huddlefern vs Forgewren', 'catalog']) {
      expect(run(c, ctx).blocks.some((b) => b.kind === 'table'), c).toBe(true)
    }
  })
  it('adds and removes from the shortlist', () => {
    expect(run('add replyloam to shortlist', ctx).effect).toEqual({ type: 'add', productId: 'replyloam' })
    expect(run('add replyloam', ctx).effect).toEqual({ type: 'add', productId: 'replyloam' })
    expect(run('remove replyloam from shortlist', ctx).effect).toBeUndefined()
    expect(run('add to shortlist', ctx).effect).toBeUndefined()
  })
  it('helps with mistakes', () => {
    expect(first('scroe')).toContain('Did you mean score?')
    expect(first('score forgewern')).toContain('Did you mean Forgewren?')
    expect(first('compare Huddlefern Minutewik')).toContain('Did you mean Minutewick?')
    expect(first('compare huddlefern')).toContain('Add a second name')
    expect(run('score forgewren', { state: s, analysis: null }).blocks[0]).toMatchObject({ text: expect.stringContaining('no usage data') })
  })
  it('completes names', () => {
    expect(complete('rec', s)).toBe('recommend')
    expect(complete('score pip', s)).toBe('score Pipewren')
    expect(complete('compare Huddlefern minu', s)).toBe('compare Huddlefern Minutewick')
    expect(complete('score Pipewren', s)).toBeNull()
  })
})

it('dates round trip', () => { expect(isoDay(parseIso('2026-02-28')! + 1)).toBe('2026-03-01') })
