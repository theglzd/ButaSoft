import { useMemo } from 'react';
import { random } from '@/utils/tiles';

/**
 * A board of identical quarter-disc tiles. Changing `seed` turns tiles in place until they form a new figure,
 * so the picture is rearranged rather than replaced. Purely illustrative, hence hidden from assistive tech.
 */
export function TileBoard({ seed, size = 4, className }: { seed: string; size?: number; className?: string }) {
  const tiles = useMemo(() => {
    const r = random(seed);
    const half = Math.ceil(size / 2);
    const q = Array.from({ length: half * half }, () => ({ turn: Math.floor(r() * 4), tone: r() }));
    return Array.from({ length: size * size }, (_, i) => {
      const x = i % size, y = Math.floor(i / size);
      const s = q[Math.min(y, size - 1 - y) * half + Math.min(x, size - 1 - x)]!;
      // Four-fold rotation-free mirroring of a quarter disc: horizontal then vertical.
      let turn = s.turn;
      if (x >= half) turn = 3 - turn;
      if (y >= half) turn = turn ^ 1;
      return { turn, tone: s.tone > 0.78 ? 'accent' : s.tone > 0.5 ? 'dim' : 'base' };
    });
  }, [seed, size]);
  return (
    <div className={`tileboard ${className ?? ''}`} style={{ '--n': size } as React.CSSProperties} aria-hidden="true">
      {tiles.map((t, i) => <i key={i} data-tone={t.tone} style={{ rotate: `${t.turn * 90}deg`, transitionDelay: `${((i % size) + Math.floor(i / size)) * 28}ms` }} />)}
    </div>
  );
}
