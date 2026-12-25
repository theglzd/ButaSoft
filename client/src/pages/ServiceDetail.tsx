import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Head } from '@/app/head';
import { useBootstrap, useSite } from '@/app/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Button } from '@/components/Button';
import { ProjectTile } from '@/components/cards';
import { TileBoard } from '@/components/TileBoard';
import { paths, useLoaded } from '@/services/api';
import type { Service } from '@/services/types';

export default function ServiceDetail() {
  const { t } = useTranslation();
  const { lang, to, siteUrl } = useSite();
  const { slug } = useParams();
  const s = useLoaded<Service>(paths.service(lang, slug!));
  const { services } = useBootstrap();
  if (!s) return null;
  const crumbs = [{ name: t('common.home'), path: to('home') }, { name: t('services.title'), path: to('services') }, { name: s.title }];
  const at = services.findIndex((x) => x._id === s._id);
  const others = [1, 2, 3].map((n) => services[(at + n) % services.length]).filter((x, i, a) => x && x._id !== s._id && a.indexOf(x) === i);
  return (
    <>
      <Head page="services" slug={s.slug} alternates={s.alternates} title={s.seoTitle || s.title} description={s.seoDescription || s.summary} crumbs={crumbs}
        schema={[{ '@type': 'Service', name: s.title, description: s.summary, url: siteUrl + to('services', s.slug), provider: { '@id': `${siteUrl}/#organization` } }]} />
      <header className="wrap service-head">
        <Breadcrumbs items={crumbs} />
        <h1>{s.title}</h1>
        <p className="lead">{s.summary}</p>
        <Button to={`${to('contact')}?service=${s._id}`}>{t('services.ask')}</Button>
        <TileBoard seed={s.slug} size={6} />
      </header>
      <section className="wrap service-body">
        <div className="service-intro"><p>{s.intro}</p></div>
        {s.value && <div className="service-value"><h2>{t('services.value')}</h2><p>{s.value}</p></div>}
        {s.capabilities.length > 0 && <div className="service-can"><h2>{t('services.capabilities')}</h2><ul className="knots">{s.capabilities.map((c) => <li key={c}>{c}</li>)}</ul></div>}
        {s.useCases.length > 0 && <div className="service-when"><h2>{t('services.useCases')}</h2><ul className="knots">{s.useCases.map((c) => <li key={c}>{c}</li>)}</ul></div>}
        {s.technologies.length > 0 && <div className="service-tech"><h2>{t('services.technologies')}</h2><ul className="tags">{s.technologies.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      </section>
      {s.projects.length > 0 && <section className="wrap section"><h2>{t('services.related')}</h2><div className="pair">{s.projects.map((p) => <ProjectTile key={p._id} project={p} />)}</div></section>}
      {others.length > 0 && <nav className="wrap section others" aria-labelledby="others"><h2 id="others">{t('services.others')}</h2><ul>{others.map((o) => <li key={o!._id}><Link to={to('services', o!.slug)} viewTransition>{o!.title}</Link></li>)}</ul></nav>}
    </>
  );
}
