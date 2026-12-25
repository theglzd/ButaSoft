import type { Category } from '@/services/types';

interface Props { label: string; all: string; items: Category[]; current: string; onChange: (slug: string) => void }
export const FilterBar = ({ label, all, items, current, onChange }: Props) => (
  <div className="filters" role="group" aria-label={label}>
    {[{ _id: '', name: all, slug: '' }, ...items].map((c) => <button key={c._id} type="button" aria-pressed={current === c.slug} onClick={() => onChange(c.slug)}>{c.name}</button>)}
  </div>
);
