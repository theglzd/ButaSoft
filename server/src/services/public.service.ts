import { DEFAULT_LANG, isLang, LANGS, type Lang, type PageKey } from '@butasoft/shared';
import * as M from '../models/index.js';
import { notFound } from '../utils/errors.js';
import { localize } from '../utils/localize.js';
import { escapeRegex } from '../utils/text.js';
import { pageMeta, paging, type Query } from './crud.service.js';

export interface PublicResult { data: unknown; meta?: ReturnType<typeof pageMeta> }
type Handler = (params: Record<string, string>, q: Query, lang: Lang) => Promise<PublicResult>;

const live = (lang: Lang) => ({ status: 'published', locales: lang });
const MEDIA = { select: 'kind url variants width height alt mime' };
const CARD = 'title slug summary technologies featured isDemo illustration year cover category order';
const POST_CARD = 'title slug excerpt cover category publishedAt readingTime featured';
const populated = (...paths: string[]) => paths.map((path) => ({ path, ...(path === 'category' ? { select: 'name slug' } : MEDIA) }));

/** Slugs of the same item in the other languages where it is complete; drives hreflang and the language switch. */
const alternates = (doc: any) => Object.fromEntries((doc.locales as Lang[]).map((l) => [l, doc.slug[l]]));
const detail = (doc: any, lang: Lang) => {
  const { locales: _l, status: _s, __v: _v, ...rest } = doc;
  return { ...localize(rest, lang), alternates: Object.entries(alternates(doc)).map(([l, slug]) => ({ lang: l, slug })) };
};

export const publicEndpoints: Record<string, Handler> = {
  async '/bootstrap'(_p, _q, lang) {
    const [settings, navigation, overrides, services] = await Promise.all([
      M.SiteSettings.findById('site').select('-notificationEmail').populate(populated('ogImage')).lean(),
      M.NavigationItem.find({ visible: true }).sort({ order: 1 }).lean(),
      M.Translation.find({ [`values.${lang}`]: { $gt: '' } }).lean(),
      M.Service.find(live(lang)).sort({ order: 1 }).select('title slug featured').lean(),
    ]);
    return {
      data: {
        settings: localize(settings ?? { companyName: 'ButaSoft', social: [] }, lang),
        navigation: localize(navigation, lang).filter((n: any) => n.label),
        overrides: Object.fromEntries(overrides.map((t) => [t.key, (t.values as any)[lang]])),
        services: localize(services, lang),
      },
    };
  },
  async '/services'(_p, _q, lang) {
    const docs = await M.Service.find(live(lang)).sort({ order: 1 }).select('title slug summary featured technologies').lean();
    return { data: localize(docs, lang) };
  },
  async '/services/:slug'({ slug }, _q, lang) {
    const doc = await M.Service.findOne({ ...live(lang), [`slug.${lang}`]: slug }).lean();
    if (!doc) throw notFound('Service');
    const projects = await M.Project.find({ ...live(lang), services: doc._id }).sort({ order: 1 }).limit(2).select(CARD).populate(populated('cover', 'category')).lean();
    return { data: { ...detail(doc, lang), projects: localize(projects, lang) } };
  },
  async '/projects'(_p, q, lang) {
    const where: Record<string, unknown> = live(lang);
    if (q.featured === 'true') where.featured = true;
    const { page, limit, skip } = paging(q, 48);
    const [docs, total] = await Promise.all([M.Project.find(where).sort({ order: 1, _id: 1 }).skip(skip).limit(limit).select(CARD).populate(populated('cover', 'category')).lean(), M.Project.countDocuments(where)]);
    return { data: localize(docs, lang), meta: pageMeta(page, limit, total) };
  },
  async '/projects/:slug'({ slug }, _q, lang) {
    const doc: any = await M.Project.findOne({ ...live(lang), [`slug.${lang}`]: slug }).populate([...populated('cover', 'gallery', 'category'), { path: 'services', match: live(lang), select: 'title slug' }]).lean();
    if (!doc) throw notFound('Project');
    if (!doc.resultsVerified) delete doc.results;
    const rest = await M.Project.find({ ...live(lang), _id: { $ne: doc._id } }).sort({ order: 1, _id: 1 }).select(CARD).populate(populated('cover', 'category')).lean();
    const next = rest.find((p) => (p as any).order > doc.order) ?? rest[0] ?? null;
    return { data: { ...detail(doc, lang), next: localize(next, lang) } };
  },
  async '/project-categories'(_p, _q, lang) {
    const used = await M.Project.distinct('category', live(lang));
    return { data: localize(await M.ProjectCategory.find({ _id: { $in: used } }).sort({ order: 1 }).lean(), lang) };
  },
  async '/posts'(_p, q, lang) {
    const where: Record<string, unknown> = { ...live(lang), publishedAt: { $lte: new Date() } };
    if (typeof q.category === 'string' && q.category) {
      const cat = await M.PostCategory.findOne({ [`slug.${lang}`]: q.category }).lean();
      where.category = cat?._id ?? null;
    }
    const term = typeof q.q === 'string' ? q.q.trim().slice(0, 80) : '';
    if (term) where.$or = ['title', 'excerpt', 'body'].map((f) => ({ [`${f}.${lang}`]: { $regex: escapeRegex(term), $options: 'i' } }));
    const { page, limit, skip } = paging(q, 48);
    const [docs, total] = await Promise.all([M.Post.find(where).sort({ featured: -1, publishedAt: -1 }).skip(skip).limit(limit).select(POST_CARD).populate(populated('cover', 'category')).lean(), M.Post.countDocuments(where)]);
    return { data: localize(docs, lang), meta: pageMeta(page, limit, total) };
  },
  async '/posts/:slug'({ slug }, _q, lang) {
    const now = { publishedAt: { $lte: new Date() } };
    const doc: any = await M.Post.findOne({ ...live(lang), ...now, [`slug.${lang}`]: slug }).populate(populated('cover', 'category')).lean();
    if (!doc) throw notFound('Post');
    const others = await M.Post.find({ ...live(lang), ...now, _id: { $ne: doc._id } }).sort({ publishedAt: -1 }).limit(12).select(POST_CARD).populate(populated('cover', 'category')).lean();
    const same = (p: any) => Number(String(p.category?._id) === String(doc.category?._id));
    return { data: { ...detail(doc, lang), related: localize(others.sort((a, b) => same(b) - same(a)).slice(0, 2), lang) } };
  },
  async '/post-categories'(_p, _q, lang) {
    const used = await M.Post.distinct('category', live(lang));
    return { data: localize(await M.PostCategory.find({ _id: { $in: used } }).sort({ order: 1 }).lean(), lang) };
  },
  async '/testimonials'(_p, _q, lang) {
    return { data: localize(await M.Testimonial.find({ ...live(lang), consentConfirmed: true }).sort({ order: 1 }).select('author role company quote').lean(), lang) };
  },
  async '/team'(_p, _q, lang) {
    return { data: localize(await M.TeamMember.find(live(lang)).sort({ order: 1 }).select('name position bio photo link').populate(populated('photo')).lean(), lang) };
  },
  async '/pages/:key'({ key }, _q, lang) {
    const doc = await M.Page.findOne({ key: key as PageKey }).populate(populated('ogImage')).lean();
    if (!doc) throw notFound('Page');
    return { data: localize(doc, lang) };
  },
};

const compiled = Object.entries(publicEndpoints).map(([pattern, handler]) => ({ handler, names: [...pattern.matchAll(/:(\w+)/g)].map((m) => m[1]!), re: new RegExp(`^${pattern.replace(/:\w+/g, '([^/]+)')}$`) }));

/** Answers a public API path in-process. Server rendering uses it so a page never calls itself over HTTP. */
export async function resolvePublic(pathAndQuery: string): Promise<PublicResult> {
  const url = new URL(pathAndQuery, 'http://internal');
  const q = Object.fromEntries(url.searchParams);
  for (const { re, names, handler } of compiled) {
    const m = re.exec(url.pathname);
    if (m) return handler(Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1]!)])), q, isLang(q.lang) ? q.lang : DEFAULT_LANG);
  }
  throw notFound('Endpoint');
}
export { LANGS };
