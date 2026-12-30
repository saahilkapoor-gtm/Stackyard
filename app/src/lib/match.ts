import { norm } from './format'

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    row = next
  }
  return row[b.length]
}

/** Closest name by spelling, or null if nothing is near. */
export function suggest(input: string, names: string[]): string | null {
  const q = norm(input)
  let best: string | null = null
  let score = Infinity
  for (const name of names) {
    const d = distance(q, norm(name))
    if (d < score) { score = d; best = name }
  }
  return best && score <= (q.length < 4 ? 1 : Math.max(2, Math.floor(q.length / 3))) ? best : null
}

/** Exact match first, then a unique prefix. */
export function find<T extends { name: string }>(input: string, items: T[]): T | null {
  const q = norm(input.replace(/^["']|["']$/g, ''))
  if (!q) return null
  const exact = items.find((x) => norm(x.name) === q)
  if (exact) return exact
  const starts = items.filter((x) => norm(x.name).startsWith(q))
  return starts.length === 1 ? starts[0] : null
}
