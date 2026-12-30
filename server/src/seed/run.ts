import { ILLUSTRATIONS, LANGS, type Lang } from '@butasoft/shared';
import type { Model } from 'mongoose';
import * as M from '../models/index.js';
import { prepare, resources } from '../services/resources.js';
import { ensureRoles } from './baseline.js';
import { navigation, pages, privacyBody } from './pages.js';
import { postCategories, posts } from './posts.js';
import { projectCategories, projects } from './projects.js';
import { serviceTitles, services } from './services.js';

const pick = <T, R>(copy: Record<Lang, T>, fn: (c: T) => R) => Object.fromEntries(LANGS.map((l) => [l, fn(copy[l])])) as Record<Lang, R>;

async function insert(resource: string, data: object) {
  const def = resources[resource]!;
  const doc = new def.model(data);
  prepare(def, doc);
  return doc.save();
}

/** Fills each collection only when it is empty, so running it again never overwrites edited content. */
export async function seed(log: (line: string) => void = () => {}) {
  await ensureRoles();
  const empty = async (m: Model<any>, name: string) => {
    const free = (await m.estimatedDocumentCount()) === 0;
    log(`${name}: ${free ? 'seeding' : 'already has content, skipped'}`);
    return free;
  };

  if (await empty(M.SiteSettings, 'settings')) await M.SiteSettings.create({ _id: 'site' });
  if (await empty(M.Page, 'pages'))
    await M.Page.insertMany(Object.entries(pages).map(([key, c]) => ({ key, title: pick(c, (x) => x[0]), description: pick(c, (x) => x[1]), ...(key === 'privacy' && { body: privacyBody }) })));
  if (await empty(M.NavigationItem, 'navigation')) await M.NavigationItem.insertMany(navigation.map((n, order) => ({ ...n, type: 'page', order })));

  if (await empty(M.Service, 'services'))
    for (const [order, s] of services.entries())
      await insert('services', {
        title: pick(s.copy, (c) => c[0]), seoTitle: serviceTitles[order], summary: pick(s.copy, (c) => c[1]), intro: pick(s.copy, (c) => c[2]), value: pick(s.copy, (c) => c[3]),
        capabilities: pick(s.copy, (c) => c[4]), useCases: pick(s.copy, (c) => c[5]), technologies: s.tech, featured: !!s.featured, status: 'published', order,
      });

  if (await empty(M.Project, 'projects')) {
    if ((await M.ProjectCategory.countDocuments()) === 0) for (const [order, name] of Object.values(projectCategories).entries()) await insert('project-categories', { name, order });
    const cats = await M.ProjectCategory.find().lean();
    const all = await M.Service.find().sort({ order: 1 }).select('_id').lean();
    for (const [order, p] of projects.entries())
      await insert('projects', {
        title: pick(p.copy, (c) => c[0]), summary: pick(p.copy, (c) => c[1]), description: pick(p.copy, (c) => c[2]), challenge: pick(p.copy, (c) => c[3]), solution: pick(p.copy, (c) => c[4]),
        category: cats.find((c: any) => c.name.en === projectCategories[p.category]!.en)?._id, services: p.services.map((i) => all[i]?._id).filter(Boolean),
        technologies: p.tech, featured: p.featured, isDemo: true, illustration: ILLUSTRATIONS[order] ?? '', status: 'published', order,
      });
  }

  if (await empty(M.Post, 'posts')) {
    if ((await M.PostCategory.countDocuments()) === 0) for (const [order, name] of Object.values(postCategories).entries()) await insert('post-categories', { name, order });
    const cats = await M.PostCategory.find().lean();
    for (const [i, p] of posts.entries())
      await insert('posts', {
        title: pick(p.copy, (c) => c.title), excerpt: pick(p.copy, (c) => c.excerpt), body: pick(p.copy, (c) => c.body),
        category: cats.find((c: any) => c.name.en === postCategories[p.category]!.en)?._id, featured: !!p.featured, status: 'published', publishedAt: new Date(Date.now() - i * 60_000),
      });
  }
}
