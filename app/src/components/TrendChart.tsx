import { useEffect, useRef, useState } from 'react'
import { longDate, shortDate } from '../lib/dates'

interface Line { name: string; values: (number | null)[] }

const path = (values: (number | null)[], x: (i: number) => number, y: (v: number) => number) => {
  let d = ''
  let pen = false
  values.forEach((v, i) => {
    if (v == null) { pen = false; return }
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`
    pen = true
  })
  return d
}

/** Score over time. The first line is the subject. The second, if given, is a grey reference. */
export function TrendChart({ days, main, reference, height = 200 }: { days: number[]; main: Line; reference?: Line; height?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(600)
  const [at, setAt] = useState<number | null>(null)
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const left = 30
  const right = 8
  const top = 8
  const bottom = 24
  const last = days.length - 1
  const x = (i: number) => (last ? left + (i / last) * (width - left - right) : (left + width) / 2)
  const y = (v: number) => top + (1 - v / 100) * (height - top - bottom)
  const ticks = last < 1 ? [0] : [...new Set((width < 420 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((f) => Math.round(f * last)))]
  const shown = at === null ? last : Math.min(at, last)
  const v = main.values[shown]
  const r = reference?.values[shown]

  return (
    <figure className="chart">
      <figcaption className="chart-read" aria-live={at === null ? 'off' : 'polite'}>
        <span><span className="key" />{main.name} <b>{v == null ? 'not scored' : Math.round(v)}</b></span>
        {reference && <span><span className="key key-ref" />{reference.name} <b>{r == null ? 'not scored' : Math.round(r)}</b></span>}
        <span className="muted">{longDate(days[shown])}</span>
      </figcaption>
      <div
        ref={box} className="chart-box" tabIndex={0} role="group"
        aria-label={`Daily score for ${main.name}. Use the left and right arrow keys to read each day.`}
        onPointerMove={(e) => { const b = box.current!.getBoundingClientRect(); setAt(Math.max(0, Math.min(last, Math.round(((e.clientX - b.left - left) / (width - left - right)) * last)))) }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }[e.key]
          if (step === undefined) return
          e.preventDefault()
          setAt(Math.max(0, Math.min(last, shown + step)))
        }}
      >
        <svg width={width} height={height} aria-hidden="true">
          {[0, 50, 100].map((t) => <g key={t}><line x1={left} x2={width - right} y1={y(t)} y2={y(t)} className="grid" /><text x={left - 8} y={y(t) + 4} textAnchor="end">{t}</text></g>)}
          {ticks.map((i) => <text key={i} x={x(i)} y={height - 4} textAnchor={last < 1 ? 'middle' : i === 0 ? 'start' : i === last ? 'end' : 'middle'}>{shortDate(days[i])}</text>)}
          {reference && <path d={path(reference.values, x, y)} className="line line-ref" />}
          <path d={path(main.values, x, y)} className="line" />
          {at !== null && <line x1={x(shown)} x2={x(shown)} y1={top} y2={height - bottom} className="cross" />}
          {r != null && at !== null && <circle cx={x(shown)} cy={y(r)} r="4" className="dot dot-ref" />}
          {v != null && <circle cx={x(shown)} cy={y(v)} r="4.5" className="dot" />}
        </svg>
      </div>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <div className="scroll tall" tabIndex={0} role="group" aria-label="Daily scores">
          <table>
            <thead><tr><th scope="col">Date</th><th scope="col" className="num">{main.name}</th>{reference && <th scope="col" className="num">{reference.name}</th>}</tr></thead>
            <tbody>{days.map((d, i) => ({ d, i })).reverse().map(({ d, i }) => <tr key={d}><td>{longDate(d)}</td><td className="num">{main.values[i] == null ? 'n/a' : Math.round(main.values[i]!)}</td>{reference && <td className="num">{reference.values[i] == null ? 'n/a' : Math.round(reference.values[i]!)}</td>}</tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}

export function Spark({ values }: { values: (number | null)[] }) {
  const w = 88
  const h = 24
  const n = values.length - 1
  if (n < 1) return null
  return <svg className="spark" width={w} height={h} aria-hidden="true"><path d={path(values, (i) => 1 + (i / n) * (w - 2), (v) => h - 2 - (v / 100) * (h - 4))} className="line" /></svg>
}
