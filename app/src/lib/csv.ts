import { parseIso, toDay } from './dates'
import { count, norm } from './format'
import { suggest } from './match'
import type { Org, UsageRow } from './types'

export interface CsvError { line: number; column: string; message: string }
export interface CsvOptions { slashDates: 'mdy' | 'dmy'; minutesPerSession: number; today: number }
export interface CsvResult {
  /** Set when the file as a whole cannot be read. */
  fatal: string | null
  rows: UsageRow[]
  dataLines: number
  errors: CsvError[]
  unknownPeople: string[]
  unknownTools: string[]
  usesSlashDates: boolean
  usesSessions: boolean
  merged: number
}

/** Splits CSV text into records, keeping the line each record starts on. Handles quotes, CRLF and a BOM. */
export function readCsv(text: string): { records: { line: number; cells: string[] }[]; unclosed: number | null } {
  const src = text.replace(/^\uFEFF/, '')
  const head = src.slice(0, src.search(/\r|\n|$/))
  const delimiter = [',', ';', '\t'].map((d) => ({ d, n: head.split(d).length })).sort((a, b) => b.n - a.n)[0].d
  const records: { line: number; cells: string[] }[] = []
  let cells: string[] = []
  let cell = ''
  let quoted = false
  let line = 1
  let start = 1
  let quoteLine = 1
  const endRecord = () => {
    cells.push(cell)
    if (cells.some((c) => c.trim())) records.push({ line: start, cells })
    cells = []
    cell = ''
  }
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') quoted = false
      else { if (c === '\n') line++; cell += c }
    } else if (c === '"' && !cell.trim()) { quoted = true; quoteLine = line; cell = '' }
    else if (c === delimiter) { cells.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      endRecord()
      line++
      start = line
    } else cell += c
  }
  if (quoted) return { records, unclosed: quoteLine }
  endRecord()
  return { records, unclosed: null }
}

const REQUIRED = ['person', 'tool', 'date'] as const

export function parseUsageCsv(text: string, org: Org, opt: CsvOptions): CsvResult {
  const result: CsvResult = { fatal: null, rows: [], dataLines: 0, errors: [], unknownPeople: [], unknownTools: [], usesSlashDates: false, usesSessions: false, merged: 0 }
  const fail = (message: string) => ({ ...result, fatal: message })
  if (!text.trim()) return fail('This file is empty. Download the template to see the expected columns.')
  if (text.includes('\u0000')) return fail('This does not look like a CSV file. In Excel or Google Sheets, export the sheet as CSV first.')
  const { records, unclosed } = readCsv(text)
  if (unclosed) return fail(`Line ${unclosed} opens a quote (") that never closes. Fix that line and choose the file again.`)

  const header = records[0].cells.map(norm)
  const missing: string[] = REQUIRED.filter((c) => !header.includes(c))
  if (!header.includes('minutes') && !header.includes('sessions')) missing.push('minutes (or sessions)')
  if (missing.length) {
    return fail(`Missing ${missing.length === 1 ? 'column' : 'columns'}: ${missing.join(', ')}. The first line must name the columns person, tool, date, and minutes or sessions. Found: ${header.filter(Boolean).join(', ') || 'nothing'}.`)
  }
  const repeated = [...REQUIRED, 'minutes', 'sessions'].find((c) => header.indexOf(c) !== header.lastIndexOf(c))
  if (repeated) return fail(`The column "${repeated}" appears more than once. Keep one and choose the file again.`)
  if (records.length === 1) return fail('The file has column names but no usage rows below them.')

  const people = new Map(org.people.map((p) => [norm(p.name), p.id]))
  const tools = new Map(org.tools.map((t) => [norm(t.name), t.id]))
  const col = (name: string) => header.indexOf(name)
  const unknownPeople = new Map<string, string>()
  const unknownTools = new Map<string, string>()
  const merged = new Map<string, UsageRow>()

  for (const { line, cells } of records.slice(1)) {
    result.dataLines++
    const get = (name: string) => (col(name) < 0 ? '' : (cells[col(name)] ?? '').trim())
    const before = result.errors.length
    const error = (column: string, message: string) => result.errors.push({ line, column, message })

    const person = get('person')
    const tool = get('tool')
    const personId = people.get(norm(person))
    const toolId = tools.get(norm(tool))
    if (!person) error('person', 'Person is blank.')
    else if (!personId) {
      const near = suggest(person, org.people.map((p) => p.name))
      error('person', `"${person}" is not in your org.${near ? ` Did you mean ${near}?` : ''}`)
      if (!unknownPeople.has(norm(person))) unknownPeople.set(norm(person), person)
    }
    if (!tool) error('tool', 'Tool is blank.')
    else if (!toolId) {
      const near = suggest(tool, org.tools.map((t) => t.name))
      error('tool', `"${tool}" is not one of your tools.${near ? ` Did you mean ${near}?` : ''}`)
      if (!unknownTools.has(norm(tool))) unknownTools.set(norm(tool), tool)
    }

    const date = get('date')
    let day = parseIso(date)
    const slash = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date)
    if (slash) {
      result.usesSlashDates = true
      day = opt.slashDates === 'mdy' ? toDay(+slash[3], +slash[1], +slash[2]) : toDay(+slash[3], +slash[2], +slash[1])
    }
    if (!date) error('date', 'Date is blank.')
    else if (day === null) error('date', `"${date}" is not a valid date. Use YYYY-MM-DD, for example 2026-12-01.`)
    else if (day > opt.today) error('date', `${date} is in the future.`)
    else if (day < opt.today - 730) error('date', `${date} is more than two years ago.`)

    const rawMinutes = get('minutes')
    const rawSessions = get('sessions')
    const useSessions = !rawMinutes && !!rawSessions
    const raw = useSessions ? rawSessions : rawMinutes
    const column = useSessions ? 'sessions' : col('minutes') >= 0 ? 'minutes' : 'sessions'
    const value = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN
    const minutes = Math.round(useSessions ? value * opt.minutesPerSession : value)
    if (!raw) error(column, `${column === 'minutes' ? 'Minutes' : 'Sessions'} is blank. Use 0 for no usage.`)
    else if (Number.isNaN(value)) error(column, `"${raw}" is not a number of ${column}. Use digits only, zero or more.`)
    else if (minutes > 1440) error(column, `${count(minutes, 'minute')} is more than one day (1,440 minutes).`)
    if (useSessions) result.usesSessions = true

    if (result.errors.length > before || !personId || !toolId || day === null) continue
    const key = `${personId}|${toolId}|${day}`
    const same = merged.get(key)
    if (same) { same.minutes = Math.min(1440, same.minutes + minutes); result.merged++ }
    else merged.set(key, { personId, toolId, day, minutes })
  }
  result.rows = [...merged.values()]
  result.unknownPeople = [...unknownPeople.values()]
  result.unknownTools = [...unknownTools.values()]
  return result
}

const quote = (s: string) => (/[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)

export function templateCsv(org: Org, lastDay: string): string {
  const people = org.people.length ? org.people.map((p) => p.name) : ['Ada Example']
  const tools = org.tools.length ? org.tools.map((t) => t.name) : ['Example Tool']
  const rows = [0, 1, 2].map((i) => [people[i % people.length], tools[i % tools.length], lastDay, String(20 + i * 15)])
  const unique = rows.filter((r, i) => rows.findIndex((x) => x[0] === r[0] && x[1] === r[1]) === i)
  return ['person,tool,date,minutes', ...unique.map((r) => r.map(quote).join(','))].join('\r\n') + '\r\n'
}
