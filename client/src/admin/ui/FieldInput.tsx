import { lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Lang } from '@butasoft/shared';
import { useAdmin } from '../context';
import type { Field } from '../resources';
import type { StringKey } from '../strings';
import { Loading } from './bits';
import { MediaField } from './MediaField';

const RichText = lazy(() => import('./RichText'));
type Values = Record<string, any>;

function RefSelect({ field, value, onChange, id }: { field: Field; value: any; onChange: (v: any) => void; id: string }) {
  const { t, api } = useAdmin();
  const { data } = useQuery({ queryKey: [field.from, 'options'], queryFn: () => api<any[]>(`/${field.from}?limit=100`) });
  const name = (d: any) => d.title?.az || d.name?.az || t('untitled');
  if (field.type === 'refs') {
    const chosen: string[] = value ?? [];
    return <div className="checks" role="group" aria-labelledby={`${id}-l`}>{data?.data.map((d) => <label key={d._id}><input type="checkbox" checked={chosen.includes(d._id)} onChange={(e) => onChange(e.target.checked ? [...chosen, d._id] : chosen.filter((x) => x !== d._id))} />{name(d)}</label>)}</div>;
  }
  return <select id={id} className="i" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{t('none')}</option>{data?.data.map((d) => <option key={d._id} value={d._id}>{name(d)}</option>)}</select>;
}
const localInput = (iso?: string | null) => { if (!iso) return ''; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };

/** One control for every field type a resource can declare. Localized fields edit the language chosen in the form's tabs. */
export function FieldInput({ field: f, values, lang, onChange, error }: { field: Field; values: Values; lang: Lang; onChange: (name: string, v: unknown) => void; error?: string }) {
  const { t } = useAdmin();
  if (f.when && !f.when(values)) return null;
  const id = `x-${f.name}${f.loc ? `-${lang}` : ''}`;
  const raw = f.loc ? values[f.name]?.[lang] : values[f.name];
  const set = (v: unknown) => onChange(f.name, f.loc ? { ...values[f.name], [lang]: v } : v);
  const common = { id, className: 'i', 'aria-invalid': error ? true : undefined, 'aria-describedby': [error && `${id}-e`, f.hint && `${id}-h`].filter(Boolean).join(' ') || undefined, lang: f.loc ? lang : undefined } as const;
  let input;
  switch (f.type) {
    case 'text': case 'plain': input = <input {...common} required={f.required} value={raw ?? ''} onChange={(e) => set(e.target.value)} />; break;
    case 'url': input = <input {...common} type="url" placeholder="https://" value={raw ?? ''} onChange={(e) => set(e.target.value)} />; break;
    case 'area': input = <textarea {...common} rows={3} value={raw ?? ''} onChange={(e) => set(e.target.value)} />; break;
    case 'long': input = <textarea {...common} rows={6} value={raw ?? ''} onChange={(e) => set(e.target.value)} />; break;
    case 'lines': input = <textarea {...common} rows={5} value={(raw ?? []).join('\n')} onChange={(e) => set(e.target.value.split('\n'))} />; break;
    case 'tags': input = <textarea {...common} rows={2} value={(raw ?? []).join(',')} onChange={(e) => set(e.target.value.split(','))} />; break;
    case 'number': input = <input {...common} type="number" value={raw ?? ''} onChange={(e) => set(e.target.value === '' ? null : Number(e.target.value))} />; break;
    case 'datetime': input = <input {...common} type="datetime-local" value={localInput(raw)} onChange={(e) => set(e.target.value ? new Date(e.target.value).toISOString() : null)} />; break;
    case 'select': input = <select {...common} value={raw ?? ''} onChange={(e) => set(e.target.value)}>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label ? t(o.label) : o.value}</option>)}</select>; break;
    case 'ref': case 'refs': input = <RefSelect field={f} value={raw} onChange={set} id={id} />; break;
    case 'media': input = <MediaField value={raw ? [raw] : []} onChange={(v) => set(v[0] ?? null)} />; break;
    case 'medias': input = <MediaField multiple value={raw ?? []} onChange={set} />; break;
    case 'rich': input = <Suspense fallback={<Loading rows={3} />}><RichText key={lang} value={raw ?? ''} onChange={set} labelId={`${id}-l`} /></Suspense>; break;
    case 'bool': input = null;
  }
  const label = t(f.label as StringKey);
  return (
    <div className="f">
      {f.type === 'bool'
        ? <label className="check"><input type="checkbox" checked={!!raw} aria-describedby={common['aria-describedby']} onChange={(e) => set(e.target.checked)} />{label}</label>
        : ['refs', 'media', 'medias', 'rich'].includes(f.type) ? <span className="f-label" id={`${id}-l`}>{label}{f.loc && <em>{lang.toUpperCase()}</em>}</span> : <label className="f-label" htmlFor={id}>{label}{f.loc && <em>{lang.toUpperCase()}</em>}</label>}
      {input}
      {error && <p className="f-error" id={`${id}-e`}>{error}</p>}
      {f.hint && <p className="f-hint" id={`${id}-h`}>{t(f.hint)}</p>}
    </div>
  );
}
