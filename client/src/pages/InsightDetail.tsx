import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PostRow } from '@/components/cards';
import { Cover } from '@/components/Cover';
import { paths, useLoaded } from '@/services/api';
import type { Post } from '@/services/types';
import { formatDate } from '@/utils/format';

export default function InsightDetail() {
  const { t } = useTranslation();
  const { lang, to, siteUrl } = useSite();
  const { slug } = useParams();
  const p = useLoaded<Post>(paths.post(lang, slug!));
  if (!p) return null;
  const crumbs = [{ name: t('common.home'), path: to('home') }, { name: t('insights.title'), path: to('insights') }, { name: p.title }];
  const org = { '@id': `${siteUrl}/#organization` };
  return (
    <>
      <Head page="insights" slug={p.slug} alternates={p.alternates} title={p.seoTitle || p.title} description={p.seoDescription || p.excerpt} image={p.cover} type="article" crumbs={crumbs}
        schema={[{ '@type': 'BlogPosting', headline: p.title, description: p.excerpt, datePublished: p.publishedAt, dateModified: p.updatedAt, inLanguage: lang, mainEntityOfPage: siteUrl + to('insights', p.slug), author: p.authorName ? { '@type': 'Person', name: p.authorName } : org, publisher: org, ...(p.cover && { image: siteUrl + p.cover.url }) }]} />
      <article>
        <header className="wrap article-head">
          <Breadcrumbs items={crumbs} /><h1>{p.title}</h1><p className="lead">{p.excerpt}</p>
          <p className="meta">{p.authorName && <span>{p.authorName}</span>}{p.category && <span>{p.category.name}</span>}<time dateTime={p.publishedAt}>{formatDate(p.publishedAt, lang)}</time><span>{t('common.minutes', { count: p.readingTime })}</span></p>
        </header>
        <div className="wrap article-cover"><Cover media={p.cover} seed={p._id} index={3} cols={20} rows={4} sizes="100vw" priority /></div>
        {/* Sanitised on the server against a fixed list of tags before it is stored. */}
        <div className="wrap"><div className="prose" dangerouslySetInnerHTML={{ __html: p.body }} /></div>
      </article>
      {p.related.length > 0 && <section className="wrap section"><h2>{t('insights.related')}</h2><div className="post-list">{p.related.map((r, i) => <PostRow key={r._id} post={r} index={i + 1} />)}</div></section>}
    </>
  );
}
