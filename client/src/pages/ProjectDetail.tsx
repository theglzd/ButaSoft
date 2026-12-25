import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Button } from '@/components/Button';
import { Cover } from '@/components/Cover';
import { paths, useLoaded } from '@/services/api';
import type { Project } from '@/services/types';
import { reveal } from '@/utils/reveal';

const Paragraphs = ({ text }: { text: string }) => <>{text.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</>;

export default function ProjectDetail() {
  const { t } = useTranslation();
  const { lang, to, siteUrl } = useSite();
  const { slug } = useParams();
  const p = useLoaded<Project>(paths.project(lang, slug!));
  if (!p) return null;
  const crumbs = [{ name: t('common.home'), path: to('home') }, { name: t('projects.title'), path: to('projects') }, { name: p.title }];
  const facts: [string, React.ReactNode][] = [
    [t('projects.client'), p.client], [t('projects.year'), p.year], [t('projects.category'), p.category?.name],
    [t('projects.services'), p.services.length > 0 && <ul>{p.services.map((s) => <li key={s._id}><Link to={to('services', s.slug)} viewTransition>{s.title}</Link></li>)}</ul>],
    [t('projects.technologies'), p.technologies.join(', ')],
  ];
  return (
    <>
      <Head page="projects" slug={p.slug} alternates={p.alternates} title={p.seoTitle || p.title} description={p.seoDescription || p.summary} image={p.cover} type="article" crumbs={crumbs}
        schema={[{ '@type': 'CreativeWork', name: p.title, description: p.summary, url: siteUrl + to('projects', p.slug), creator: { '@id': `${siteUrl}/#organization` }, inLanguage: lang }]} />
      <article>
        <header className="wrap case-head"><Breadcrumbs items={crumbs} /><h1>{p.title}</h1><p className="lead">{p.summary}</p></header>
        <div className="wrap case-cover"><Cover media={p.cover} seed={p._id} mock={p.illustration} index={p.order} cols={18} rows={8} sizes="100vw" priority /></div>
        <div className="wrap case-body">
          <aside className="case-facts">
            {p.isDemo && <p className="note">{t('projects.demoNote')}</p>}
            <dl>{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {p.url && <a className="btn btn-line" href={p.url} target="_blank" rel="noopener noreferrer"><i className="btn-knot" aria-hidden="true" /><span>{t('projects.visit')}<span className="sr"> ({t('common.newTab')})</span></span></a>}
          </aside>
          <div className="case-text">
            <div className="case-lede"><Paragraphs text={p.description} /></div>
            {p.challenge && <section><h2>{t('projects.challenge')}</h2><Paragraphs text={p.challenge} /></section>}
            {p.solution && <section><h2>{t('projects.solution')}</h2><Paragraphs text={p.solution} /></section>}
            {p.results && <section><h2>{t('projects.results')}</h2><Paragraphs text={p.results} /></section>}
          </div>
        </div>
        {p.gallery.length > 0 && <section className="wrap section"><h2>{t('projects.gallery')}</h2><div className="case-gallery">{p.gallery.map((g) => <div key={g._id} ref={reveal} data-reveal="weave"><Cover media={g} seed={g._id} /></div>)}</div></section>}
      </article>
      {p.next && (
        <nav className="next" aria-label={t('projects.next')}>
          <div className="wrap"><div><p>{t('projects.next')}</p><Link className="stretch" to={to('projects', p.next.slug)} viewTransition>{p.next.title}</Link></div>
            <Cover media={p.next.cover} seed={p.next._id} mock={p.next.illustration} index={p.next.order} cols={10} rows={6} /></div>
        </nav>
      )}
      <div className="wrap after"><Button to={to('contact')}>{t('cta.talk')}</Button></div>
    </>
  );
}
