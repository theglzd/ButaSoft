import { useTranslation } from 'react-i18next';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Button } from '@/components/Button';
import { PostRow, PostTile, ProjectTile } from '@/components/cards';
import { Approach } from '@/sections/Approach';
import { Closing } from '@/sections/Closing';
import { Loom } from '@/sections/Loom';
import { Process } from '@/sections/Process';
import { ServiceGrid } from '@/sections/ServiceGrid';
import { paths, useLoaded } from '@/services/api';
import type { PageContent, PostCard, ProjectCard, ServiceCard, Testimonial } from '@/services/types';

export default function Home() {
  const { t } = useTranslation();
  const { lang, to } = useSite();
  const page = useLoaded<PageContent>(paths.page(lang, 'home'));
  const services = useLoaded<ServiceCard[]>(paths.services(lang)) ?? [];
  const projects = useLoaded<ProjectCard[]>(paths.featured(lang)) ?? [];
  const posts = useLoaded<PostCard[]>(paths.posts(lang, { limit: 3 })) ?? [];
  const testimonials = useLoaded<Testimonial[]>(paths.testimonials(lang)) ?? [];
  return (
    <>
      <Head page="home" title={page?.title ?? 'ButaSoft'} description={page?.description} image={page?.ogImage} />
      <Loom />
      {services.length > 0 && (
        <section className="wrap section">
          <div className="head-split"><h2>{t('homeServices.title')}</h2><div><p className="lead">{t('homeServices.lead')}</p><Button to={to('services')} variant="text">{t('common.allServices')}</Button></div></div>
          <ServiceGrid services={services.filter((s) => s.featured)} />
        </section>
      )}
      {projects.length > 0 && (
        <section className="wrap section">
          <div className="head-split"><h2>{t('homeProjects.title')}</h2><div>{projects.some((p) => p.isDemo) && <p className="note">{t('homeProjects.note')}</p>}<Button to={to('projects')} variant="text">{t('common.allProjects')}</Button></div></div>
          <div className="work">{projects.map((p, i) => <ProjectTile key={p._id} project={p} className={`work-${i + 1}`} />)}</div>
        </section>
      )}
      <Approach />
      <Process />
      {testimonials.length > 0 && (
        <section className="wrap section">
          <h2>{t('testimonials.title')}</h2>
          <ul className="quotes">{testimonials.map((q) => <li key={q._id}><figure><blockquote>{q.quote}</blockquote><figcaption>{q.author}<span>{[q.role, q.company].filter(Boolean).join(', ')}</span></figcaption></figure></li>)}</ul>
        </section>
      )}
      {posts.length > 0 && (
        <section className="wrap section">
          <div className="head-split"><h2>{t('homeInsights.title')}</h2><Button to={to('insights')} variant="text">{t('common.allInsights')}</Button></div>
          <div className="latest"><PostTile post={posts[0]!} index={2} /><div>{posts.slice(1).map((p, i) => <PostRow key={p._id} post={p} index={i} />)}</div></div>
        </section>
      )}
      <Closing />
    </>
  );
}
