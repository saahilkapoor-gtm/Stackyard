const DAY = 86_400_000

export function toDay(year: number, month: number, date: number): number | null {
  const t = Date.UTC(year, month - 1, date)
  const d = new Date(t)
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== date) return null
  return Math.round(t / DAY)
}

export function parseIso(s: string): number | null {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s.trim())
  return m ? toDay(+m[1], +m[2], +m[3]) : null
}

export function today(): number {
  const d = new Date()
  return toDay(d.getFullYear(), d.getMonth() + 1, d.getDate())!
}

export const isoDay = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)
export const weekday = (day: number) => new Date(day * DAY).getUTCDay()

const short = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const long = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
export const shortDate = (day: number) => short.format(day * DAY)
export const longDate = (day: number) => long.format(day * DAY)
