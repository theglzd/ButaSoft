import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useAdmin } from '../context';
import type { StringKey } from '../strings';
import { Chart, type Day } from '../ui/Chart';
import { Failed, Loading, Pager, State, when } from '../ui/bits';
import { useListState } from './ResourceList';

interface Total { key: string; count: number }
interface Report { totals: Record<'online' | 'today' | 'week' | 'month' | 'year', number>; daily: Day[]; countries: Total[]; devices: Total[]; sources: Total[]; pages: Total[] }
interface View { _id: string; at: string; ip: string; path: string; country: string; device: string; browser: string; system: string; source: string }
const RANGES = ['7', '30', '84'] as const;
const DEVICES = ['desktop', 'mobile', 'tablet'] as const;
const TOTALS = [['online', 'vOnline'], ['today', 'vToday'], ['week', 'vWeek'], ['month', 'vMonth'], ['year', 'vYear']] as const;

function useNames() {
  const { t, lang } = useAdmin();
  // Some browsers have no Azerbaijani country names; Turkish is the closest they do have.
  const regions = new Intl.DisplayNames(lang === 'az' ? ['az', 'tr'] : ['en'], { type: 'region' });
  return {
    country: (code: string) => { try { return code ? (regions.of(code) ?? code) : t('unknown'); } catch { return code; } },
    device: (d: string) => ((DEVICES as readonly string[]).includes(d) ? t(`dev_${d}` as StringKey) : t('unknown')),
  };
}

export function Visits() {
  const { t, api, user } = useAdmin();
  const names = useNames();
  const [params, setParams] = useSearchParams();
  const range = RANGES.find((r) => r === params.get('days')) ?? '30';
  const { data, isError, refetch, isFetching, isPlaceholderData } = useQuery({ queryKey: ['visits', range], queryFn: () => api<Report>(`/visits?days=${range}`), placeholderData: keepPreviousData, refetchOnMount: 'always', refetchInterval: 60_000 });
  if (!data) return isError ? <Failed retry={refetch} /> : <Loading />;
  const d = data.data;
  const pick = (days: string) => setParams((p) => { p.set('days', days); return p; }, { replace: true });
  return (
    <>
      <div className="top"><div><h1>{t('visits')}</h1><p className="f-hint">{t('visitsLead')}</p></div></div>
      <ul className="figures visit-figures">{TOTALS.map(([k, label]) => <li key={k}><div><span>{t(label)}</span><strong>{d.totals[k].toLocaleString('en-GB')}</strong></div></li>)}</ul>
      <div className="dash-bar">
        <div className="tabs" role="group" aria-label={t('period')}>{RANGES.map((r) => <button key={r} type="button" aria-pressed={r === range} onClick={() => pick(r)}>{t(`d${r}`)}</button>)}</div>
        <button className="b" disabled={isFetching} onClick={() => refetch()}><RefreshCw size={16} aria-hidden="true" />{t('refresh')}</button>
        {isError && <span>{t('loadError')}</span>}
      </div>
      <div className="dash" data-stale={isPlaceholderData || undefined}>
        <section className="panel panel-chart wide"><Chart daily={d.daily} weekly={range === '84'} text={{ day: 'visitsPerDay', week: 'visitsPerWeek', hint: 'visitsHint', empty: 'visitsEmpty', count: 'nVisits' }} /></section>
        <Bars title="byCountry" items={d.countries} name={names.country} />
        <Bars title="byPage" hint="byPageHint" items={d.pages} name={(p) => p} />
        <Bars title="bySource" items={d.sources} name={(s) => s || t('direct')} />
        <Bars title="byDevice" items={d.devices} name={names.device} />
      </div>
      {user!.role === 'super_admin' && <Log />}
    </>
  );
}

function Bars({ title, hint, items, name }: { title: StringKey; hint?: StringKey; items: Total[]; name: (key: string) => string }) {
  const { t } = useAdmin();
  const most = Math.max(1, ...items.map((x) => x.count));
  return (
    <section className="panel">
      <div><h2>{t(title)}</h2>{hint && <p className="f-hint">{t(hint)}</p>}</div>
      {items.length ? <ul className="bars">{items.map((x) => <li key={x.key}><span>{name(x.key)}</span><b>{x.count}</b><i style={{ width: `${(x.count / most) * 100}%` }} /></li>)}</ul> : <p className="f-hint">{t('visitsEmpty')}</p>}
    </section>
  );
}

/** Addresses, for Super Admins only. The server checks this too. */
function Log() {
  const { t, api, lang } = useAdmin();
  const names = useNames();
  const { params, set, term, setTerm } = useListState();
  const query = new URLSearchParams([...params].filter(([k]) => k !== 'days')).toString();
  const { data, isError, refetch } = useQuery({ queryKey: ['visit-log', query], queryFn: () => api<View[]>(`/visits/log?${query}`), placeholderData: keepPreviousData, refetchOnMount: 'always' });
  return (
    <section className="visit-log">
      <div className="top"><div><h2>{t('visitLog')}</h2><p className="f-hint">{t('visitLogHint')}</p></div></div>
      <div className="bar">
        <input type="search" className="i" placeholder={t('visitSearch')} aria-label={t('visitSearch')} value={term} onChange={(e) => setTerm(e.target.value)} />
        <select className="i" aria-label={t('device')} value={params.get('device') ?? ''} onChange={(e) => set({ device: e.target.value })}><option value="">{t('device')}: {t('all')}</option>{DEVICES.map((x) => <option key={x} value={x}>{names.device(x)}</option>)}</select>
      </div>
      {isError ? <Failed retry={refetch} /> : !data ? <Loading /> : data.data.length === 0 ? <State title={t(query ? 'noMatch' : 'visitsEmpty')} text={query ? t('noMatchText') : undefined} /> : (
        <div className="table" tabIndex={0} role="region" aria-label={t('visitLog')}><table><thead><tr><th>{t('ipAddress')}</th><th>{t('date')}</th><th>{t('page')}</th><th>{t('device')}</th><th>{t('bySource')}</th></tr></thead>
          <tbody>{data.data.map((v) => (
            <tr key={v._id}>
              <td><button className="b b-text" title={t('onlyThisIp')} onClick={() => setTerm(v.ip)}>{v.ip}</button><small>{names.country(v.country)}</small></td>
              <td className="num">{when(v.at, lang)}</td><td>{v.path}</td>
              <td>{names.device(v.device)}<small>{[v.browser, v.system].filter(Boolean).join(', ')}</small></td><td>{v.source || t('direct')}</td>
            </tr>))}</tbody></table></div>)}
      <Pager meta={data?.meta} onPage={(p) => set({ page: String(p) })} />
    </section>
  );
}
