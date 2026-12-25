import { useState, type KeyboardEvent } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, FilePlus2, FolderPlus, RefreshCw, Upload } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { LANGS } from '@butasoft/shared';
import { ApiError } from '@/services/api';
import { useAdmin } from '../context';
import type { StringKey } from '../strings';
import { Failed, Loading, LocaleDots, Status, when } from '../ui/bits';
import { TONE } from './screens';

type Text = string | Record<string, string>;
interface Item { _id: string; type: string; title: Text; status: string; locales: string[]; updatedAt: string; publishedAt?: string }
interface Day { date: string; count: number }
interface Message { _id: string; name: string; company?: string; email: string; createdAt: string; status: keyof typeof TONE }
interface Stats {
  messages: null | { total: number; previous: number; replied: number; unread: number; daily: Day[]; byStatus: Record<string, number>; byService: { title: Record<string, string> | null; count: number }[]; recent: Message[] };
  counts: Record<string, { total: number; published: number }>;
  drafts: Item[]; scheduled: Item[]; untranslated: Item[]; activity: Item[];
  media: null | { files: number; bytes: number }; checklist: Record<string, boolean>; mail: null | { smtp: boolean; recipient: boolean };
}
const RANGES = ['7', '30', '84'] as const;
const STATUSES = Object.keys(TONE) as Message['status'][];
const short = (iso: string) => iso.split('-').slice(1).reverse().join('.');

export function Dashboard() {
  const { t, api, user, lang, can, confirm, toast, fail } = useAdmin();
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const range = RANGES.find((r) => r === params.get('days')) ?? '30';
  const { data, isError, refetch, isFetching, isPlaceholderData, dataUpdatedAt } = useQuery({
    queryKey: ['dashboard', range], queryFn: () => api<Stats>(`/dashboard?days=${range}`),
    placeholderData: keepPreviousData, refetchOnMount: 'always', refetchInterval: 60_000,
  });
  const [busy, setBusy] = useState('');
  if (!data) return isError ? <Failed retry={refetch} /> : <Loading />;

  const d = data.data, m = d.messages;
  const name = (x: Text) => (typeof x === 'string' ? x : x?.[lang] || x?.az) || t('untitled');
  const all = Object.values(d.counts), published = all.reduce((n, c) => n + c.published, 0), total = all.reduce((n, c) => n + c.total, 0);
  const todo = Object.entries(d.checklist).filter(([, ok]) => !ok).map(([k]) => k);
  const run = async (id: string, work: () => Promise<unknown>, done: StringKey) => {
    setBusy(id);
    try { await work(); toast(t(done)); } catch (e) { if (done === 'publishedMsg' && e instanceof ApiError && e.status === 422) toast(t('publishMissing'), true); else fail(e); }
    await client.invalidateQueries();
    setBusy('');
  };
  const publish = async (x: Item) => {
    if (await confirm({ title: t('publishAsk', { x: name(x.title) }), text: t('publishAskText'), action: t('publish') })) run(x._id, () => api(`/${x.type}/${x._id}`, 'PATCH', { status: 'published' }), 'publishedMsg');
  };
  const link = (x: Item) => <span><Link to={`/admin/${x.type}/${x._id}`}>{name(x.title)}</Link><small>{t(x.type as StringKey)}</small></span>;
  const change = m ? m.total - m.previous : 0;
  const most = m ? Math.max(1, ...m.byService.map((x) => x.count)) : 1;

  return (
    <>
      <div className="top">
        <h1>{t('hello', { x: user!.name.split(' ')[0]! })}</h1>
        <div className="top-actions">
          {can('media:write') && <Link className="b" to="/admin/media"><Upload size={16} aria-hidden="true" />{t('upload')}</Link>}
          {can('projects:write') && <Link className="b" to="/admin/projects/new"><FolderPlus size={16} aria-hidden="true" />{t('newProject')}</Link>}
          {can('posts:write') && <Link className="b b-main" to="/admin/posts/new"><FilePlus2 size={16} aria-hidden="true" />{t('newPost')}</Link>}
        </div>
      </div>
      <div className="dash-bar">
        {m && <div className="tabs" role="group" aria-label={t('period')}>{RANGES.map((r) => <button key={r} type="button" aria-pressed={r === range} onClick={() => setParams(r === '30' ? {} : { days: r }, { replace: true })}>{t(`d${r}`)}</button>)}</div>}
        <button className="b" disabled={isFetching} onClick={() => refetch()}><RefreshCw size={16} aria-hidden="true" />{t('refresh')}</button>
        <span>{isError ? t('loadError') : t('refreshedAt', { x: new Date(dataUpdatedAt).toLocaleTimeString('en-GB') })}</span>
      </div>

      <div className="dash" data-stale={isPlaceholderData || undefined}>
        <ul className="figures full">
          {m && <>
            <li data-hot={m.unread > 0 || undefined}><Link to="/admin/messages?status=new"><span>{t('unread')}</span><strong>{m.unread}</strong><small>{t(m.unread ? 'unreadSome' : 'unreadNone')}</small></Link></li>
            <li><Link to="/admin/messages"><span>{t('messages')}</span><strong>{m.total}</strong><small>{change === 0 ? t('vsSame') : t(change > 0 ? 'vsMore' : 'vsLess', { n: Math.abs(change) })}</small></Link></li>
            <li><Link to="/admin/messages?status=replied"><span>{t('replyRate')}</span><strong>{m.total ? `${Math.round((m.replied / m.total) * 100)}%` : '0%'}</strong><small>{t('replyRateHint', { a: m.replied, b: m.total })}</small></Link></li>
          </>}
          <li><div><span>{t('onSite')}</span><strong>{published}</strong><small>{t('onSiteHint', { n: total })}</small></div></li>
          <li><div><span>{t('drafts')}</span><strong>{total - published}</strong><small>{t('draftsHint')}</small></div></li>
        </ul>

        {m && <section className="panel panel-chart wide"><Chart daily={m.daily} weekly={range === '84'} /></section>}
        {m && (
          <section className="panel">
            <h2>{t('byService')}</h2>
            {m.byService.length ? <ul className="bars">{m.byService.map((x, i) => <li key={i}><span>{x.title ? name(x.title) : t('noService')}</span><b>{x.count}</b><i style={{ width: `${(x.count / most) * 100}%` }} /></li>)}</ul> : <p className="f-hint">{t('chartEmpty')}</p>}
            <h2>{t('byStatus')}</h2>
            <ul className="rows">{STATUSES.map((s) => <li key={s}><Status on={TONE[s]}><Link to={`/admin/messages?status=${s}`}>{t(`st_${s}`)}</Link></Status><b>{m.byStatus[s] ?? 0}</b></li>)}</ul>
          </section>
        )}

        {m && (
          <section className="panel wide">
            <div className="panel-top"><h2>{t('recent')}</h2><Link to="/admin/messages">{t('allMessages')}</Link></div>
            {m.recent.length ? (
              <ul className="rows">{m.recent.map((x) => (
                <li key={x._id}>
                  <span><Link to={`/admin/messages/${x._id}`}>{x.name}</Link><small>{x.company || x.email}</small></span>
                  <time dateTime={x.createdAt}>{when(x.createdAt, lang)}</time>
                  {can('messages:write')
                    ? <select className="i" aria-label={t('statusOf', { x: x.name })} value={x.status} disabled={busy === x._id} onChange={(e) => { const status = e.target.value; run(x._id, () => api(`/messages/${x._id}`, 'PATCH', { status }), 'saved'); }}>{STATUSES.map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}</select>
                    : <Status on={TONE[x.status]}>{t(`st_${x.status}`)}</Status>}
                </li>))}
              </ul>) : <p className="f-hint">{t('noMessagesText')}</p>}
          </section>
        )}
        {(todo.length > 0 || d.mail || d.media) && (
          <section className="panel">
            {Object.keys(d.checklist).length > 0 && <><h2>{t('checklist')}</h2>{todo.length ? <ul className="todo">{todo.map((k) => <li key={k}><Link to={k === 'realProjects' ? '/admin/projects' : '/admin/settings'}>{t(`ck_${k}` as StringKey)}</Link></li>)}</ul> : <p className="done"><Check size={18} aria-hidden="true" />{t('checklistDone')}</p>}</>}
            {(d.mail || d.media) && <><h2>{t('system')}</h2><dl className="facts">
              {d.mail && <div><dt>{t('sysMail')}</dt><dd><Status on={d.mail.smtp && d.mail.recipient ? 'good' : 'warn'}>{!d.mail.smtp ? t('sysMailNoSmtp') : !d.mail.recipient ? <Link to="/admin/settings">{t('sysMailNoTo')}</Link> : t('sysMailOn')}</Status></dd></div>}
              {d.media && <div><dt>{t('sysMedia')}</dt><dd>{t('sysMediaText', { n: d.media.files, x: (d.media.bytes / 1_048_576).toFixed(1) })}</dd></div>}
            </dl></>}
          </section>
        )}

        <section className="panel half">
          <h2>{t('drafts')}</h2>
          {d.drafts.length ? <ul className="rows">{d.drafts.map((x) => <li key={x._id}>{link(x)}{can('content:publish') && can(`${x.type}:write`) && <button className="b" disabled={busy === x._id} aria-label={`${t('publish')}: ${name(x.title)}`} onClick={() => publish(x)}>{t('publish')}</button>}</li>)}</ul> : <p className="f-hint">{t('draftsNone')}</p>}
          {d.scheduled.length > 0 && <><h2>{t('scheduledTitle')}</h2><ul className="rows">{d.scheduled.map((x) => <li key={x._id}>{link(x)}<time dateTime={x.publishedAt}>{when(x.publishedAt, lang)}</time></li>)}</ul></>}
        </section>
        <section className="panel half">
          <h2>{t('untranslated')}</h2>
          {d.untranslated.length ? <ul className="rows">{d.untranslated.map((x) => <li key={x._id}>{link(x)}<LocaleDots locales={x.locales.filter((l) => (LANGS as string[]).includes(l))} /></li>)}</ul> : <p className="done"><Check size={18} aria-hidden="true" />{t('untranslatedNone')}</p>}
        </section>
        <section className={`panel ${m ? 'half' : 'full'}`}>
          <h2>{t('activity')}</h2>
          <ul className="rows">{d.activity.map((x) => <li key={x._id}>{link(x)}<time dateTime={x.updatedAt}>{when(x.updatedAt, lang)}</time></li>)}</ul>
        </section>
      </div>
    </>
  );
}

/** Columns with one tooltip, driven by the pointer or the arrow keys. The same numbers are in the table below it. */
function Chart({ daily, weekly }: { daily: Day[]; weekly: boolean }) {
  const { t } = useAdmin();
  const [on, setOn] = useState(-1);
  const points = weekly
    ? Array.from({ length: daily.length / 7 }, (_, i) => { const w = daily.slice(i * 7, i * 7 + 7); return { label: `${short(w[0]!.date)} – ${short(w[6]!.date)}`, count: w.reduce((n, x) => n + x.count, 0) }; })
    : daily.map((x) => ({ label: short(x.date), count: x.count }));
  const peak = Math.max(...points.map((p) => p.count));
  // An even top keeps the middle gridline a whole number.
  const step = peak <= 10 ? 2 : peak <= 50 ? 10 : 10 ** Math.floor(Math.log10(peak)), top = Math.max(2, Math.ceil(peak / step) * step);
  const active = points[on], title = t(weekly ? 'perWeek' : 'perDay');
  const key = (e: KeyboardEvent) => {
    const to = { ArrowLeft: Math.max(0, (on < 0 ? points.length : on) - 1), ArrowRight: Math.min(points.length - 1, on + 1), Home: 0, End: points.length - 1, Escape: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); setOn(to);
  };
  return (
    <>
      <div><h2>{title}</h2><p className="f-hint">{t('chartHint')}</p></div>
      <div className="chart">
        <div className="chart-y" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <div className="chart-plot" role="slider" tabIndex={0} aria-label={title} aria-valuemin={0} aria-valuemax={points.length - 1} aria-valuenow={on < 0 ? points.length - 1 : on} aria-valuetext={(({ label, count }) => `${label}: ${t('nMessages', { n: count })}`)(active ?? points.at(-1)!)}
          onKeyDown={key} onFocus={(e) => { if (e.target.matches(':focus-visible')) setOn(points.length - 1); }} onBlur={() => setOn(-1)} onPointerLeave={() => setOn(-1)}>
          {points.map((p, i) => <span key={i} data-on={i === on || undefined} onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)}><i style={{ height: `${(p.count / top) * 100}%` }} /></span>)}
          {peak === 0 && <p className="chart-none">{t('chartEmpty')}</p>}
          {active && <div className="chart-tip" style={{ left: `clamp(4rem, ${((on + 0.5) / points.length) * 100}%, 100% - 4rem)` }}><strong>{t('nMessages', { n: active.count })}</strong>{active.label}</div>}
        </div>
        <div className="chart-x" aria-hidden="true"><span>{points[0]!.label}</span><span>{points[Math.floor((points.length - 1) / 2)]!.label}</span><span>{points.at(-1)!.label}</span></div>
      </div>
      <details className="chart-table"><summary>{t('showTable')}</summary><div className="table" tabIndex={0} role="region" aria-label={title}><table><thead><tr><th>{t('date')}</th><th>{t('count')}</th></tr></thead><tbody>{points.map((p) => <tr key={p.label}><td>{p.label}</td><td className="num">{p.count}</td></tr>)}</tbody></table></div></details>
    </>
  );
}
