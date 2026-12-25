import { useEffect, useState, type FormEvent } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Mail, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { LANGS, type Lang } from '@butasoft/shared';
import { ApiError } from '@/services/api';
import { useAdmin } from '../context';
import type { Field } from '../resources';
import type { StringKey } from '../strings';
import { Failed, LangTabs, Loading, Modal, Pager, State, Status, when } from '../ui/bits';
import { FieldInput } from '../ui/FieldInput';
import { Thumb, type AdminMedia } from '../ui/MediaField';
import { Uploader } from '../ui/Uploader';
import { useLeaveGuard } from './ResourceForm';
import { useListState } from './ResourceList';

type Doc = Record<string, any>;
const TONE = { new: 'hot', read: 'warn', replied: 'good', archived: 'off', spam: 'off' } as const;

export function Dashboard() {
  const { t, api, user, lang } = useAdmin();
  const { data, isError, refetch } = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Doc>('/dashboard') });
  if (isError) return <Failed retry={refetch} />;
  if (!data) return <Loading />;
  const d = data.data, todo = Object.entries(d.checklist).filter(([, ok]) => !ok).map(([k]) => k);
  const goto = (k: string) => (k === 'realProjects' ? '/admin/projects' : k === 'translationsComplete' ? '/admin/services' : '/admin/settings');
  return (
    <>
      <div className="top"><h1>{t('hello', { x: user!.name.split(' ')[0]! })}</h1></div>
      <ul className="figures">
        {d.counts.newMessages !== null && <li data-hot={d.counts.newMessages > 0 || undefined}><Link to="/admin/messages?status=new"><strong>{d.counts.newMessages}</strong><span>{t('newMessages')}</span></Link></li>}
        {(['projects', 'services', 'posts'] as const).map((k) => <li key={k}><Link to={`/admin/${k}`}><strong>{d.counts[k].total}</strong><span>{t(k)}</span><small>{t('ofPublished', { n: d.counts[k].published })}</small></Link></li>)}
        <li><Link to="/admin/media"><strong>{d.counts.media}</strong><span>{t('media')}</span></Link></li>
      </ul>
      <div className="split">
        <section className="panel"><h2>{t('checklist')}</h2>{todo.length ? <><p className="f-hint">{t('checklistText')}</p><ul className="todo">{todo.map((k) => <li key={k}><Link to={goto(k)}>{t(`ck_${k}` as StringKey)}</Link></li>)}</ul></> : <p className="done"><Check size={18} aria-hidden="true" />{t('checklistDone')}</p>}</section>
        {d.counts.newMessages !== null && <section className="panel"><h2>{t('recent')}</h2>{d.recentMessages.length ? <ul className="recent">{d.recentMessages.map((m: Doc) => <li key={m._id}><Link to={`/admin/messages/${m._id}`}>{m.name}{m.company && `, ${m.company}`}</Link><Status on={TONE[m.status as 'new']}>{t(`st_${m.status}` as StringKey)}</Status><time>{when(m.createdAt, lang)}</time></li>)}</ul> : <p className="f-hint">{t('noMessagesText')}</p>}</section>}
      </div>
    </>
  );
}

export function Messages() {
  const { t, api, lang } = useAdmin();
  const { params, set, term, setTerm } = useListState();
  const { data, isError, refetch } = useQuery({ queryKey: ['messages', params.toString()], queryFn: () => api<Doc[]>(`/messages?${params}`), placeholderData: keepPreviousData });
  return (
    <>
      <div className="top"><h1>{t('messages')}</h1></div>
      <div className="bar">
        <input type="search" className="i" placeholder={t('search')} aria-label={t('search')} value={term} onChange={(e) => setTerm(e.target.value)} />
        <select className="i" aria-label={t('status')} value={params.get('status') ?? ''} onChange={(e) => set({ status: e.target.value })}><option value="">{t('status')}: {t('all')}</option>{Object.keys(TONE).map((s) => <option key={s} value={s}>{t(`st_${s}` as StringKey)}</option>)}</select>
        <select className="i" aria-label={t('sortBy')} value={params.get('sort') ?? ''} onChange={(e) => set({ sort: e.target.value })}><option value="">{t('sortBy')}: {t('received')}</option><option value="name">{t('sortBy')}: {t('name')}</option></select>
      </div>
      {isError ? <Failed retry={refetch} /> : !data ? <Loading /> : data.data.length === 0 ? <State title={t(params.size ? 'noMatch' : 'noMessages')} text={t(params.size ? 'noMatchText' : 'noMessagesText')} /> : (
        <div className="table"><table><thead><tr><th>{t('name')}</th><th>{t('service')}</th><th>{t('status')}</th><th>{t('received')}</th></tr></thead>
          <tbody>{data.data.map((m) => <tr key={m._id} data-new={m.status === 'new' || undefined}><td><Link to={m._id}>{m.name}</Link><small>{m.company || m.email}</small></td><td>{m.service?.title?.[lang] ?? ''}</td><td><Status on={TONE[m.status as 'new']}>{t(`st_${m.status}` as StringKey)}</Status></td><td className="num">{when(m.createdAt, lang)}</td></tr>)}</tbody></table></div>)}
      <Pager meta={data?.meta} onPage={(p) => set({ page: String(p) })} />
    </>
  );
}

export function MessageDetail() {
  const { id } = useParams();
  const { t, api, can, confirm, toast, fail, lang } = useAdmin();
  const client = useQueryClient();
  const navigate = useNavigate();
  const { data, isError, refetch } = useQuery({ queryKey: ['message', id], queryFn: () => api<Doc>(`/messages/${id}`) });
  const [notes, setNotes] = useState<string>();
  const m = data?.data;
  const patch = async (body: Doc, quiet = false) => {
    try { client.setQueryData(['message', id], await api(`/messages/${id}`, 'PATCH', body)); client.invalidateQueries({ queryKey: ['messages'] }); client.invalidateQueries({ queryKey: ['dashboard'] }); if (!quiet) toast(t('saved')); } catch (e) { fail(e); }
  };
  useEffect(() => { if (m?.status === 'new' && can('messages:write')) patch({ status: 'read' }, true); }, [m?._id]);
  if (isError) return <Failed retry={refetch} />;
  if (!m) return <Loading />;
  const remove = async () => {
    if (!(await confirm({ title: t('confirmDelete', { x: m.name }), text: t('confirmDeleteText'), action: t('remove'), danger: true }))) return;
    try { await api(`/messages/${id}`, 'DELETE'); toast(t('deleted')); client.invalidateQueries({ queryKey: ['messages'] }); navigate('/admin/messages'); } catch (e) { fail(e); }
  };
  const facts: [StringKey, React.ReactNode][] = [['email', <a href={`mailto:${m.email}`}>{m.email}</a>], ['company', m.company], ['service', m.service?.title?.[lang]], ['budget', m.budget], ['language', m.lang?.toUpperCase()], ['received', when(m.createdAt, lang)]];
  return (
    <>
      <div className="top"><div><Link className="back" to="/admin/messages"><ArrowLeft size={16} aria-hidden="true" />{t('back')}</Link><h1>{m.name}</h1></div>
        <div className="top-actions"><a className="b b-main" href={`mailto:${m.email}`} onClick={() => can('messages:write') && patch({ status: 'replied' }, true)}><Mail size={16} aria-hidden="true" />{t('reply')}</a>{can('messages:delete') && <button className="b" onClick={remove}><Trash2 size={16} aria-hidden="true" />{t('remove')}</button>}</div></div>
      <div className="form-grid">
        <section className="panel"><h2>{t('message')}</h2><p className="pre" lang={m.lang}>{m.message}</p></section>
        <section className="panel panel-side">
          <div className="f"><label className="f-label" htmlFor="ms">{t('status')}</label><select id="ms" className="i" value={m.status} disabled={!can('messages:write')} onChange={(e) => patch({ status: e.target.value })}>{Object.keys(TONE).map((s) => <option key={s} value={s}>{t(`st_${s}` as StringKey)}</option>)}</select></div>
          <dl className="facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{v}</dd></div>)}</dl>
          <div className="f"><label className="f-label" htmlFor="mn">{t('notes')}</label><textarea id="mn" className="i" rows={4} disabled={!can('messages:write')} value={notes ?? m.notes} onChange={(e) => setNotes(e.target.value)} /></div>
          {notes !== undefined && notes !== m.notes && <button className="b" onClick={() => patch({ notes })}>{t('save')}</button>}
        </section>
      </div>
    </>
  );
}

export function MediaLibrary() {
  const { t, api, can, confirm, toast, fail } = useAdmin();
  const client = useQueryClient();
  const { params, set, term, setTerm } = useListState();
  const { data, isError, refetch } = useQuery({ queryKey: ['media', params.toString()], queryFn: () => api<AdminMedia[]>(`/media?limit=24&${params}`), placeholderData: keepPreviousData });
  const [open, setOpen] = useState<AdminMedia | null>(null);
  const [lang, setLang] = useState<Lang>('az');
  const again = () => client.invalidateQueries({ queryKey: ['media'] });
  const save = async (e: FormEvent) => { e.preventDefault(); try { await api(`/media/${open!._id}`, 'PATCH', { name: open!.name, alt: open!.alt }); toast(t('saved')); setOpen(null); again(); } catch (x) { fail(x); } };
  const remove = async () => {
    if (!(await confirm({ title: t('confirmDelete', { x: open!.name }), text: t('confirmDeleteText'), action: t('remove'), danger: true }))) return;
    try { await api(`/media/${open!._id}`, 'DELETE'); toast(t('deleted')); setOpen(null); again(); } catch (x) { fail(x); }
  };
  return (
    <>
      <div className="top"><div><h1>{t('media')}</h1><p className="f-hint">{t('mediaHint')}</p></div><Uploader onDone={again} /></div>
      <div className="bar"><input type="search" className="i" placeholder={t('search')} aria-label={t('search')} value={term} onChange={(e) => setTerm(e.target.value)} /><select className="i" aria-label={t('type')} value={params.get('kind') ?? ''} onChange={(e) => set({ kind: e.target.value })}><option value="">{t('type')}: {t('all')}</option><option value="image">{t('images')}</option><option value="video">{t('videos')}</option></select></div>
      {isError ? <Failed retry={refetch} /> : !data ? <Loading /> : data.data.length === 0 ? <State title={t(params.size ? 'noMatch' : 'emptyTitle')} text={params.size ? t('noMatchText') : undefined} /> : <ul className="media-grid">{data.data.map((m) => <li key={m._id}><button onClick={() => setOpen(m)}><Thumb m={m} /><span>{m.name}</span></button></li>)}</ul>}
      <Pager meta={data?.meta} onPage={(p) => set({ page: String(p) })} />
      {open && <Modal title={open.name} onClose={() => setOpen(null)}><form className="media-edit" onSubmit={save}><Thumb m={open} /><div>
        <FieldInput field={{ name: 'name', type: 'plain', label: 'name', required: true }} values={open} lang={lang} onChange={(k, v) => setOpen({ ...open, [k]: v })} />
        <LangTabs value={lang} onChange={setLang} done={(l) => !!open.alt?.[l]} /><FieldInput field={{ name: 'alt', type: 'area', label: 'alt', hint: 'altHint', loc: true }} values={open} lang={lang} onChange={(k, v) => setOpen({ ...open, [k]: v })} />
        <div className="modal-end">{can('media:delete') && <button type="button" className="b b-danger" onClick={remove}>{t('remove')}</button>}{can('media:write') && <button className="b b-main">{t('save')}</button>}</div></div></form></Modal>}
    </>
  );
}

const bundles = import.meta.glob<{ default: Doc }>('../../i18n/locales/*.json');
const flatten = (o: Doc, p = ''): [string, string][] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flatten(v, `${p}${k}.`) : [[p + k, v as string]]));
async function originals() {
  const all = await Promise.all(LANGS.map(async (l) => [l, Object.fromEntries(flatten((await bundles[`../../i18n/locales/${l}.json`]!()).default))] as const));
  const keys = [...new Set(all.flatMap(([, b]) => Object.keys(b)))];
  return keys.map((key) => ({ key, values: Object.fromEntries(all.map(([l, b]) => [l, b[key] ?? ''])) as Record<Lang, string> }));
}
export function Translations() {
  const { t, api, can, toast, fail, lang: ui } = useAdmin();
  const client = useQueryClient();
  const base = useQuery({ queryKey: ['originals'], queryFn: originals, staleTime: Infinity });
  const { data, isError, refetch } = useQuery({ queryKey: ['translations'], queryFn: () => api<{ key: string; values: Record<Lang, string> }[]>('/translations') });
  const [q, setQ] = useState(''), [group, setGroup] = useState(''), [only, setOnly] = useState(false), [edit, setEdit] = useState<{ key: string; values: Record<Lang, string> } | null>(null);
  if (isError) return <Failed retry={refetch} />;
  if (!data || !base.data) return <Loading />;
  const over = Object.fromEntries(data.data.map((d) => [d.key, d.values]));
  const rows = base.data.map((r) => ({ key: r.key, original: r.values, changed: !!over[r.key], values: Object.fromEntries(LANGS.map((l) => [l, over[r.key]?.[l] || r.values[l]])) as Record<Lang, string> }));
  const groups = [...new Set(rows.map((r) => r.key.split('.')[0]!))];
  const needle = q.toLocaleLowerCase('az');
  const shown = rows.filter((r) => (!group || r.key.startsWith(`${group}.`)) && (!only || r.changed) && (!q || r.key.includes(q) || Object.values(r.values).some((v) => v.toLocaleLowerCase('az').includes(needle))));
  const current = edit && rows.find((r) => r.key === edit.key)!;
  const finish = (msg: StringKey) => { toast(t(msg)); setEdit(null); client.invalidateQueries({ queryKey: ['translations'] }); };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    // Only real changes are stored; the rest keeps following the bundled copy.
    const values = Object.fromEntries(LANGS.map((l) => [l, edit!.values[l] === current!.original[l] ? '' : edit!.values[l]]));
    try { if (Object.values(values).some(Boolean)) await api(`/translations/${edit!.key}`, 'PUT', { values }); else if (current!.changed) await api(`/translations/${edit!.key}`, 'DELETE'); finish('saved'); } catch (x) { fail(x); }
  };
  return (
    <>
      <div className="top"><div><h1>{t('translations')}</h1><p className="f-hint">{t('copyLead')}</p></div></div>
      <div className="bar"><input type="search" className="i" placeholder={t('search')} aria-label={t('search')} value={q} onChange={(e) => setQ(e.target.value)} /><select className="i" aria-label={t('category')} value={group} onChange={(e) => setGroup(e.target.value)}><option value="">{t('all')}</option>{groups.map((g) => <option key={g}>{g}</option>)}</select><label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />{t('changedOnly')}</label></div>
      {shown.length === 0 ? <State title={t('noMatch')} text={t('noMatchText')} /> : <ul className="copy">{shown.map((r) => <li key={r.key}><button onClick={() => setEdit({ key: r.key, values: { ...r.values } })}><code>{r.key}{r.changed && <em>{t('changed')}</em>}</code><span>{r.values[ui]}</span></button></li>)}</ul>}
      {edit && current && <Modal title={edit.key} onClose={() => setEdit(null)}><form className="stack" onSubmit={save}>
        {LANGS.map((l) => <div className="f" key={l}><label className="f-label" htmlFor={`c-${l}`}>{l.toUpperCase()}</label><textarea id={`c-${l}`} className="i" lang={l} rows={edit.values[l].length > 90 ? 4 : 2} required value={edit.values[l]} disabled={!can('translations:write')} onChange={(e) => setEdit({ ...edit, values: { ...edit.values, [l]: e.target.value } })} /></div>)}
        <div className="modal-end">{current.changed && can('translations:delete') && <button type="button" className="b" onClick={async () => { try { await api(`/translations/${edit.key}`, 'DELETE'); finish('saved'); } catch (x) { fail(x); } }}>{t('reset')}</button>}{can('translations:write') && <button className="b b-main">{t('save')}</button>}</div></form></Modal>}
    </>
  );
}

const PAGE_FIELDS: Field[] = [{ name: 'title', type: 'text', label: 'seoTitle', loc: true }, { name: 'description', type: 'area', label: 'seoDescription', loc: true }, { name: 'ogImage', type: 'media', label: 'ogImage' }];
export function Pages() {
  const { t, api, can, toast, fail } = useAdmin();
  const client = useQueryClient();
  const { data, isError, refetch } = useQuery({ queryKey: ['pages'], queryFn: () => api<Doc[]>('/pages') });
  const [open, setOpen] = useState<Doc | null>(null), [lang, setLang] = useState<Lang>('az');
  if (isError) return <Failed retry={refetch} />;
  if (!data) return <Loading />;
  const save = async (e: FormEvent) => { e.preventDefault(); const { title, description, body, ogImage, key } = open!; try { await api(`/pages/${key}`, 'PATCH', { title, description, ogImage: ogImage?._id ?? null, ...(key === 'privacy' && { body }) }); toast(t('saved')); setOpen(null); client.invalidateQueries({ queryKey: ['pages'] }); } catch (x) { fail(x); } };
  return (
    <>
      <div className="top"><h1>{t('pages')}</h1></div>
      <div className="table"><table><thead><tr><th>{t('page')}</th><th>{t('seoTitle')}</th><th>{t('languages')}</th></tr></thead><tbody>{data.data.map((p) => <tr key={p.key}><td><button className="b b-text" onClick={() => setOpen(p)}>{p.key}</button></td><td>{p.title.az}</td><td><span className="dots">{LANGS.map((l) => <span key={l} data-on={(p.title[l] && p.description[l]) || undefined}>{l.toUpperCase()}</span>)}</span></td></tr>)}</tbody></table></div>
      {open && <Modal title={open.key} onClose={() => setOpen(null)}><form className="stack" onSubmit={save}><LangTabs value={lang} onChange={setLang} done={(l) => !!open.title[l] && !!open.description[l]} />
        {[...PAGE_FIELDS, ...(open.key === 'privacy' ? [{ name: 'body', type: 'rich', label: 'body', loc: true } as Field] : [])].map((f) => <FieldInput key={f.name} field={f} values={open} lang={lang} onChange={(k, v) => setOpen({ ...open, [k]: v })} />)}
        {can('pages:write') && <div className="modal-end"><button className="b b-main">{t('save')}</button></div>}</form></Modal>}
    </>
  );
}

const SETTINGS: Field[] = [
  { name: 'companyName', type: 'plain', label: 'companyName', required: true }, { name: 'legalName', type: 'plain', label: 'legalName' }, { name: 'email', type: 'plain', label: 'email' }, { name: 'phone', type: 'plain', label: 'phone' },
  { name: 'address', type: 'area', label: 'address', loc: true }, { name: 'workingHours', type: 'text', label: 'workingHours', loc: true },
];
export function SiteSettings() {
  const { t, api, can, toast, fail, fieldError } = useAdmin();
  const client = useQueryClient();
  const { data, isError, refetch } = useQuery({ queryKey: ['settings'], queryFn: () => api<Doc>('/settings') });
  const [v, setV] = useState<Doc | null>(null), [social, setSocial] = useState(''), [lang, setLang] = useState<Lang>('az'), [errors, setErrors] = useState<Record<string, string>>({}), [dirty, setDirty] = useState(false);
  useEffect(() => { if (data && !dirty) { setV(data.data); setSocial(data.data.social.map((s: Doc) => `${s.label} ${s.url}`).join('\n')); } }, [data]);
  useLeaveGuard(dirty);
  if (isError) return <Failed retry={refetch} />;
  if (!v) return <Loading />;
  const change = (k: string, x: unknown) => { setV({ ...v, [k]: x }); setDirty(true); };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const links = social.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.lastIndexOf(' '); return { label: l.slice(0, i).trim(), url: l.slice(i + 1) }; });
    const pick = ({ companyName, legalName, email, phone, address, workingHours, notificationEmail }: Doc) => ({ companyName, legalName, email, phone, address, workingHours, notificationEmail });
    try { const r = await api<Doc>('/settings', 'PATCH', { ...pick(v), social: links, ogImage: v.ogImage?._id ?? null }); setV(r.data); setDirty(false); setErrors({}); toast(t('saved')); client.setQueryData(['settings'], r); client.invalidateQueries({ queryKey: ['dashboard'] }); }
    catch (x) { fail(x); if (x instanceof ApiError) setErrors(x.fields ?? {}); }
  };
  const input = (f: Field) => <FieldInput key={f.name} field={f} values={v} lang={lang} onChange={change} error={fieldError(errors[f.name] ?? errors[`${f.name}.${lang}`])} />;
  const socialError = Object.keys(errors).some((k) => k.startsWith('social'));
  return (
    <form className="form" onSubmit={save}>
      <div className="top top-sticky"><h1>{t('settings')}</h1>{can('settings:write') && <button className="b b-main" disabled={!dirty}>{t('save')}</button>}</div>
      <fieldset className="form-grid" disabled={!can('settings:write')}>
        <div className="panel"><LangTabs value={lang} onChange={setLang} />{SETTINGS.map(input)}</div>
        <div className="panel panel-side">
          <div className="f"><label className="f-label" htmlFor="soc">{t('social')}</label><textarea id="soc" className="i" rows={4} value={social} placeholder="LinkedIn https://" aria-invalid={socialError || undefined} onChange={(e) => { setSocial(e.target.value); setDirty(true); }} />{socialError && <p className="f-error">{fieldError('invalid')}</p>}<p className="f-hint">{t('socialHint')}</p></div>
          {input({ name: 'notificationEmail', type: 'plain', label: 'notificationEmail', hint: 'notificationHint' })}{input({ name: 'ogImage', type: 'media', label: 'ogImage' })}
        </div>
      </fieldset>
    </form>
  );
}

export function Users() {
  const { t, api, can, confirm, toast, fail, fieldError, user, lang } = useAdmin();
  const client = useQueryClient();
  const { params, set, term, setTerm } = useListState();
  const { data, isError, refetch } = useQuery({ queryKey: ['users', params.toString()], queryFn: () => api<Doc[]>(`/users?${params}`), placeholderData: keepPreviousData });
  const roles = useQuery({ queryKey: ['roles'], queryFn: () => api<{ roles: Doc[] }>('/roles'), enabled: can('roles:read') });
  const [open, setOpen] = useState<Doc | null>(null), [errors, setErrors] = useState<Record<string, string>>({});
  const list = roles.data?.data.roles ?? [];
  const done = (m: StringKey) => { toast(t(m)); setOpen(null); client.invalidateQueries({ queryKey: ['users'] }); };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const { _id, name, email, role, active, password } = open!;
    try { await api(_id ? `/users/${_id}` : '/users', _id ? 'PATCH' : 'POST', { name, email, role, active, password: password ?? '' }); done(_id ? 'saved' : 'created'); } catch (x) { fail(x); setErrors(x instanceof ApiError ? (x.fields ?? {}) : {}); }
  };
  const remove = async () => {
    if (!(await confirm({ title: t('confirmDelete', { x: open!.name }), text: t('confirmDeleteText'), action: t('remove'), danger: true }))) return;
    try { await api(`/users/${open!._id}`, 'DELETE'); done('deleted'); } catch (x) { fail(x); }
  };
  const field = (k: string, label: StringKey, props: React.InputHTMLAttributes<HTMLInputElement>, hint?: StringKey) => <div className="f"><label className="f-label" htmlFor={`u-${k}`}>{t(label)}</label><input id={`u-${k}`} className="i" value={open![k] ?? ''} aria-invalid={errors[k] ? true : undefined} onChange={(e) => setOpen({ ...open!, [k]: e.target.value })} {...props} />{errors[k] && <p className="f-error">{fieldError(errors[k])}</p>}{hint && <p className="f-hint">{t(hint)}</p>}</div>;
  return (
    <>
      <div className="top"><h1>{t('users')}</h1>{can('users:write') && <button className="b b-main" onClick={() => { setErrors({}); setOpen({ role: 'editor', active: true }); }}><Plus size={16} aria-hidden="true" />{t('add')}</button>}</div>
      <div className="bar"><input type="search" className="i" placeholder={t('search')} aria-label={t('search')} value={term} onChange={(e) => setTerm(e.target.value)} /><select className="i" aria-label={t('role')} value={params.get('role') ?? ''} onChange={(e) => set({ role: e.target.value })}><option value="">{t('role')}: {t('all')}</option>{list.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</select></div>
      {isError ? <Failed retry={refetch} /> : !data ? <Loading /> : data.data.length === 0 ? <State title={t('noMatch')} text={t('noMatchText')} /> : <div className="table"><table><thead><tr><th>{t('name')}</th><th>{t('role')}</th><th>{t('status')}</th><th>{t('lastLogin')}</th></tr></thead><tbody>{data.data.map((u) => <tr key={u._id}><td><button className="b b-text" onClick={() => { setErrors({}); setOpen({ ...u }); }}>{u.name}</button><small>{u.email}</small></td><td>{list.find((r) => r.key === u.role)?.name ?? u.role}</td><td><Status on={u.active ? 'good' : 'off'}>{t(u.active ? 'active' : 'inactive')}</Status></td><td className="num">{when(u.lastLoginAt, lang) || t('never')}</td></tr>)}</tbody></table></div>}
      <Pager meta={data?.meta} onPage={(p) => set({ page: String(p) })} />
      {open && <Modal title={open._id ? open.name || t('edit') : t('add')} onClose={() => setOpen(null)}><form className="stack" onSubmit={save}>
        {field('name', 'name', { required: true })}{field('email', 'email', { type: 'email', required: true })}{field('password', open._id ? 'newPassword' : 'password', { type: 'password', minLength: 12, required: !open._id, autoComplete: 'new-password' }, open._id ? 'passwordKeep' : 'passwordHint')}
        <div className="f"><label className="f-label" htmlFor="u-role">{t('role')}</label><select id="u-role" className="i" value={open.role} onChange={(e) => setOpen({ ...open, role: e.target.value })}>{list.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</select></div>
        <label className="check"><input type="checkbox" checked={open.active} onChange={(e) => setOpen({ ...open, active: e.target.checked })} />{t('active')}</label>
        <div className="modal-end">{open._id && open._id !== user!.id && can('users:delete') && <button type="button" className="b b-danger" onClick={remove}>{t('remove')}</button>}{can('users:write') && <button className="b b-main">{t('save')}</button>}</div></form></Modal>}
    </>
  );
}

export function Roles() {
  const { t, api, can, toast, fail } = useAdmin();
  const client = useQueryClient();
  const { data, isError, refetch } = useQuery({ queryKey: ['roles'], queryFn: () => api<{ roles: Doc[]; permissions: string[] }>('/roles') });
  if (isError) return <Failed retry={refetch} />;
  if (!data) return <Loading />;
  const { roles, permissions } = data.data;
  const name = (p: string) => { if (p === 'content:publish') return t('content:publish'); const [r, a] = p.split(':'); return `${r === 'categories' ? t('category') : t(r as StringKey)}: ${t(a as StringKey).toLocaleLowerCase()}`; };
  const toggle = async (r: Doc, p: string, on: boolean) => { try { await api(`/roles/${r._id}`, 'PATCH', { permissions: on ? [...r.permissions, p] : r.permissions.filter((x: string) => x !== p) }); toast(t('saved')); await client.invalidateQueries({ queryKey: ['roles'] }); } catch (x) { fail(x); } };
  return (
    <>
      <div className="top"><div><h1>{t('roles')}</h1><p className="f-hint">{t('rolesLead')}</p></div></div>
      <div className="table"><table className="matrix"><thead><tr><th>{t('permission')}</th>{roles.map((r) => <th key={r.key}>{r.name}</th>)}</tr></thead><tbody>{permissions.map((p) => <tr key={p}><th scope="row">{name(p)}</th>{roles.map((r) => { const all = r.permissions.includes('*'); return <td key={r.key}><input type="checkbox" aria-label={`${r.name}, ${name(p)}`} checked={all || r.permissions.includes(p)} disabled={all || !can('roles:write')} onChange={(e) => toggle(r, p, e.target.checked)} /></td>; })}</tr>)}</tbody></table></div>
    </>
  );
}

export function Account() {
  const { t, user, changePassword, toast, fail, fieldError } = useAdmin();
  const [v, setV] = useState({ current: '', next: '' }), [errors, setErrors] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false);
  const save = async (e: FormEvent) => { e.preventDefault(); setBusy(true); try { await changePassword(v.current, v.next); toast(t('passwordChanged')); setV({ current: '', next: '' }); setErrors({}); } catch (x) { fail(x); setErrors(x instanceof ApiError ? (x.fields ?? {}) : {}); } setBusy(false); };
  return (
    <>
      <div className="top"><div><h1>{t('account')}</h1><p className="f-hint">{user!.email}, {user!.roleName}</p></div></div>
      <form className="panel panel-narrow" onSubmit={save}><h2>{t('changePassword')}</h2><input className="sr" tabIndex={-1} aria-hidden="true" autoComplete="username" readOnly value={user!.email} />
        <div className="f"><label className="f-label" htmlFor="p1">{t('currentPassword')}</label><input id="p1" className="i" type="password" required autoComplete="current-password" value={v.current} aria-invalid={errors.current ? true : undefined} onChange={(e) => setV({ ...v, current: e.target.value })} />{errors.current && <p className="f-error">{fieldError(errors.current)}</p>}</div>
        <div className="f"><label className="f-label" htmlFor="p2">{t('newPassword')}</label><input id="p2" className="i" type="password" required minLength={12} autoComplete="new-password" value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} /><p className="f-hint">{t('passwordHint')}</p></div>
        <button className="b b-main" disabled={busy}>{t('changePassword')}</button></form>
    </>
  );
}
