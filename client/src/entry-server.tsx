import { dehydrate } from '@tanstack/react-query';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, isRouteErrorResponse, StaticRouterProvider } from 'react-router';
import { DEFAULT_LANG, isLang, type Lang } from '@butasoft/shared';
import geistCyr from './assets/fonts/geist-cyrillic.woff2?url';
import geistExt from './assets/fonts/geist-latin-ext.woff2?url';
import geist from './assets/fonts/geist-latin.woff2?url';
import geoCyr from './assets/fonts/geologica-cyrillic.woff2?url';
import geoExt from './assets/fonts/geologica-latin-ext.woff2?url';
import geo from './assets/fonts/geologica-latin.woff2?url';
import { App } from './app/App';
import { renderHead, type HeadSink } from './app/head';
import { createRoutes } from './app/routes';
import { createI18n, loadBundle } from './i18n';
import { createQueryClient, paths, type Fetcher } from './services/api';
import type { Bootstrap, Paged } from './services/types';

const FONTS: Record<Lang, string[]> = { az: [geo, geoExt, geist, geistExt], tr: [geo, geoExt, geist, geistExt], en: [geo, geist], ru: [geoCyr, geistCyr, geist] };

export async function render({ url, siteUrl, api }: { url: string; siteUrl: string; api: Fetcher }) {
  const first = new URL(url, siteUrl).pathname.split('/')[1];
  // An address outside every language is a 404, shown in the default language.
  const lang: Lang = isLang(first) ? first : DEFAULT_LANG;
  const target = isLang(first) ? url : `/${lang}/404`;

  const client = createQueryClient(async (p) => JSON.parse(JSON.stringify(await api(p))));
  const [boot, bundle] = await Promise.all([client.fetchQuery<Paged<Bootstrap>>({ queryKey: [paths.bootstrap(lang)] }), loadBundle(lang)]);
  const i18n = createI18n(lang, bundle, boot.data.overrides);

  const handler = createStaticHandler(createRoutes(lang, client));
  const context = await handler.query(new Request(siteUrl + target));
  if (context instanceof Response) throw new Error(`Unexpected redirect while rendering ${url}`);
  for (const e of Object.values(context.errors ?? {})) if (!isRouteErrorResponse(e)) throw e;

  const sink: HeadSink = { tags: [] };
  const app = renderToString(
    <App client={client} i18n={i18n} site={{ lang, siteUrl, sink }}>
      <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
    </App>,
  );
  const errors = context.errors && Object.fromEntries(Object.keys(context.errors).map((id) => [id, { status: context.statusCode }]));
  const state = JSON.stringify({ lang, siteUrl, path: target, query: dehydrate(client), loaderData: context.loaderData, errors }).replace(/</g, '\\u003c');
  return {
    status: context.statusCode, lang, app,
    head: [...FONTS[lang].map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`), renderHead(sink)].join('\n    '),
    state: `<script id="__state" type="application/json">${state}</script>`,
  };
}
