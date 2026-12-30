import { useEffect, useMemo, useRef, useState } from 'react'
import { Empty, PageHead } from '../components/ui'
import { count, hours } from '../lib/format'
import { useStore } from '../lib/store'

const ROW = 52
const NODE = 40

/** A fixed two-column drawing. Positions are worked out once from the data, so nothing moves or runs between clicks. */
export function MapPage() {
  const { state: { org }, analysis: a } = useStore()
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [pick, setPick] = useState<string | null>(null)
  const ready = !!a && org.people.length > 0

  useEffect(() => {
    if (!ready) return
    const el = box.current!
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ready])

  const map = useMemo(() => {
    if (!a) return null
    const teams = [...org.teams.map((t) => ({ id: t.id, name: t.name })), ...(org.people.some((p) => !p.teamId) ? [{ id: '', name: 'No team' }] : [])]
      .map((t) => ({ ...t, people: org.people.filter((p) => (p.teamId ?? '') === t.id) }))
      .filter((t) => t.people.length)
      .sort((x, y) => y.people.length - x.people.length)
    const tools = [...a.tools].sort((x, y) => (y.now?.minutes ?? 0) - (x.now?.minutes ?? 0))
    const links = teams.flatMap((team, i) => tools.flatMap((t, j) => {
      const minutes = team.people.reduce((s, p) => s + (a.matrix.get(p.id)?.get(t.tool.id) ?? 0), 0)
      return minutes ? [{ team: `team:${team.id}`, tool: `tool:${t.tool.id}`, i, j, minutes }] : []
    }))
    const max = Math.max(1, ...links.map((l) => l.minutes))
    return { teams, tools, links: links.sort((x, y) => y.minutes - x.minutes).map((l) => ({ ...l, w: 1 + 13 * Math.sqrt(l.minutes / max) })) }
  }, [org, a])

  if (!ready || !map) {
    return <><PageHead title="Map" /><Empty title="Nothing to map yet" action={<a className="btn primary" href={org.people.length ? '#/usage' : '#/setup/people'}>{org.people.length ? 'Add usage data' : 'Add people'}</a>}>The map shows which teams use which tools. It needs people, tools and usage data.</Empty></>
  }

  const rows = Math.max(map.teams.length, map.tools.length)
  const height = rows * ROW
  const col = Math.min(200, Math.floor(width * 0.37))
  const offset = (n: number) => ((rows - n) * ROW) / 2
  const teamY = (i: number) => offset(map.teams.length) + i * ROW + ROW / 2
  const toolY = (j: number) => offset(map.tools.length) + j * ROW + ROW / 2
  const linked = new Set(pick ? map.links.flatMap((l) => (l.team === pick ? [l.tool] : l.tool === pick ? [l.team] : [])) : [])
  const nodeClass = (key: string) => `node${pick === key ? ' picked' : pick && !linked.has(key) ? ' dim' : ''}`
  const toggle = (key: string) => setPick(pick === key ? null : key)
  const team = map.teams.find((t) => `team:${t.id}` === pick)
  const tool = map.tools.find((t) => `tool:${t.tool.id}` === pick)
  const total = (id: string) => [...(a.matrix.get(id)?.values() ?? [])].reduce((s, m) => s + m, 0)

  // Selected lines go last so they are drawn on top.
  const touches = (l: { team: string; tool: string }) => l.team === pick || l.tool === pick
  const ordered = pick ? [...map.links.filter((l) => !touches(l)), ...map.links.filter(touches)] : map.links
  const x1 = col
  const x2 = width - col
  const mid = (x1 + x2) / 2
  return (
    <>
      <PageHead title="Map">Which teams use which tools, over the last {count(a.windowDays, 'day')}. Thicker lines mean more hours. Select a team or tool to see its people.</PageHead>
      <div className="map-layout">
        <div>
          <div className="map-heads" aria-hidden="true"><span>Teams</span><span>Tools</span></div>
          <div className="map" ref={box} style={{ height }} onKeyDown={(e) => { if (e.key === 'Escape') setPick(null) }}>
            <svg width={width} height={height} aria-hidden="true">
              {ordered.map((l) => (
                <path key={l.team + l.tool} strokeWidth={l.w} className={pick ? (touches(l) ? 'on' : 'off') : ''}
                  d={`M${x1} ${teamY(l.i)}C${mid} ${teamY(l.i)} ${mid} ${toolY(l.j)} ${x2} ${toolY(l.j)}`} />
              ))}
            </svg>
            {map.teams.map((t, i) => <button key={t.id} className={nodeClass(`team:${t.id}`)} aria-pressed={pick === `team:${t.id}`} style={{ left: 0, top: teamY(i) - NODE / 2, width: col, height: NODE }} onClick={() => toggle(`team:${t.id}`)}><span>{t.name}</span><small>{t.people.length}<span className="sr"> people</span></small></button>)}
            {map.tools.map((t, j) => <button key={t.tool.id} className={nodeClass(`tool:${t.tool.id}`)} aria-pressed={pick === `tool:${t.tool.id}`} style={{ right: 0, top: toolY(j) - NODE / 2, width: col, height: NODE }} onClick={() => toggle(`tool:${t.tool.id}`)}><span>{t.tool.name}</span><small><span className="sr">score </span>{t.score ?? 'New'}</small></button>)}
          </div>
        </div>
        <div className="map-detail" aria-live="polite">
          {team && <>
            <h2>{team.name}</h2>
            <p className="note">{count(team.people.length, 'person', 'people')}, all tools</p>
            <List rows={team.people.map((p) => ({ id: p.id, name: p.name, minutes: total(p.id) }))} />
          </>}
          {tool && <>
            <h2>{tool.tool.name}</h2>
            <p className="note">{tool.activeIds.length} active of {count(tool.tool.seats, 'seat')}. <a href={`#/tool/${encodeURIComponent(tool.tool.id)}`}>Open {tool.tool.name}</a></p>
            <List rows={org.people.filter((p) => tool.activeIds.includes(p.id)).map((p) => ({ id: p.id, name: p.name, minutes: a.matrix.get(p.id)?.get(tool.tool.id) ?? 0 }))} />
          </>}
          {!team && !tool && <>
            <h2>Everyone</h2>
            <p className="note">Team size is beside each team. Score is beside each tool.</p>
            <List rows={map.tools.map((t) => ({ id: t.tool.id, name: t.tool.name, minutes: t.now?.minutes ?? 0 }))} />
          </>}
        </div>
      </div>
    </>
  )
}

const List = ({ rows }: { rows: { id: string; name: string; minutes: number }[] }) => rows.length
  ? <ul className="people">{[...rows].sort((x, y) => y.minutes - x.minutes).map((r) => <li key={r.id}><span>{r.name}</span><span className={r.minutes ? '' : 'muted'}>{r.minutes ? hours(r.minutes) : 'No usage'}</span></li>)}</ul>
  : <p className="muted">Nobody used it in this window.</p>
