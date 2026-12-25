import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router';
import { buildPath, LANGS, type Lang } from '@butasoft/shared';
import { ApiError } from '@/services/api';
import { useAdmin } from '../context';
import { adminResources, type Field } from '../resources';
import { Failed, LangTabs, Loading, Status } from '../ui/bits';
import { FieldInput } from '../ui/FieldInput';

type Values = Record<string, any>;
const idOf = (v: any) => (v && typeof v === 'object' ? v._id : (v ?? null));

/** References arrive populated for display and go back as ids. */
const load = (fields: Field[], doc: Values): Values => Object.fromEntries(fields.map((f) => [f.name, f.type === 'ref' ? idOf(doc[f.name]) : f.type === 'refs' ? (doc[f.name] ?? []).map(idOf) : doc[f.name]]));
const clean = (list: string[] = []) => list.map((s) => s.trim()).filter(Boolean);
function dump(fields: Field[], v: Values): Values {
  const out: Values = {};
  for (const f of fields) {
    const x = v[f.name];
    if (x === undefined) continue;
    if (f.type === 'media') out[f.name] = idOf(x);
    else if (f.type === 'medias') out[f.name] = x.map(idOf);
    else if (f.type === 'tags') out[f.name] = clean(x);
    else if (f.type === 'lines') out[f.name] = Object.fromEntries(LANGS.map((l) => [l, clean(x?.[l])]));
    else if (f.type === 'number' && x === null && f.name !== 'year') out[f.name] = 0;
    else out[f.name] = x;
  }
  return out;
}

export function useLeaveGuard(dirty: boolean) {
  const { confirm, t } = useAdmin();
  const blocker = useBlocker(({ currentLocation: a, nextLocation: b }) => dirty && a.pathname !== b.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    confirm({ title: t('leaveTitle'), text: t('leaveText'), action: t('leave'), cancel: t('stay'), danger: true }).then((ok) => (ok ? blocker.proceed() : blocker.reset()));
  }, [blocker.state]);
  useEffect(() => {
    if (!dirty) return;
    const on = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', on);
    return () => removeEventListener('beforeunload', on);
  }, [dirty]);
}

export function ResourceForm({ name }: { name: string }) {
  const r = adminResources[name]!;
  const { id } = useParams();
  const isNew = id === 'new';
  const { t, api, can, toast, fail, fieldError } = useAdmin();
  const client = useQueryClient();
  const navigate = useNavigate();
  const fields = useMemo(() => [...r.main, ...r.side], [r]);
  const { data, isError, refetch } = useQuery({ queryKey: [name, id], queryFn: () => api<Values>(`/${name}/${id}`), enabled: !isNew, staleTime: 0 });
  const [values, setValues] = useState<Values | null>(isNew ? { ...r.defaults } : null);
  const [status, setStatus] = useState('draft');
  const [lang, setLang] = useState<Lang>('az');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState('');

  useEffect(() => { if (data && !dirty) { setValues(load(fields, data.data)); setStatus(data.data.status ?? 'draft'); } }, [data]);
  useLeaveGuard(dirty && !target);
  // Leaving waits a render, so the guard has already stood down.
  useEffect(() => { if (target) { navigate(target, { replace: true }); setTarget(''); } }, [target]);

  if (isError) return <Failed retry={refetch} />;
  if (!values) return <Loading />;
  const change = (k: string, v: unknown) => { setValues({ ...values, [k]: v }); setDirty(true); if (Object.keys(errors).length) setErrors({}); };
  const full = (l: Lang) => (r.complete ?? [r.titleField]).every((f) => String(values[f]?.[l] ?? '').trim());
  const err = (f: Field) => fieldError(errors[f.loc ? `${f.name}.${lang}` : f.name] ?? errors[f.name]);

  const save = async (next = status) => {
    setBusy(true);
    try {
      const body = { ...dump(fields, values), ...(r.publishable && { status: next }) };
      const res = await api<Values>(isNew ? `/${name}` : `/${name}/${id}`, isNew ? 'POST' : 'PATCH', body);
      toast(t(next !== status ? (next === 'published' ? 'publishedMsg' : 'unpublishedMsg') : isNew ? 'created' : 'saved'));
      setValues(load(fields, res.data)); setStatus(res.data.status ?? 'draft'); setErrors({}); setDirty(false);
      client.setQueryData([name, res.data._id], res);
      client.invalidateQueries({ predicate: (q) => q.queryKey[1] !== res.data._id });
      if (isNew) setTarget(`/admin/${name}/${res.data._id}`);
    } catch (e) {
      fail(e);
      if (e instanceof ApiError && e.fields) {
        setErrors(e.fields);
        const l = Object.keys(e.fields).map((k) => k.split('.')[1]).find((x) => (LANGS as string[]).includes(x ?? '')) as Lang | undefined;
        if (l) setLang(l);
      }
    }
    setBusy(false);
  };
  const locked = !can(`${r.permission}:write`) || (r.publishable && status === 'published' && !can('content:publish'));
  const heading = (r.titleLoc ? values[r.titleField]?.az : values[r.titleField]) || t(isNew ? 'add' : 'untitled');
  const slug = values.slug?.[lang];
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="top top-sticky">
        <div><Link className="back" to={`/admin/${name}`}><ArrowLeft size={16} aria-hidden="true" />{t('back')}</Link><h1>{heading}</h1></div>
        <div className="top-actions">
          {r.publishable && <Status on={status === 'published' ? 'good' : 'off'}>{t(status as 'draft')}</Status>}
          {r.page && status === 'published' && slug && full(lang) && <a className="b" href={buildPath(r.page, lang, slug)} target="_blank" rel="noopener"><ExternalLink size={16} aria-hidden="true" />{t('view')}</a>}
          {!locked && r.publishable && can('content:publish') && <button type="button" className="b" disabled={busy} onClick={() => save(status === 'published' ? 'draft' : 'published')}>{t(status === 'published' ? 'unpublish' : 'publish')}</button>}
          {!locked && <button className="b b-main" disabled={busy || (!dirty && !isNew)}>{t(busy ? 'saving' : 'save')}</button>}
        </div>
      </div>
      <fieldset className="form-grid" disabled={locked}>
        <div className="panel"><LangTabs value={lang} onChange={setLang} done={full} />{r.main.map((f) => <FieldInput key={f.name} field={f} values={values} lang={lang} onChange={change} error={err(f)} />)}</div>
        <div className="panel panel-side">{r.side.map((f) => <FieldInput key={f.name} field={f} values={values} lang={lang} onChange={change} error={err(f)} />)}</div>
      </fieldset>
    </form>
  );
}
