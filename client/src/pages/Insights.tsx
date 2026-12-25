import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Button } from '@/components/Button';
import { PostRow } from '@/components/cards';
import { Cover } from '@/components/Cover';
import { FilterBar } from '@/components/FilterBar';
import { paths, useApi, useLoaded } from '@/services/api';
import type { Category, PageContent, PostCard } from '@/services/types';
import { formatDate } from '@/utils/format';

const STEP = 9;
export default function Insights() {
  const { t } = useTranslation();
  const { lang, to } = useSite();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '', q = params.get('q') ?? '';
  const [limit, setLimit] = useState(STEP);
  const [term, setTerm] = useState(q);
  const page = useLoaded<PageContent>(paths.page(lang, 'insights'));
  const categories = useLoaded<Category[]>(paths.postCategories(lang)) ?? [];
  const { data, isError } = useApi<PostCard[]>(paths.posts(lang, { category, q, limit }), true);
  const posts = data?.data ?? [], total = data?.meta?.total ?? 0;

  const update = (next: Record<string, string>) => {
    const all = Object.fromEntries(Object.entries({ category, q, ...next }).filter(([, v]) => v));
    setLimit(STEP);
    setParams(all, { preventScrollReset: true, replace: true });
  };
  useEffect(() => {
    if (term.trim() === q) return;
    const id = setTimeout(() => update({ q: term.trim() }), 350);
    return () => clearTimeout(id);
  });
  const lead = !category && !q ? posts.find((p) => p.featured) : undefined;
  return (
    <>
      <Head page="insights" title={page?.title ?? ''} description={page?.description} image={page?.ogImage} noindex={!!(category || q)} crumbs={[{ name: t('common.home'), path: to('home') }, { name: page?.title ?? '' }]} />
      <header className="wrap page-head"><h1>{t('insights.title')}</h1><p className="lead">{t('insights.lead')}</p></header>
      <section className="wrap section-tight">
        <div className="insight-tools">
          <FilterBar label={t('insights.filter')} all={t('insights.all')} items={categories} current={category} onChange={(c) => update({ category: c })} />
          <form role="search" onSubmit={(e) => { e.preventDefault(); update({ q: term.trim() }); }}><Search size={18} aria-hidden="true" /><input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder={t('insights.search')} aria-label={t('insights.searchLabel')} maxLength={80} /></form>
        </div>
        <p className="sr" role="status">{t('insights.results', { count: total })}</p>
        {lead && (
          <article className="insight-lead">
            <Cover media={lead.cover} seed={lead._id} index={3} cols={10} rows={7} priority />
            <div><p className="meta"><span>{t('insights.featured')}</span><time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt, lang)}</time><span>{t('common.minutes', { count: lead.readingTime })}</span></p>
              <h2><Link className="stretch" to={to('insights', lead.slug)} viewTransition>{lead.title}</Link></h2><p>{lead.excerpt}</p></div>
          </article>
        )}
        <div className="post-list">{posts.filter((p) => p !== lead).map((p, i) => <PostRow key={p._id} post={p} index={i} heading="h2" />)}</div>
        {posts.length === 0 && (data || isError) && <div className="empty"><p>{t(isError ? 'errors.crashText' : 'insights.empty')}</p>{(q || category) && <Button variant="line" onClick={() => { setTerm(''); update({ q: '', category: '' }); }}>{t('insights.clear')}</Button>}</div>}
        {total > posts.length && <div className="after"><Button variant="line" onClick={() => setLimit(limit + STEP)}>{t('insights.more')}</Button></div>}
      </section>
    </>
  );
}
