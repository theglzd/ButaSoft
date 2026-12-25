import { useState } from 'react';
import { Link } from 'react-router';
import { useSite } from '@/app/site';
import { TileBoard } from '@/components/TileBoard';
import type { ServiceCard } from '@/services/types';

/** A list whose illustration re-tiles itself for whichever service is under the pointer or focused. */
export function ServiceIndex({ services, heading: H = 'h3' }: { services: ServiceCard[]; heading?: 'h2' | 'h3' }) {
  const { to } = useSite();
  const [active, setActive] = useState(services[0]?._id ?? '');
  const on = services.find((s) => s._id === active) ?? services[0];
  return (
    <div className="index">
      <div className="index-figure"><TileBoard seed={on?.slug ?? 'butasoft'} size={6} /></div>
      <ul className="index-list">
        {services.map((s) => (
          <li key={s._id} data-active={s._id === active || undefined} onPointerEnter={() => setActive(s._id)} onFocus={() => setActive(s._id)}>
            <H><Link className="stretch" to={to('services', s.slug)} viewTransition>{s.title}</Link></H>
            <p>{s.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
