import { productById } from './catalog'
import { CATEGORIES, FUNCTIONS, type State, type UsageRow } from './types'

export const KEY = 'stackyard:v1'

export const emptyState = (): State => ({
  org: { name: '', teams: [], people: [], tools: [] },
  isSampleOrg: false,
  usage: [],
  usageSource: 'none',
  shortlist: [],
  requests: [],
})

/** Usage is grouped by person and tool, then stored as "dayOffset:minutes" pairs. This keeps large orgs under the browser's 5 MB limit. */
type Packed = { base: number; series: [string, string, string][] }

function pack(usage: UsageRow[]): Packed {
  const base = usage.reduce((m, r) => Math.min(m, r.day), Infinity)
  const groups = new Map<string, { row: UsageRow; parts: string[] }>()
  for (const r of usage) {
    const key = `${r.personId}\n${r.toolId}`
    let g = groups.get(key)
    if (!g) groups.set(key, (g = { row: r, parts: [] }))
    g.parts.push(`${r.day - base}:${r.minutes}`)
  }
  return { base: usage.length ? base : 0, series: [...groups.values()].map((g) => [g.row.personId, g.row.toolId, g.parts.join(' ')]) }
}

function unpack({ base, series }: Packed): UsageRow[] {
  return series.flatMap(([personId, toolId, data]) =>
    data.split(' ').map((pair) => {
      const [offset, minutes] = pair.split(':').map(Number)
      return { personId, toolId, day: base + offset, minutes }
    }))
}

export function serialize(state: State): string {
  return JSON.stringify({ ...state, version: 1, usage: pack(state.usage) })
}

/** Returns an empty state if the saved data is missing or cannot be read. */
export function parse(raw: string | null): State {
  if (!raw) return emptyState()
  try {
    const s = JSON.parse(raw)
    if (s.version !== 1 || typeof s.org.name !== 'string') return emptyState()
    if (!s.org.teams.every((t: { fn: never }) => FUNCTIONS.includes(t.fn))) return emptyState()
    if (!s.org.tools.every((t: { category: never; seats: unknown; price: unknown }) => CATEGORIES.includes(t.category) && Number.isFinite(t.seats) && Number.isFinite(t.price))) return emptyState()
    if (!Array.isArray(s.org.people)) return emptyState()
    const usage = unpack(s.usage)
    if (usage.some((r) => !Number.isFinite(r.day) || !Number.isFinite(r.minutes))) return emptyState()
    return {
      org: s.org, isSampleOrg: !!s.isSampleOrg, usage, usageSource: usage.length ? s.usageSource : 'none',
      shortlist: s.shortlist.filter(productById),
      requests: s.requests.filter((r: { productId: string }) => productById(r.productId)),
    }
  } catch {
    return emptyState()
  }
}
