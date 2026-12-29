import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { LANG_LOCALE } from '@butasoft/shared';
import { useSite } from '@/app/site';
import { request } from '@/services/api';

const ITEMS = ['online', 'today', 'week', 'month', 'year'] as const;
type Stats = Record<(typeof ITEMS)[number], number>;
const REPORT_MS = 2 * 60_000;

/** Reports the visit and shows the totals. Pages are cached on the server, so the numbers are filled in by the browser. */
export function VisitStats() {
  const { t } = useTranslation();
  const { lang } = useSite();
  const { pathname } = useLocation();
  const [stats, setStats] = useState<Stats>();
  useEffect(() => {
    let last = 0;
    const report = () => {
      if (document.hidden || Date.now() - last < REPORT_MS - 1000) return;
      // The first report names the page; later ones only say the visitor is still here.
      const view = last ? undefined : { path: pathname, referrer: document.referrer };
      last = Date.now();
      request<Stats>('/public/visits', { method: 'POST', ...(view && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(view) }) }).then((r) => setStats(r.data), () => {}); // the page works without the numbers
    };
    report();
    const timer = setInterval(report, REPORT_MS);
    document.addEventListener('visibilitychange', report);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', report); };
  }, [pathname]);
  const format = new Intl.NumberFormat(LANG_LOCALE[lang]);
  return (
    <section className="wrap visits" aria-labelledby="visits-title">
      <h2 id="visits-title">{t('footer.visits.title')}</h2>
      <dl>{ITEMS.map((k) => <div key={k} data-live={k === 'online' || undefined}><dt>{t(`footer.visits.${k}`)}</dt><dd>{stats ? format.format(stats[k]) : '–'}</dd></div>)}</dl>
    </section>
  );
}
