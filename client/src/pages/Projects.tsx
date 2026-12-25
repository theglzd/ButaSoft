import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { ProjectTile } from '@/components/cards';
import { FilterBar } from '@/components/FilterBar';
import { Closing } from '@/sections/Closing';
import { paths, useLoaded } from '@/services/api';
import type { Category, PageContent, ProjectCard } from '@/services/types';

export default function Projects() {
  const { t } = useTranslation();
  const { lang, to } = useSite();
  const [params, setParams] = useSearchParams();
  const page = useLoaded<PageContent>(paths.page(lang, 'projects'));
  const all = useLoaded<ProjectCard[]>(paths.projects(lang)) ?? [];
  const categories = useLoaded<Category[]>(paths.projectCategories(lang)) ?? [];
  const current = params.get('category') ?? '';
  const shown = current ? all.filter((p) => p.category?.slug === current) : all;
  return (
    <>
      <Head page="projects" title={page?.title ?? ''} description={page?.description} image={page?.ogImage} crumbs={[{ name: t('common.home'), path: to('home') }, { name: page?.title ?? '' }]} />
      <header className="wrap page-head"><h1>{t('projects.title')}</h1><p className="lead">{t('projects.lead')}</p></header>
      <section className="wrap section-tight">
        <FilterBar label={t('projects.filter')} all={t('projects.all')} items={categories} current={current} onChange={(c) => setParams(c ? { category: c } : {}, { preventScrollReset: true, replace: true })} />
        {shown.length === 0 && <p className="empty">{t('projects.empty')}</p>}
        <div className="gallery">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => <m.div key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><ProjectTile project={p} heading="h2" /></m.div>)}
          </AnimatePresence>
        </div>
      </section>
      <Closing />
    </>
  );
}
