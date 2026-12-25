import { KNOT, KNOTS, ROWS } from '@/features/weaveEngine';

const n = (v: number) => +v.toFixed(3);
/** One group per row, bottom row first, with one path per dye. */
const rows = Array.from({ length: ROWS }, (_, i) => {
  const dyes: Record<string, string> = {};
  for (const k of KNOTS) if (k.row === ROWS - 1 - i) dyes[k.dye] = `${dyes[k.dye] ?? ''}M${n(k.x + 4 - KNOT / 2)} ${n(k.y + 6 - KNOT / 2)}h${n(KNOT)}v${n(KNOT)}h-${n(KNOT)}z`;
  return Object.entries(dyes);
});

/** The woven mark as markup. CSS ties it row by row from the first paint, before any script has loaded. */
export const Weave = () => (
  <svg className="weave" viewBox="0 0 8 12">
    {rows.map((dyes, i) => <g key={i} style={{ animationDelay: `${i * 11}ms` }}>{dyes.map(([dye, d]) => <path key={dye} className={`dye-${dye}`} d={d} />)}</g>)}
  </svg>
);
