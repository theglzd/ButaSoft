import { useState } from 'react';
import { Link } from 'react-router';
import { useSite } from '@/app/site';
import { Glyph } from '@/components/Glyph';
import { TileBoard } from '@/components/TileBoard';
import type { ServiceCard } from '@/services/types';

/**
 * Services as one ruled sheet. The first cell is a board that re-tiles itself for whichever service
 * is under the pointer or focused, so the sheet reads as a single object, not a set of separate cards.
 */
export function ServiceGrid({ services, heading: H = 'h3' }: { services: ServiceCard[]; heading?: 'h2' | 'h3' }) {
  const { to } = useSite();
  const [active, setActive] = useState('');
  const on = services.find((s) => s._id === active) ?? services[0];
  const tall = services.length === 9; // a runner on the left and three full rows beside it
  return (
    <div className={tall ? 'sheet sheet-tall' : 'sheet'}>
      <div className="sheet-board">{Array.from({ length: tall ? 4 : 1 }, (_, i) => <TileBoard key={i} seed={on?.slug ?? 'butasoft'} size={tall ? 4 : 6} />)}</div>
      {services.map((s) => (
        <article key={s._id} className="sheet-cell" onPointerEnter={() => setActive(s._id)} onFocus={() => setActive(s._id)}>
          <Glyph seed={s.slug} />
          <H><Link className="stretch" to={to('services', s.slug)} viewTransition>{s.title}</Link></H>
          <p>{s.summary}</p>
          {s.technologies.length > 0 && <p className="sheet-tech">{s.technologies.slice(0, 3).join(', ')}</p>}
        </article>
      ))}
    </div>
  );
}
