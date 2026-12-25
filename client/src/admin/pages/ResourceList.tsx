import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { useAdmin } from '../context';
import { adminResources } from '../resources';
import { Failed, Loading, LocaleDots, Pager, State, Status, when } from '../ui/bits';

/** Search, filters, sorting and page live in the URL, so a view can be bookmarked and Back works. */
export function useListState() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [term, setTerm] = useState(q);
  const set = (next: Record<string, string>) => setParams((p) => { const n = new URLSearchParams(p); if (!('page' in next)) n.delete('page'); for (const [k, v] of Object.entries(next)) if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });
  useEffect(() => { if (term === q) return; const id = setTimeout(() => set({ q: term }), 300); return () => clearTimeout(id); });
  return { params, set, term, setTerm, clear: () => { setTerm(''); setParams({}, { replace: true }); } };
}

export function ResourceList({ name }: { name: string }) {
  const r = adminResources[name]!;
  const { t, api, can, confirm, toast, fail, lang } = useAdmin();
  const client = useQueryClient();
  const { params, set, term, setTerm, clear } = useListState();
  const { data, isError, refetch } = useQuery({ queryKey: [name, 'list', params.toString()], queryFn: () => api<any[]>(`/${name}?${params}`), placeholderData: keepPreviousData });
  const cats = useQuery({ queryKey: [r.categoryFrom, 'options'], queryFn: () => api<any[]>(`/${r.categoryFrom}?limit=100`), enabled: !!r.categoryFrom && can('categories:read') });
  const title = (d: any) => (r.titleLoc ? d[r.titleField]?.[lang] || d[r.titleField]?.az : d[r.titleField]) || t('untitled');
  const remove = async (d: any) => {
    if (!(await confirm({ title: t('confirmDelete', { x: title(d) }), text: t('confirmDeleteText'), action: t('remove'), danger: true }))) return;
    try { await api(`/${name}/${d._id}`, 'DELETE'); toast(t('deleted')); client.invalidateQueries(); } catch (e) { fail(e); }
  };
  const filtered = ['q', 'status', 'category', 'featured', 'location'].some((k) => params.get(k));
  return (
    <>
      <div className="top"><h1>{t(r.key)}</h1>{can(`${r.permission}:write`) && <Link className="b b-main" to="new"><Plus size={16} aria-hidden="true" />{t('add')}</Link>}</div>
      <div className="bar">
        <input type="search" className="i" placeholder={t('search')} aria-label={t('search')} value={term} onChange={(e) => setTerm(e.target.value)} />
        {r.publishable && <select className="i" aria-label={t('status')} value={params.get('status') ?? ''} onChange={(e) => set({ status: e.target.value })}><option value="">{t('status')}: {t('all')}</option><option value="published">{t('published')}</option><option value="draft">{t('draft')}</option></select>}
        {r.categoryFrom && <select className="i" aria-label={t('category')} value={params.get('category') ?? ''} onChange={(e) => set({ category: e.target.value })}><option value="">{t('category')}: {t('all')}</option>{cats.data?.data.map((c) => <option key={c._id} value={c._id}>{c.name[lang] || c.name.az}</option>)}</select>}
        {name === 'navigation' && <select className="i" aria-label={t('location')} value={params.get('location') ?? ''} onChange={(e) => set({ location: e.target.value })}><option value="">{t('location')}: {t('all')}</option><option value="header">{t('header')}</option><option value="footer">{t('footer')}</option></select>}
        <select className="i" aria-label={t('sortBy')} value={params.get('sort') ?? ''} onChange={(e) => set({ sort: e.target.value })}>{r.sorts.map(([v, l]) => <option key={v} value={v}>{t('sortBy')}: {t(l)}</option>)}</select>
      </div>
      {isError ? <Failed retry={refetch} /> : !data ? <Loading /> : data.data.length === 0
        ? (filtered ? <State title={t('noMatch')} text={t('noMatchText')}><button className="b" onClick={clear}>{t('clear')}</button></State> : <State title={t('emptyTitle')} text={t('emptyText')} />)
        : (
          <div className="table"><table>
            <thead><tr><th>{t(r.titleLoc ? (r.titleField as 'title') : 'name')}</th>{name === 'navigation' && <th>{t('location')}</th>}{r.publishable && <th>{t('status')}</th>}{r.complete && <th>{t('languages')}</th>}<th>{t('updated')}</th><th><span className="sr">{t('actions')}</span></th></tr></thead>
            <tbody>{data.data.map((d) => (
              <tr key={d._id}>
                <td><Link to={d._id}>{title(d)}</Link>{d.isDemo && <small>{t('isDemo')}</small>}{d.category?.name && <small>{d.category.name[lang] || d.category.name.az}</small>}</td>
                {name === 'navigation' && <td>{t(d.location as 'header')}</td>}
                {r.publishable && <td><Status on={d.status === 'published' ? 'good' : 'off'}>{t(d.status as 'draft')}</Status></td>}
                {r.complete && <td><LocaleDots locales={d.locales} /></td>}
                <td className="num">{when(d.updatedAt, lang)}</td>
                <td className="end">{can(`${r.permission}:delete`) && <button className="b b-icon" aria-label={`${t('remove')}: ${title(d)}`} onClick={() => remove(d)}><Trash2 size={16} /></button>}</td>
              </tr>))}</tbody>
          </table></div>)}
      <Pager meta={data?.meta} onPage={(p) => set({ page: String(p) })} />
    </>
  );
}
