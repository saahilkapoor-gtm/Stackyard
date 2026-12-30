import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { Verdict } from '../lib/rules'
import type { Action, Block } from '../lib/commands'

export function PageHead({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1 tabIndex={-1}>{title}</h1>
        {children && <p className="lede">{children}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  )
}

export function Section({ title, note, children, actions, id }: { title: string; note?: ReactNode; children: ReactNode; actions?: ReactNode; id?: string }) {
  const own = useId()
  return (
    <section className="section" aria-labelledby={id ?? own}>
      <div className="section-head">
        <div>
          <h2 id={id ?? own} tabIndex={-1}>{title}</h2>
          {note && <p className="note">{note}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function ScoreBar({ score }: { score: number | null }) {
  return (
    <span className="score">
      <span className="score-num">{score ?? 'New'}</span>
      <span className="score-track" aria-hidden="true"><span style={{ width: `${score ?? 0}%` }} /></span>
    </span>
  )
}

export const VerdictTag = ({ verdict }: { verdict: Verdict }) => (
  <span className={`verdict ${verdict === 'Keep' || verdict === 'Wait' ? '' : 'verdict-act'}`}>{verdict}</span>
)

export function Change({ value, label = 'in 7 days' }: { value: number | null; label?: string }) {
  if (value === null) return <span className="muted">No change yet</span>
  return <span>{value === 0 ? 'No change' : `${value > 0 ? 'Up' : 'Down'} ${Math.abs(value)}`} <span className="muted">{label}</span></span>
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: (props: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-d` : undefined })}
      {(error || hint) && <p id={`${id}-d`} className={error ? 'error' : 'hint'}>{error && <ErrorIcon />}{error ?? hint}</p>}
    </div>
  )
}

export const ErrorIcon = () => (
  <svg className="error-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor" /><path d="M8 3.8v5M8 11v1.4" stroke="#fff" strokeWidth="1.8" /></svg>
)

export function Confirm({ title, children, confirm, onConfirm, onClose }: { title: string; children: ReactNode; confirm: string; onConfirm: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <div className="dialog">
        <h2>{title}</h2>
        <div>{children}</div>
        <div className="row end">
          <button className="btn" onClick={() => ref.current?.close()}>Cancel</button>
          <button className="btn primary" onClick={() => { onConfirm(); ref.current?.close() }}>{confirm}</button>
        </div>
      </div>
    </dialog>
  )
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty"><h2>{title}</h2><p>{children}</p>{action}</div>
}

/** Draws the blocks a command returns. */
export function Blocks({ blocks, onCommand }: { blocks: Block[]; onCommand: (command: string) => void }) {
  return blocks.map((b, i) => {
    if (b.kind === 'text') return <p key={i} className={b.strong ? 'strong' : undefined}>{b.text}</p>
    if (b.kind === 'actions') return b.items.length ? <div key={i} className="term-actions">{b.items.map((a: Action) => a.href
      ? <a key={a.label} href={a.href}>{a.label}</a>
      : <button key={a.label} onClick={() => onCommand(a.command!)}>{a.label}</button>)}</div> : null
    return (
      <div key={i} className="scroll" tabIndex={0} role="group" aria-label="Command output table">
        <table className={!b.numeric?.includes(b.head.length - 1) && b.rows.some((r) => String(r[r.length - 1]).length > 24) ? 'long-last' : undefined}>
          <thead><tr>{b.head.map((h, j) => <th key={j} scope="col" className={b.numeric?.includes(j) ? 'num' : undefined}>{h}</th>)}</tr></thead>
          <tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j} className={b.numeric?.includes(j) ? 'num' : undefined}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  })
}
