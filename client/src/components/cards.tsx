import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useSite } from '@/app/site';
import type { PostCard, ProjectCard } from '@/services/types';
import { formatDate } from '@/utils/format';
import { reveal } from '@/utils/reveal';
import { Cover } from './Cover';

export function ProjectTile({ project: p, heading: H = 'h3', className = '' }: { project: ProjectCard; heading?: 'h2' | 'h3'; className?: string }) {
  const { t } = useTranslation();
  const { to } = useSite();
  return (
    <article className={`project ${className}`}>
      <div ref={reveal} data-reveal="weave"><Cover media={p.cover} seed={p._id} mock={p.illustration} index={p.order} cols={10} rows={7} /></div>
      <div className="project-text">
        <p className="meta">{p.category?.name}{p.isDemo && <span className="tag">{t('common.demo')}</span>}</p>
        <H><Link className="stretch" to={to('projects', p.slug)} viewTransition>{p.title}</Link></H>
        <p>{p.summary}</p>
      </div>
    </article>
  );
}

/** An article as an upright card, for places where a few stand side by side. */
export function PostTile({ post: p, index, heading: H = 'h3' }: { post: PostCard; index: number; heading?: 'h2' | 'h3' }) {
  const { t } = useTranslation();
  const { to, lang } = useSite();
  return (
    <article className="post-tile">
      <Cover media={p.cover} seed={p._id} index={index + 1} cols={10} rows={5} sizes="(max-width: 900px) 100vw, 33vw" />
      <div>
        <p className="meta">{p.category?.name && <span>{p.category.name}</span>}<time dateTime={p.publishedAt}>{formatDate(p.publishedAt, lang)}</time></p>
        <H><Link className="stretch" to={to('insights', p.slug)} viewTransition>{p.title}</Link></H>
        <p>{p.excerpt}</p>
        <p className="post-time">{t('common.minutes', { count: p.readingTime })}</p>
      </div>
    </article>
  );
}

export function PostRow({ post: p, index, heading: H = 'h3' }: { post: PostCard; index: number; heading?: 'h2' | 'h3' }) {
  const { t } = useTranslation();
  const { to, lang } = useSite();
  return (
    <article className="post-row">
      <Cover media={p.cover} seed={p._id} index={index + 1} cols={4} rows={4} sizes="160px" />
      <div>
        <p className="meta">{p.category?.name && <span>{p.category.name}</span>}<time dateTime={p.publishedAt}>{formatDate(p.publishedAt, lang)}</time><span>{t('common.minutes', { count: p.readingTime })}</span></p>
        <H><Link className="stretch" to={to('insights', p.slug)} viewTransition>{p.title}</Link></H>
        <p>{p.excerpt}</p>
      </div>
    </article>
  );
}
