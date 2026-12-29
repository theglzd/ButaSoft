import { useState, type KeyboardEvent } from 'react';
import { useAdmin } from '../context';
import type { StringKey } from '../strings';

export interface Day { date: string; count: number }
const short = (iso: string) => iso.split('-').slice(1).reverse().join('.');

/** Columns with one tooltip, driven by the pointer or the arrow keys. The same numbers are in the table below it. */
export function Chart({ daily, weekly, text }: { daily: Day[]; weekly: boolean; text: Record<'day' | 'week' | 'hint' | 'empty' | 'count', StringKey> }) {
  const { t } = useAdmin();
  const [on, setOn] = useState(-1);
  const points = weekly
    ? Array.from({ length: daily.length / 7 }, (_, i) => { const w = daily.slice(i * 7, i * 7 + 7); return { label: `${short(w[0]!.date)} – ${short(w[6]!.date)}`, count: w.reduce((n, x) => n + x.count, 0) }; })
    : daily.map((x) => ({ label: short(x.date), count: x.count }));
  const peak = Math.max(...points.map((p) => p.count));
  // An even top keeps the middle gridline a whole number.
  const step = peak <= 10 ? 2 : peak <= 50 ? 10 : 10 ** Math.floor(Math.log10(peak)), top = Math.max(2, Math.ceil(peak / step) * step);
  const active = points[on], title = t(weekly ? text.week : text.day);
  const key = (e: KeyboardEvent) => {
    const to = { ArrowLeft: Math.max(0, (on < 0 ? points.length : on) - 1), ArrowRight: Math.min(points.length - 1, on + 1), Home: 0, End: points.length - 1, Escape: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); setOn(to);
  };
  return (
    <>
      <div><h2>{title}</h2><p className="f-hint">{t(text.hint)}</p></div>
      <div className="chart">
        <div className="chart-y" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <div className="chart-plot" role="slider" tabIndex={0} aria-label={title} aria-valuemin={0} aria-valuemax={points.length - 1} aria-valuenow={on < 0 ? points.length - 1 : on} aria-valuetext={(({ label, count }) => `${label}: ${t(text.count, { n: count })}`)(active ?? points.at(-1)!)}
          onKeyDown={key} onFocus={(e) => { if (e.target.matches(':focus-visible')) setOn(points.length - 1); }} onBlur={() => setOn(-1)} onPointerLeave={() => setOn(-1)}>
          {points.map((p, i) => <span key={i} data-on={i === on || undefined} onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)}><i style={{ height: `${(p.count / top) * 100}%` }} /></span>)}
          {peak === 0 && <p className="chart-none">{t(text.empty)}</p>}
          {active && <div className="chart-tip" style={{ left: `clamp(4rem, ${((on + 0.5) / points.length) * 100}%, 100% - 4rem)` }}><strong>{t(text.count, { n: active.count })}</strong>{active.label}</div>}
        </div>
        <div className="chart-x" aria-hidden="true"><span>{points[0]!.label}</span><span>{points[Math.floor((points.length - 1) / 2)]!.label}</span><span>{points.at(-1)!.label}</span></div>
      </div>
      <details className="chart-table"><summary>{t('showTable')}</summary><div className="table" tabIndex={0} role="region" aria-label={title}><table><thead><tr><th>{t('date')}</th><th>{t('count')}</th></tr></thead><tbody>{points.map((p) => <tr key={p.label}><td>{p.label}</td><td className="num">{p.count}</td></tr>)}</tbody></table></div></details>
    </>
  );
}
