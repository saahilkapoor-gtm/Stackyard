import type { Org, Tool, UsageRow } from './types'

/** Every number the score depends on. The formula shown in the app is written from these values. */
export const FORMULA = {
  windowDays: 14,
  firstScoredDay: 7,
  weights: { adoption: 40, habit: 25, depth: 15, cost: 20 },
  habitDaysPerWeek: 4,
  depthMinutes: 45,
  costFull: 2,
  costZero: 12,
} as const

export interface Breakdown {
  windowDays: number
  activePeople: number
  minutes: number
  adoption: number
  habit: number
  depth: number
  cost: number
  daysPerWeek: number
  minutesPerDay: number
  costPerHour: number | null
  total: number
}

export interface ToolStats {
  tool: Tool
  monthly: number
  /** Null when the tool was added after the usage data ends. */
  now: Breakdown | null
  /** Rounded score, or null when not scored. */
  score: number | null
  /** Change against seven days earlier, in points. */
  change: number | null
  /** One value for each day in `Analysis.days`. */
  series: (number | null)[]
  activeIds: string[]
  unusedSeats: number
  atStake: number
}

export interface Analysis {
  firstDay: number
  lastDay: number
  days: number[]
  overall: number | null
  overallChange: number | null
  overallSeries: (number | null)[]
  tools: ToolStats[]
  byTool: Map<string, ToolStats>
  /** personId to toolId to minutes, over the current window. */
  matrix: Map<string, Map<string, number>>
  windowDays: number
  monthly: number
  unusedSeats: number
  atStake: number
}

/** Each part is rounded to a tenth, so the parts shown on screen add up to the total exactly. */
const tenth = (n: number) => Math.round(n * 10 + 1e-9) / 10
const clamp = (n: number) => Math.max(0, Math.min(1, n))

export function breakdown(tool: Tool, windowDays: number, people: Map<string, { days: number; minutes: number }>): Breakdown {
  const w = FORMULA.weights
  const activePeople = people.size
  let days = 0
  let minutes = 0
  for (const v of people.values()) { days += v.days; minutes += v.minutes }
  const daysPerWeek = activePeople ? (days / activePeople / windowDays) * 7 : 0
  const minutesPerDay = days ? minutes / days : 0
  const spend = tool.seats * tool.price * (windowDays / 30)
  const costPerHour = minutes ? spend / (minutes / 60) : null
  const adoption = tenth(w.adoption * clamp(tool.seats ? activePeople / tool.seats : 0))
  const habit = tenth(w.habit * clamp(daysPerWeek / FORMULA.habitDaysPerWeek))
  const depth = tenth(w.depth * clamp(minutesPerDay / FORMULA.depthMinutes))
  const cost = costPerHour === null ? 0 : tenth(w.cost * clamp((FORMULA.costZero - costPerHour) / (FORMULA.costZero - FORMULA.costFull)))
  return { windowDays, activePeople, minutes, adoption, habit, depth, cost, daysPerWeek, minutesPerDay, costPerHour, total: tenth(adoption + habit + depth + cost) }
}

/** Average of tool scores, weighted by monthly cost. Falls back to a plain average if nothing costs money. */
function weighted(parts: { score: number; cost: number }[]): number | null {
  if (!parts.length) return null
  const cost = parts.reduce((s, p) => s + p.cost, 0)
  return cost > 0
    ? parts.reduce((s, p) => s + p.score * p.cost, 0) / cost
    : parts.reduce((s, p) => s + p.score, 0) / parts.length
}

const change = (series: (number | null)[]) => {
  const now = series[series.length - 1]
  const before = series[series.length - 8]
  return now == null || before == null ? null : Math.round(now) - Math.round(before)
}

export function analyze(org: Org, usage: UsageRow[]): Analysis | null {
  if (!usage.length || !org.tools.length) return null
  let firstDay = Infinity
  let lastDay = -Infinity
  for (const r of usage) { if (r.day < firstDay) firstDay = r.day; if (r.day > lastDay) lastDay = r.day }

  // toolId -> day -> rows
  const index = new Map<string, Map<number, UsageRow[]>>()
  for (const r of usage) {
    if (r.minutes <= 0) continue
    let days = index.get(r.toolId)
    if (!days) index.set(r.toolId, (days = new Map()))
    const rows = days.get(r.day)
    if (rows) rows.push(r)
    else days.set(r.day, [r])
  }

  const start = Math.min(firstDay + FORMULA.firstScoredDay - 1, lastDay)
  const days: number[] = []
  for (let d = start; d <= lastDay; d++) days.push(d)
  const windowAt = (day: number) => Math.min(FORMULA.windowDays, day - firstDay + 1)

  const collect = (toolId: string, day: number) => {
    const people = new Map<string, { days: number; minutes: number }>()
    const byDay = index.get(toolId)
    if (byDay) {
      for (let d = day - windowAt(day) + 1; d <= day; d++) {
        for (const r of byDay.get(d) ?? []) {
          const v = people.get(r.personId)
          if (v) { v.days++; v.minutes += r.minutes }
          else people.set(r.personId, { days: 1, minutes: r.minutes })
        }
      }
    }
    return people
  }

  const matrix = new Map<string, Map<string, number>>()
  const tools = org.tools.map((tool): ToolStats => {
    let people = new Map<string, { days: number; minutes: number }>()
    let now: Breakdown | null = null
    const series = days.map((day) => {
      people = collect(tool.id, day)
      const tooNew = tool.addedOn != null && day < tool.addedOn && people.size === 0
      now = tooNew ? null : breakdown(tool, windowAt(day), people)
      return now ? now.total : null
    })
    const current = now as Breakdown | null
    for (const [personId, v] of people) {
      let row = matrix.get(personId)
      if (!row) matrix.set(personId, (row = new Map()))
      row.set(tool.id, v.minutes)
    }
    const unusedSeats = current ? Math.max(0, tool.seats - current.activePeople) : 0
    return {
      tool,
      monthly: tool.seats * tool.price,
      now: current,
      score: current ? Math.round(current.total) : null,
      change: change(series),
      series,
      activeIds: [...people.keys()],
      unusedSeats,
      atStake: unusedSeats * tool.price,
    }
  })

  const overallSeries = days.map((_, i) =>
    weighted(tools.flatMap((t) => (t.series[i] == null ? [] : [{ score: t.series[i]!, cost: t.monthly }]))))
  const last = overallSeries[overallSeries.length - 1]
  return {
    firstDay, lastDay, days, tools, matrix, overallSeries,
    overall: last == null ? null : Math.round(last),
    overallChange: change(overallSeries),
    byTool: new Map(tools.map((t) => [t.tool.id, t])),
    windowDays: windowAt(lastDay),
    monthly: tools.reduce((s, t) => s + t.monthly, 0),
    unusedSeats: tools.reduce((s, t) => s + t.unusedSeats, 0),
    atStake: tools.reduce((s, t) => s + t.atStake, 0),
  }
}
