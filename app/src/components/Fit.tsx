import type { FitCheck } from '../lib/rules'

export const Fit = ({ checks }: { checks: FitCheck[] }) => (
  <ul className="fit">
    {checks.map((c) => (
      <li key={c.label}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">{c.ok ? <path d="M2.5 8.5l3.5 3.5 7.5-8" /> : <path d="M3 8h10" />}</svg>
        <div><b><span className="sr">{c.ok ? 'Fits: ' : 'Check: '}</span>{c.label}</b><p>{c.detail}</p></div>
      </li>
    ))}
  </ul>
)
