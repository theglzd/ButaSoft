import { useTranslation } from 'react-i18next';
import { useRouteError } from 'react-router';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Button } from '@/components/Button';
import { TileBoard } from '@/components/TileBoard';

export function RouteError({ bare }: { bare?: boolean }) {
  const { t } = useTranslation();
  const { to } = useSite();
  const missing = (useRouteError() as { status?: number } | undefined)?.status === 404;
  const k = missing ? 'notFound' : 'crash';
  const body = (
    <section className="wrap oops">
      <Head title={t(`errors.${k}Title`)} noindex />
      <div><h1>{t(`errors.${k}Title`)}</h1><p className="lead">{t(`errors.${k}Text`)}</p>
        <div className="actions">{!missing && <Button onClick={() => location.reload()}>{t('errors.retry')}</Button>}<Button to={to('home')} variant={missing ? 'solid' : 'line'}>{t('errors.goHome')}</Button></div></div>
      <TileBoard seed={missing ? '404' : '500'} size={6} />
    </section>
  );
  return bare ? <main id="main">{body}</main> : body;
}
