import { useMemo } from 'react';
import { SHAPE_PATH, weave } from '@/utils/tiles';

/** A four-by-four motif drawn from the mark's own pieces. Each service gets its own, always the same one. */
export function Glyph({ seed, className = '' }: { seed: string; className?: string }) {
  const tiles = useMemo(() => weave(seed, 4, 4, 0.94), [seed]);
  return (
    <svg className={`glyph ${className}`} viewBox="0 0 16 16" aria-hidden="true">
      {tiles.map((t, i) => t.shape !== 'none' && <path key={i} data-tone={t.tone} d={SHAPE_PATH[t.shape]} transform={`translate(${(i % 4) * 4} ${Math.floor(i / 4) * 4}) rotate(${t.turn * 90} 2 2)`} />)}
    </svg>
  );
}
