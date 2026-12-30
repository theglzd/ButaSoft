import { useEffect } from 'react';
import { buildPath, DEFAULT_LANG, LANG_LOCALE, LANGS, type Lang, type PageKey } from '@butasoft/shared';
import { useBootstrap, useSite } from '@/app/site';
import type { Alternate, Media } from '@/services/types';

type Tag = { tag: 'title' | 'meta' | 'link' | 'script'; attrs: Record<string, string>; text?: string };
export interface HeadSink { tags: Tag[] }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const renderHead = ({ tags }: HeadSink) =>
  tags.map(({ tag, attrs, text }) => {
    const a = Object.entries({ ...attrs, 'data-seo': '' }).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
    // JSON-LD sits in a script element, where only "<" can end the element early.
    return tag === 'meta' || tag === 'link' ? `<${tag}${a}>` : `<${tag}${a}>${tag === 'script' ? text!.replace(/</g, '\\u003c') : esc(text!)}</${tag}>`;
  }).join('\n    ');

export interface Crumb { name: string; path?: string }
interface Props {
  title: string; description?: string; page?: PageKey; slug?: string; alternates?: Alternate[]; image?: Media | null;
  type?: 'website' | 'article'; noindex?: boolean; crumbs?: Crumb[]; schema?: Record<string, unknown>[];
}

/** Title, canonical, hreflang, Open Graph, X card and JSON-LD for one page. Renders nothing itself. */
export function Head({ title, description = '', page, slug, alternates, image, type = 'website', noindex, crumbs, schema = [] }: Props) {
  const { lang, siteUrl, sink } = useSite();
  const { settings } = useBootstrap();
  const name = settings.companyName;
  const full = title.includes(name) ? title : `${title} | ${name}`;
  const canonical = page && siteUrl + buildPath(page, lang, slug);
  const og = image ?? settings.ogImage;
  const ogImage = siteUrl + (og ? (og.variants.find((v) => v.width >= 1200)?.url ?? og.url) : '/og-default.png');
  const alts: [Lang, string][] = !page ? [] : alternates ? alternates.map((a) => [a.lang, siteUrl + buildPath(page, a.lang, a.slug)]) : LANGS.map((l) => [l, siteUrl + buildPath(page, l)]);
  const org = { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name, url: `${siteUrl}/`, logo: `${siteUrl}/icon-512.png`, ...(settings.legalName && { legalName: settings.legalName }), ...(settings.email && { email: settings.email }), ...(settings.phone && { telephone: settings.phone }), ...(settings.social.length && { sameAs: settings.social.map((s) => s.url) }) };

  const meta = (key: 'name' | 'property', k: string, content: string): Tag => ({ tag: 'meta', attrs: { [key]: k, content } });
  const tags: Tag[] = [
    { tag: 'title', attrs: {}, text: full },
    ...(description ? [meta('name', 'description', description)] : []),
    ...(noindex || !canonical ? [meta('name', 'robots', 'noindex')] : [
      { tag: 'link', attrs: { rel: 'canonical', href: canonical } } as Tag,
      ...alts.map(([l, href]): Tag => ({ tag: 'link', attrs: { rel: 'alternate', hreflang: l, href } })),
      ...alts.filter(([l]) => l === DEFAULT_LANG).map(([, href]): Tag => ({ tag: 'link', attrs: { rel: 'alternate', hreflang: 'x-default', href } })),
      meta('property', 'og:url', canonical),
    ]),
    meta('property', 'og:type', type), meta('property', 'og:site_name', name), meta('property', 'og:title', title), ...(description ? [meta('property', 'og:description', description)] : []),
    meta('property', 'og:image', ogImage), meta('property', 'og:locale', LANG_LOCALE[lang].replace('-', '_')),
    ...alts.filter(([l]) => l !== lang).map(([l]) => meta('property', 'og:locale:alternate', LANG_LOCALE[l].replace('-', '_'))),
    meta('name', 'twitter:card', 'summary_large_image'), meta('name', 'twitter:title', title), ...(description ? [meta('name', 'twitter:description', description)] : []), meta('name', 'twitter:image', ogImage),
    ...(noindex ? [] : [{
      tag: 'script', attrs: { type: 'application/ld+json' },
      text: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        org, { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: `${siteUrl}/`, name, alternateName: new URL(siteUrl).hostname, inLanguage: LANGS, publisher: { '@id': `${siteUrl}/#organization` } },
        ...(crumbs ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: siteUrl + (c.path ?? buildPath(page!, lang, slug)) })) }] : []),
        ...schema,
      ] }),
    } as Tag]),
  ];
  if (sink) sink.tags = tags;

  const signature = JSON.stringify(tags);
  useEffect(() => {
    const next = (JSON.parse(signature) as Tag[]).map(({ tag, attrs, text }) => {
      const el = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      el.setAttribute('data-seo', '');
      if (text) el.textContent = text;
      return el;
    });
    document.head.querySelectorAll('[data-seo]').forEach((e) => e.remove());
    document.head.append(...next);
  }, [signature]);
  return null;
}
