import { CATALOG, productById, type Product } from './catalog'
import { shortDate } from './dates'
import { count, hours, money, norm } from './format'
import { find, suggest } from './match'
import { recommend, toolForProduct } from './rules'
import { FORMULA, type Analysis } from './score'
import type { Person, State, Tool } from './types'

export type Cell = string | number
export interface Action { label: string; command?: string; href?: string }
export type Block =
  | { kind: 'text'; text: string; strong?: boolean }
  | { kind: 'table'; head: string[]; rows: Cell[][]; numeric?: number[] }
  | { kind: 'actions'; items: Action[] }
export interface Result {
  blocks: Block[]
  effect?: { type: 'clear' } | { type: 'add' | 'remove'; productId: string } | { type: 'go'; href: string }
}
export interface Context { state: State; analysis: Analysis | null }

const text = (t: string, strong = false): Block => ({ kind: 'text', text: t, strong })
const actions = (...items: Action[]): Block => ({ kind: 'actions', items })
const say = (...blocks: (Block | string)[]): Result => ({ blocks: blocks.map((b) => (typeof b === 'string' ? text(b) : b)) })

export const COMMANDS: { usage: string; does: string }[] = [
  { usage: 'help', does: 'List every command' },
  { usage: 'usage', does: 'Hours and active people for each tool' },
  { usage: 'usage <person or tool>', does: 'Usage for one person or one tool' },
  { usage: 'score', does: 'Every score out of 100' },
  { usage: 'score <tool>', does: 'How one score was worked out' },
  { usage: 'seats', does: 'Paid, active and unused seats' },
  { usage: 'recommend', does: 'What to keep, cut or buy, and why' },
  { usage: 'compare <a> <b>', does: 'Two tools or catalog products side by side' },
  { usage: 'catalog', does: 'Products you can buy' },
  { usage: 'add <product> to shortlist', does: 'Save a catalog product' },
  { usage: 'remove <product> from shortlist', does: 'Take it off again' },
  { usage: 'shortlist', does: 'Show saved products' },
  { usage: 'open <tool, product or page>', does: 'Go to a page' },
  { usage: 'clear', does: 'Clear this panel' },
]

const PAGES: Record<string, string> = {
  dashboard: '#/', agent: '#/agent', catalog: '#/catalog', shortlist: '#/shortlist', map: '#/map', usage: '#/usage', 'usage data': '#/usage', setup: '#/setup/company', 'org setup': '#/setup/company',
}

interface Entity { name: string; tool?: Tool; product?: Product }
export function entities(state: State): Entity[] {
  const tools: Entity[] = state.org.tools.map((tool) => ({ name: tool.name, tool, product: CATALOG.find((p) => norm(p.name) === norm(tool.name)) }))
  return [...tools, ...CATALOG.filter((p) => !toolForProduct(p, state.org)).map((product) => ({ name: product.name, product }))]
}

const NO_USAGE: Result = say('There is no usage data yet, so there is nothing to score.', actions({ label: 'Add usage data', href: '#/usage' }))

function unknown(input: string, names: string[], what: string): Result {
  const near = suggest(input, names)
  return say(`No ${what} called "${input}".${near ? ` Did you mean ${near}?` : ''}`)
}

function scoreCommand(arg: string, { state, analysis: a }: Context): Result {
  if (!arg) {
    if (!a) return NO_USAGE
    return say(
      text(`Overall score: ${a.overall ?? 'not scored'} of 100`, true),
      { kind: 'table', head: ['Tool', 'Score', '7-day change', 'Monthly cost'], numeric: [1, 2, 3], rows: [...a.tools].sort((x, y) => (y.score ?? -1) - (x.score ?? -1)).map((t) => [t.tool.name, t.score ?? 'New', signed(t.change), money(t.monthly)]) },
      'The overall score is an average weighted by monthly cost.',
    )
  }
  const tool = find(arg, state.org.tools)
  if (!tool) {
    const product = find(arg, CATALOG)
    if (product) return say(`${product.name} is in the catalog but not in your stack, so it has no usage and no score.`, actions({ label: `View ${product.name}`, href: `#/product/${product.id}` }))
    return unknown(arg, state.org.tools.map((t) => t.name), 'tool')
  }
  if (!a) return NO_USAGE
  const s = a.byTool.get(tool.id)!
  if (!s.now) return say(`${tool.name} was added after your usage data ends, so it has no score yet.`)
  const n = s.now
  const w = FORMULA.weights
  return say(
    text(`${tool.name} scores ${s.score} of 100`, true),
    { kind: 'table', head: ['Part', 'Points', 'From your data'], numeric: [1], rows: [
      ['Adoption', `${n.adoption.toFixed(1)} of ${w.adoption}`, `${n.activePeople} active of ${count(tool.seats, 'seat')}`],
      ['Habit', `${n.habit.toFixed(1)} of ${w.habit}`, `${n.daysPerWeek.toFixed(1)} days a week per active person`],
      ['Depth', `${n.depth.toFixed(1)} of ${w.depth}`, `${Math.round(n.minutesPerDay)} minutes on a day it is used`],
      ['Cost', `${n.cost.toFixed(1)} of ${w.cost}`, n.costPerHour === null ? 'No hours of use to divide by' : `${money(Math.round(n.costPerHour * 100) / 100)} per hour of use`],
      ['Total', `${n.total.toFixed(1)} of 100`, `Rounds to ${s.score}`],
    ] },
    `Window: ${n.windowDays} days ending ${shortDate(a.lastDay)}.`,
    actions({ label: `Open ${tool.name}`, href: `#/tool/${encodeURIComponent(tool.id)}` }),
  )
}

const signed = (n: number | null) => (n === null ? 'n/a' : n > 0 ? `+${n}` : String(n))

function usageCommand(arg: string, { state, analysis: a }: Context): Result {
  if (!a) return NO_USAGE
  const window = `Last ${a.windowDays} days, ending ${shortDate(a.lastDay)}.`
  const origin = state.usageSource === 'sample' ? ' Sample data, not measured.' : ''
  if (!arg) {
    return say(
      { kind: 'table', head: ['Tool', 'Active people', 'Hours', 'Days a week each'], numeric: [1, 2, 3], rows: [...a.tools].sort((x, y) => (y.now?.minutes ?? 0) - (x.now?.minutes ?? 0)).map((t) => [t.tool.name, t.activeIds.length, hours(t.now?.minutes ?? 0), t.now ? t.now.daysPerWeek.toFixed(1) : 'New']) },
      window + origin,
    )
  }
  const tool = find(arg, state.org.tools)
  if (tool) {
    const people = state.org.people.map((p) => ({ p, m: a.matrix.get(p.id)?.get(tool.id) ?? 0 })).filter((x) => x.m > 0).sort((x, y) => y.m - x.m)
    return say(
      text(`${tool.name}: ${count(people.length, 'active person', 'active people')}, ${count(tool.seats, 'seat')}`, true),
      ...(people.length ? [{ kind: 'table' as const, head: ['Person', 'Hours'], numeric: [1], rows: people.map((x) => [x.p.name, hours(x.m)]) }] : [text('Nobody used it in this window.')]),
      window + origin,
    )
  }
  const person: Person | null = find(arg, state.org.people)
  if (person) {
    const used = state.org.tools.map((t) => ({ t, m: a.matrix.get(person.id)?.get(t.id) ?? 0 })).filter((x) => x.m > 0).sort((x, y) => y.m - x.m)
    return say(
      text(person.name, true),
      ...(used.length ? [{ kind: 'table' as const, head: ['Tool', 'Hours'], numeric: [1], rows: used.map((x) => [x.t.name, hours(x.m)]) }] : [text('No usage in this window.')]),
      window + origin,
    )
  }
  return unknown(arg, [...state.org.tools, ...state.org.people].map((x) => x.name), 'person or tool')
}

function seatsCommand({ analysis: a }: Context): Result {
  if (!a) return NO_USAGE
  return say(
    { kind: 'table', head: ['Tool', 'Paid', 'Active', 'Unused', 'At stake'], numeric: [1, 2, 3, 4], rows: [...a.tools].sort((x, y) => y.atStake - x.atStake).map((t) => [t.tool.name, t.tool.seats, t.activeIds.length, t.now ? t.unusedSeats : 'New', `${money(t.atStake)}/mo`]) },
    text(`${count(a.unusedSeats, 'unused seat')}, ${money(a.atStake)} a month at stake`, true),
    `A seat is unused if there was no recorded usage for it in the last ${a.windowDays} days.`,
  )
}

function recommendCommand({ state, analysis: a }: Context): Result {
  if (!a) return NO_USAGE
  const recs = recommend(state.org, a)
  const saving = -recs.filter((r) => r.verdict === 'Cut' || r.verdict === 'Trim').reduce((s, r) => s + r.monthly, 0)
  const buys = recs.filter((r) => r.verdict === 'Buy')
  return say(
    { kind: 'table', head: ['Verdict', 'Product', 'Monthly', 'Why'], numeric: [2], rows: recs.map((r) => [r.verdict, r.name, r.monthly === 0 ? '$0' : `${r.monthly < 0 ? '-' : '+'}${money(Math.abs(r.monthly))}`, r.reason]) },
    text(`Cuts and trims would save ${money(Math.max(0, saving))} a month.`, true),
    'These come from fixed rules over your data. No AI model is involved.',
    actions(
      ...buys.filter((r) => !state.shortlist.includes(r.productId!)).map((r) => ({ label: `Add ${r.name} to shortlist`, command: `add ${r.name} to shortlist` })),
      { label: 'Read the rules', href: '#/agent/rules' },
    ),
  )
}

/** Splits "a b", "a and b", "a vs b" or "a, b" into two known names. */
export function splitPair(arg: string, all: Entity[]): [Entity, Entity] | string {
  const parts = arg.split(/\s+(?:vs\.?|and|with|to)\s+|\s*,\s*/i).filter(Boolean)
  if (parts.length === 2) {
    const [x, y] = parts.map((p) => find(p, all))
    if (x && y) return [x, y]
    return parts[x ? 1 : 0]
  }
  const words = arg.split(/\s+/).filter(Boolean)
  for (let i = 1; i < words.length; i++) {
    const x = find(words.slice(0, i).join(' '), all)
    const y = find(words.slice(i).join(' '), all)
    if (x && y) return [x, y]
  }
  for (let i = words.length - 1; i > 0; i--) if (find(words.slice(0, i).join(' '), all)) return words.slice(i).join(' ')
  return words.length ? words[0] : ''
}

export function compareRows(x: Entity, y: Entity, a: Analysis | null): [string, string, string][] {
  const row = (label: string, get: (e: Entity) => string): [string, string, string] => [label, get(x), get(y)]
  const stats = (e: Entity) => (e.tool ? a?.byTool.get(e.tool.id) : undefined)
  return [
    row('In your stack', (e) => (e.tool ? 'Yes' : 'No')),
    row('Category', (e) => (e.tool ?? e.product!).category),
    row('Price per seat', (e) => `${money(e.tool ? e.tool.price : e.product!.price)}/mo`),
    row('Seats', (e) => (e.tool ? String(e.tool.seats) : `Minimum ${e.product!.minSeats}`)),
    row('Monthly cost', (e) => (e.tool ? money(e.tool.seats * e.tool.price) : `From ${money(e.product!.minSeats * e.product!.price)}`)),
    row('Score', (e) => { const s = stats(e); return s?.score != null ? `${s.score} of 100` : 'No usage to score' }),
    row('Active people', (e) => { const s = stats(e); return s?.now ? String(s.now.activePeople) : 'n/a' }),
    row('Cost per hour of use', (e) => { const c = stats(e)?.now?.costPerHour; return c == null ? 'n/a' : money(Math.round(c * 100) / 100) }),
    row('Free trial', (e) => (e.product ? (e.product.trialDays ? `${e.product.trialDays} days` : 'None') : 'Unknown')),
    row('Single sign-on', (e) => (e.product ? (e.product.sso ? 'Yes' : 'No') : 'Unknown')),
  ]
}

function compareCommand(arg: string, { state, analysis }: Context): Result {
  const all = entities(state)
  if (!arg) return say('Name two tools or products, for example:', actions({ label: 'compare Huddlefern Minutewick', command: 'compare Huddlefern Minutewick' }))
  const pair = splitPair(arg, all)
  if (typeof pair === 'string') {
    if (find(pair, all)) return say(`Add a second name to compare with ${find(pair, all)!.name}.`)
    return unknown(pair, all.map((e) => e.name), 'tool or product')
  }
  const [x, y] = pair
  if (x.name === y.name) return say('Those are the same product. Name two different ones.')
  const links = [x, y].map((e): Action => ({ label: `Open ${e.name}`, href: e.tool ? `#/tool/${encodeURIComponent(e.tool.id)}` : `#/product/${e.product!.id}` }))
  return say({ kind: 'table', head: ['', x.name, y.name], rows: compareRows(x, y, analysis) }, actions(...links))
}

function shortlistCommand({ state }: Context): Result {
  if (!state.shortlist.length) return say('Your shortlist is empty. Try "recommend" or "catalog" to find something to add.')
  return say(
    { kind: 'table', head: ['Product', 'Category', 'Price per seat'], numeric: [2], rows: state.shortlist.map((id) => productById(id)!).map((p) => [p.name, p.category, `${money(p.price)}/mo`]) },
    actions({ label: 'Open shortlist', href: '#/shortlist' }),
  )
}

export function run(input: string, ctx: Context): Result {
  const line = input.trim().replace(/\s+/g, ' ')
  const [word, ...rest] = line.split(' ')
  const verb = word.toLowerCase()
  const arg = rest.join(' ')
  const { state } = ctx
  switch (verb) {
    case 'help': case '?':
      return say({ kind: 'table', head: ['Command', 'What it does'], rows: COMMANDS.map((c) => [c.usage, c.does]) }, 'Names can be shortened, as long as only one matches. Press Tab to complete a name and the up arrow for earlier commands.')
    case 'usage': return usageCommand(arg, ctx)
    case 'score': case 'scores': return scoreCommand(arg, ctx)
    case 'seats': return seatsCommand(ctx)
    case 'recommend': return recommendCommand(ctx)
    case 'compare': return compareCommand(arg, ctx)
    case 'catalog':
      return say({ kind: 'table', head: ['Product', 'Category', 'Price per seat', 'What it does'], numeric: [2], rows: CATALOG.map((p) => [p.name, p.category, `${money(p.price)}/mo`, p.tagline]) }, 'All of these companies and products are made up.')
    case 'shortlist': return shortlistCommand(ctx)
    case 'add': case 'remove': {
      const name = arg.replace(/\s+(to|from)(\s+(the|my))?\s+shortlist$/i, '')
      if (!name || /^(to|from) shortlist$/i.test(name)) return say(`Name a product, for example "${verb} Replyloam ${verb === 'add' ? 'to' : 'from'} shortlist".`)
      const product = find(name, CATALOG)
      if (!product) {
        if (find(name, state.org.tools)) return say(`${find(name, state.org.tools)!.name} is one of your own tools. The shortlist is for catalog products.`)
        return unknown(name, CATALOG.map((p) => p.name), 'catalog product')
      }
      const has = state.shortlist.includes(product.id)
      const next = actions({ label: `View ${product.name}`, href: `#/product/${product.id}` }, { label: 'Open shortlist', href: '#/shortlist' })
      if (verb === 'add') {
        if (has) return say(`${product.name} is already on your shortlist.`, next)
        const owned = toolForProduct(product, state.org)
        return { ...say(`Added ${product.name} to your shortlist.${owned ? ` You already pay for ${count(owned.seats, 'seat')}.` : ''}`, next), effect: { type: 'add', productId: product.id } }
      }
      if (!has) return say(`${product.name} is not on your shortlist.`)
      return { ...say(`Removed ${product.name} from your shortlist.`), effect: { type: 'remove', productId: product.id } }
    }
    case 'open': {
      const e = find(arg, entities(state))
      const page = PAGES[norm(arg)]
      const href = page ?? (e?.tool ? `#/tool/${encodeURIComponent(e.tool.id)}` : e?.product ? `#/product/${e.product.id}` : null)
      if (href) return { ...say(`Opening ${e && !page ? e.name : norm(arg)}.`), effect: { type: 'go', href } }
      return arg ? unknown(arg, [...entities(state).map((x) => x.name), ...Object.keys(PAGES)], 'tool, product or page') : say('Name a tool, product or page to open.')
    }
    case 'clear': return { blocks: [], effect: { type: 'clear' } }
    default: {
      const verbs = ['help', 'usage', 'score', 'seats', 'recommend', 'compare', 'catalog', 'shortlist', 'add', 'remove', 'open', 'clear']
      const near = suggest(verb, verbs)
      return say(`"${word}" is not a command.${near ? ` Did you mean ${near}?` : ''}`, actions({ label: 'help', command: 'help' }))
    }
  }
}

/** Completes the last word or name being typed. Returns null when there is nothing to complete. */
export function complete(input: string, state: State): string | null {
  const start = input.trimStart()
  if (!start) return null
  const space = start.indexOf(' ')
  const pick = (part: string, options: string[]) => {
    const hits = options.filter((o) => norm(o).startsWith(norm(part)) && norm(o) !== norm(part))
    return part.trim() && hits.length === 1 ? hits[0] : null
  }
  if (space < 0) return pick(start, ['help', 'usage', 'score', 'seats', 'recommend', 'compare', 'catalog', 'shortlist', 'remove', 'open', 'clear'])
  const verb = start.slice(0, space).toLowerCase()
  const rest = start.slice(space + 1)
  const tools = state.org.tools.map((t) => t.name)
  const products = CATALOG.map((p) => p.name)
  const names = verb === 'score' ? tools
    : verb === 'usage' ? [...tools, ...state.org.people.map((p) => p.name)]
      : verb === 'add' || verb === 'remove' ? products
        : verb === 'compare' || verb === 'open' ? [...new Set([...tools, ...products])] : []
  const words = rest.split(' ')
  for (let i = 0; i < words.length; i++) {
    const hit = pick(words.slice(i).join(' '), names)
    if (hit) return `${verb} ${[...words.slice(0, i), hit].join(' ')}`
  }
  return null
}
