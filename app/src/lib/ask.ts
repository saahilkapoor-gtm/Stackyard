// src/lib/ask.ts
import { isChosen, monthlySpend, planItems, planTotals } from './plan'
import type { Recommendation, Verdict } from './rules'
import type { Analysis } from './score'
import type { Category, Org } from './types'

export const ASK_URL = 'https://demos-ai.saahilkapoor.workers.dev/stackyard'
export const ASK_TIMEOUT = 12_000
/** The server accepts under 6000 characters. This leaves some room. */
export const MAX_BODY = 5_800
const MAX_QUESTION = 500
const MAX_NAME = 60
const MAX_REASON = 160
const MAX_ANSWER = 1_500

/** First words that commands.ts handles. Any other input is a question. */
export const COMMAND_WORDS: ReadonlySet<string> = new Set([
  'add', 'catalog', 'clear', 'compare', 'help', '?', 'open', 'recommend', 'remove', 'score', 'scores', 'seats', 'shortlist', 'usage',
])

/** The question in a line of input, or null when the line is a command. A bare "ask" gives ''. */
export function toQuestion(line: string): string | null {
  const text = line.trim()
  const [first = ''] = text.toLowerCase().split(/\s+/)
  if (first === 'ask') return text.slice(3).trim()
  if (!first || first === '?') return null
  // A question mark always means a question. A single unknown word is a mistyped command.
  if (text.endsWith('?')) return text
  return COMMAND_WORDS.has(first) || !text.includes(' ') ? null : text
}

/* Payload */

export interface AskTool {
  name: string
  category: Category
  /** 0 to 100, or null when there is no usage to judge. */
  score: number | null
  scoreChange7Days: number | null
  seats: number
  activePeople: number | null
  unusedSeats: number | null
  pricePerSeatMonthly: number
  costMonthly: number
  costYearly: number
  costPerActivePersonMonthly?: number
  atStakeMonthly: number | null
  atStakeYearly: number | null
  verdict: Verdict | null
  /** Negative saves money. Present only when the verdict changes spend. */
  verdictChangeMonthly?: number
  verdictChangeYearly?: number
  reason?: string
}
export interface AskData {
  totals: Record<string, number | null>
  spendByCategory: { category: Category; monthly: number; yearly: number }[]
  suggestedBuys: { name: string; costMonthly: number; costYearly: number; reason: string }[]
  tools: AskTool[]
  /** Tools left out to keep the request small. The totals still include them. */
  toolsNotListed: number
}
export interface AskPayload { question: string; data: AskData }

const round = (n: number) => Math.round(n) || 0
const cents = (n: number) => Math.round(n * 100) / 100
const maybe = (n: number | null | undefined) => (n == null ? null : round(n))
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 3)}...` : s)

/** Names that are also ordinary words. They are only treated as names mid-sentence and capitalized. */
const ORDINARY = new Set((
  'a am an and are art as at be best by can cost could cut day did do does for go grace had has have he hope how i if in is it keep long mark may me much my no of on or our page price rich ' +
  'sales save short should so team the to tool up us use was we what when which who why will would young'
).split(' '))

function wordPattern(words: string[], flags: string): RegExp | null {
  if (!words.length) return null
  const any = [...words].sort((a, b) => b.length - a.length).map((w) => w.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')).join('|')
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${any})(?![\\p{L}\\p{N}])`, flags)
}

/** Removes the org name and people's names. Questions are typed by hand, so single first and last names go too. */
function scrubber(org: Org) {
  const toolWords = new Set(org.tools.flatMap((t) => [t.name, ...t.name.split(/\s+/)]).map((w) => w.toLowerCase()))
  const isTool = (w: string) => toolWords.has(w.toLowerCase())
  const full = org.people.map((p) => p.name.trim()).filter((n) => n && !isTool(n))
  const parts = [...new Set(full.flatMap((n) => n.split(/\s+/)).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')))]
    .filter((w) => w.length > 1 && !isTool(w))
  const orgName = wordPattern([org.name.trim()].filter(Boolean), 'giu')
  const fullNames = wordPattern(full, 'gu')
  const fullTyped = wordPattern(full.filter((n) => /\s/.test(n)), 'giu')
  const partTyped = wordPattern(parts.filter((w) => !ORDINARY.has(w.toLowerCase())), 'giu')
  const ordinaryTyped = wordPattern(parts.filter((w) => ORDINARY.has(w.toLowerCase())), 'gu')
  const swap = (s: string, p: RegExp | null, by: string) => (p ? s.replace(p, by) : s)

  const label = (s: string) => swap(s, orgName, 'our company')
  const written = (s: string) => swap(label(s), fullNames, 'a teammate')
  const typed = (s: string) => {
    const text = swap(swap(label(s), fullTyped, 'a teammate'), partTyped, 'a teammate')
    return ordinaryTyped
      ? text.replace(ordinaryTyped, (word, at: number) => (/(?:^|[.?!]\s*)$/.test(text.slice(0, at)) ? word : 'a teammate'))
      : text
  }
  return { label, written, typed }
}

/** Everything the model may use, with every figure worked out here because the model is told not to calculate. */
export function buildPayload(question: string, org: Org, analysis: Analysis | null, recs: Recommendation[]): AskPayload {
  const scrub = scrubber(org)
  const recByTool = new Map(recs.flatMap((r) => (r.toolId ? [[r.toolId, r] as const] : [])))

  const ranked = org.tools.map((tool) => {
    const stats = analysis?.byTool.get(tool.id)
    const judged = stats?.now ? stats : null
    const rec = recByTool.get(tool.id)
    const cost = tool.seats * tool.price
    const active = judged ? judged.activeIds.length : null
    const entry: AskTool = {
      name: clip(scrub.label(tool.name), MAX_NAME),
      category: tool.category,
      score: maybe(judged?.score),
      scoreChange7Days: maybe(judged?.change),
      seats: tool.seats,
      activePeople: active,
      unusedSeats: maybe(judged?.unusedSeats),
      pricePerSeatMonthly: cents(tool.price),
      costMonthly: round(cost),
      costYearly: round(cost * 12),
      ...(active ? { costPerActivePersonMonthly: round(cost / active) } : {}),
      atStakeMonthly: maybe(judged?.atStake),
      atStakeYearly: judged ? round(judged.atStake * 12) : null,
      verdict: rec?.verdict ?? null,
      ...(rec?.monthly ? { verdictChangeMonthly: round(rec.monthly), verdictChangeYearly: round(rec.monthly * 12) } : {}),
      ...(rec ? { reason: clip(scrub.written(rec.reason), MAX_REASON) } : {}),
    }
    const acts = rec?.verdict === 'Cut' || rec?.verdict === 'Trim'
    return { entry, acts, stake: judged?.atStake ?? 0, cost }
  }).sort((a, b) => Number(b.acts) - Number(a.acts) || b.stake - a.stake || b.cost - a.cost)

  const now = monthlySpend(org)
  const items = planItems(recs)
  const saving = planTotals(now, items.filter((i) => isChosen(i)))
  const buys = items.filter((i) => i.verdict === 'Buy')
  const buyCost = buys.reduce((sum, b) => sum + b.monthly, 0)

  const byCategory = new Map<Category, number>()
  for (const t of org.tools) byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.seats * t.price)

  const data: AskData = {
    totals: {
      people: org.people.length,
      toolsPaidFor: org.tools.length,
      seats: org.tools.reduce((sum, t) => sum + t.seats, 0),
      unusedSeats: maybe(analysis?.unusedSeats),
      overallScore: maybe(analysis?.overall),
      overallScoreChange7Days: maybe(analysis?.overallChange),
      spendMonthly: round(now),
      spendYearly: round(now * 12),
      atStakeMonthly: maybe(analysis?.atStake),
      atStakeYearly: analysis ? round(analysis.atStake * 12) : null,
      savingsFromCutsAndTrimsMonthly: round(saving.yearlySavings / 12),
      savingsFromCutsAndTrimsYearly: round(saving.yearlySavings),
      spendAfterCutsAndTrimsMonthly: round(saving.after),
      spendAfterCutsAndTrimsYearly: round(saving.after * 12),
      suggestedBuysMonthly: round(buyCost),
      suggestedBuysYearly: round(buyCost * 12),
    },
    spendByCategory: [...byCategory].sort((a, b) => b[1] - a[1])
      .map(([category, monthly]) => ({ category, monthly: round(monthly), yearly: round(monthly * 12) })),
    suggestedBuys: buys.map((b) => ({
      name: clip(scrub.label(b.name), MAX_NAME),
      costMonthly: round(b.monthly),
      costYearly: round(b.monthly * 12),
      reason: clip(scrub.written(b.reason), MAX_REASON),
    })),
    tools: [],
    toolsNotListed: ranked.length,
  }
  const payload: AskPayload = { question: clip(scrub.typed(question.trim()), MAX_QUESTION), data }

  // Add tools from most to least important until the next one would not fit.
  let size = JSON.stringify(payload).length
  for (const { entry } of ranked) {
    size += JSON.stringify(entry).length + 1
    if (size > MAX_BODY) break
    data.tools.push(entry)
  }
  data.toolsNotListed = ranked.length - data.tools.length
  return payload
}

/* Checking the answer */

interface Figure { text: string; value: number; dollars: boolean }
const SCALE: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9 }

function figures(text: string): Figure[] {
  const pattern = /(\$\s?)?(\d{1,3}(?:,\d{3})+(?!\d)|\d+)(\.\d+)?(?:\s?(k|thousand|m|million|bn?|billion)\b)?(\s?(?:dollars?|usd)\b)?/gi
  return [...text.matchAll(pattern)].map(([all, sign, whole, decimal = '', scale, word]) => ({
    text: all.trim(),
    value: Number(whole.replaceAll(',', '') + decimal) * (scale ? SCALE[scale.toLowerCase()] : 1),
    dollars: Boolean(sign || word),
  }))
}

const keyOf = (n: number) => Math.round(Math.abs(n) * 100)

function collect(value: unknown, into: Set<number>): Set<number> {
  if (typeof value === 'number') into.add(keyOf(value))
  else if (typeof value === 'string') for (const f of figures(value)) into.add(keyOf(f.value))
  else if (value && typeof value === 'object') for (const v of Object.values(value)) collect(v, into)
  return into
}

/** Dollar amounts, and numbers over 20, that the answer states but the payload does not contain. */
export function ungrounded(answer: string, payload: unknown): string[] {
  const known = collect(payload, new Set())
  return figures(answer).filter((f) => (f.dollars || f.value > 20) && !known.has(keyOf(f.value))).map((f) => f.text)
}

/* Request */

export type AskResult = { ok: true; answer: string } | { ok: false; why: 'limit' | 'unavailable' }

function readAnswer(body: unknown): string | null {
  const { ai, result } = (body ?? {}) as { ai?: unknown; result?: { answer?: unknown } | null }
  const answer = result?.answer
  if (ai !== true || typeof answer !== 'string') return null
  // Shown as plain text, so drop markdown bold. Long dashes become commas to match the rest of the app.
  const text = answer.replaceAll('**', '').replace(/\s*\u2014\s*/g, ', ').trim()
  return text && text.length <= MAX_ANSWER ? text : null
}

/** Never throws. Every failure becomes a reason to use the rule answer. */
export async function fetchAnswer(payload: AskPayload, signal?: AbortSignal): Promise<AskResult> {
  const control = new AbortController()
  const abort = () => control.abort()
  if (signal?.aborted) abort()
  signal?.addEventListener('abort', abort)
  const timer = setTimeout(abort, ASK_TIMEOUT)
  try {
    const response = await fetch(ASK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      signal: control.signal,
    })
    if (response.status === 429) return { ok: false, why: 'limit' }
    const answer = response.ok ? readAnswer(await response.json()) : null
    return answer ? { ok: true, answer } : { ok: false, why: 'unavailable' }
  } catch {
    return { ok: false, why: 'unavailable' }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

/* Fallback */

export type FallbackCommand = 'recommend' | 'seats' | 'score' | 'usage'

// Ties go to the earlier row.
const KEYWORDS: [FallbackCommand, RegExp][] = [
  ['recommend', /\b(?:recommend\w*|cut|cancel|drop|remove|replace|keep|buy|add|need|save|savings?|spend\w*|costs?|budget|cheaper|money|overlap\w*|duplicates?|should)\b/gi],
  ['seats', /\b(?:seats?|licen[cs]es?|unused|idle|empty|wast\w+|trim)\b/gi],
  ['score', /\b(?:scores?|rank\w*|rating|worth|earn\w*|best|worst|value|valuable|perform\w*|better|worse|dropped|trend\w*|changed?)\b/gi],
  ['usage', /\b(?:use|uses|used|using|usage|users?|active|adopt\w*|minutes|who|teams?|people)\b/gi],
]

/** The existing command closest to the question. */
export function fallbackCommand(question: string): FallbackCommand {
  let best: FallbackCommand = 'recommend'
  let most = 0
  for (const [command, words] of KEYWORDS) {
    const hits = question.match(words)?.length ?? 0
    if (hits > most) { best = command; most = hits }
  }
  return best
}
