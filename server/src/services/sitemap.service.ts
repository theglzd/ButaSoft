import { buildPath, DEFAULT_LANG, LANGS, PAGE_KEYS, type Lang, type PageKey } from '@butasoft/shared';
import { env } from '../config/env.js';
import { Post, Project, Service } from '../models/index.js';

interface Entry { paths: Partial<Record<Lang, string>>; lastmod?: Date }

async function entries(): Promise<Entry[]> {
  const live = { status: 'published' };
  const pick = 'slug locales updatedAt';
  const [services, projects, posts] = await Promise.all([
    Service.find(live).select(pick).lean(), Project.find(live).select(pick).lean(), Post.find({ ...live, publishedAt: { $lte: new Date() } }).select(pick).lean(),
  ]);
  const detail = (page: PageKey) => (d: any): Entry => ({ lastmod: d.updatedAt, paths: Object.fromEntries((d.locales as Lang[]).map((l) => [l, buildPath(page, l, d.slug[l])])) });
  return [
    ...PAGE_KEYS.map((p) => ({ paths: Object.fromEntries(LANGS.map((l) => [l, buildPath(p, l)])) })),
    ...services.map(detail('services')), ...projects.map(detail('projects')), ...posts.map(detail('insights')),
  ];
}
/** Every address a visitor can open. */
export const publicPaths = async () => (await entries()).flatMap(({ paths }) => Object.values(paths));

export async function sitemapXml() {
  const urls = (await entries()).flatMap(({ paths, lastmod }) => {
    const alts = Object.entries(paths).map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${env.SITE_URL}${p}"/>`);
    if (paths[DEFAULT_LANG]) alts.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${env.SITE_URL}${paths[DEFAULT_LANG]}"/>`);
    return Object.values(paths).map((p) => `<url><loc>${env.SITE_URL}${p}</loc>${lastmod ? `<lastmod>${lastmod.toISOString()}</lastmod>` : ''}${alts.join('')}</url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
}
export const robotsTxt = () => `User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${env.SITE_URL}/sitemap.xml\n`;
