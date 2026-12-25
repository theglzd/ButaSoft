import type { QueryClient } from '@tanstack/react-query';
import { matchRoutes, type LoaderFunctionArgs, type RouteObject } from 'react-router';
import { ROUTES, type Lang, type PageKey } from '@butasoft/shared';
import { RouteError } from '@/pages/RouteError';
import { SiteLayout } from '@/layouts/SiteLayout';
import { ApiError, paths } from '@/services/api';

type Load = (lang: Lang, params: Record<string, string | undefined>, url: URL) => string[];
interface Def { page: PageKey; detail?: boolean; load: Load; lazy: () => Promise<{ default: React.ComponentType }> }

const defs: Def[] = [
  { page: 'home', lazy: () => import('@/pages/Home'), load: (l) => [paths.page(l, 'home'), paths.services(l), paths.featured(l), paths.posts(l, { limit: 3 }), paths.testimonials(l)] },
  { page: 'services', lazy: () => import('@/pages/Services'), load: (l) => [paths.page(l, 'services'), paths.services(l)] },
  { page: 'services', detail: true, lazy: () => import('@/pages/ServiceDetail'), load: (l, p) => [paths.service(l, p.slug!)] },
  { page: 'projects', lazy: () => import('@/pages/Projects'), load: (l) => [paths.page(l, 'projects'), paths.projects(l), paths.projectCategories(l)] },
  { page: 'projects', detail: true, lazy: () => import('@/pages/ProjectDetail'), load: (l, p) => [paths.project(l, p.slug!)] },
  { page: 'about', lazy: () => import('@/pages/About'), load: (l) => [paths.page(l, 'about'), paths.team(l)] },
  { page: 'insights', lazy: () => import('@/pages/Insights'), load: (l, _p, url) => [paths.page(l, 'insights'), paths.postCategories(l), paths.posts(l, { category: url.searchParams.get('category') ?? '', q: url.searchParams.get('q') ?? '' })] },
  { page: 'insights', detail: true, lazy: () => import('@/pages/InsightDetail'), load: (l, p) => [paths.post(l, p.slug!)] },
  { page: 'contact', lazy: () => import('@/pages/Contact'), load: (l) => [paths.page(l, 'contact')] },
  { page: 'privacy', lazy: () => import('@/pages/Privacy'), load: (l) => [paths.page(l, 'privacy')] },
];

/** Loaders fill the query cache, on the server and before each client navigation, so pages render complete. */
export function createRoutes(lang: Lang, client: QueryClient): RouteObject[] {
  const loader = (load: Load) => async ({ params, request }: LoaderFunctionArgs) => {
    try {
      await Promise.all(load(lang, params, new URL(request.url)).map((key) => client.ensureQueryData({ queryKey: [key] })));
      return null;
    } catch (e: any) {
      if ((e instanceof ApiError || e?.code) && e.status === 404) throw new Response(null, { status: 404 });
      throw e;
    }
  };
  return [{
    id: 'site', path: `/${lang}`, Component: SiteLayout, errorElement: <RouteError bare />,
    children: [{
      id: 'boundary', errorElement: <RouteError />,
      children: [
        ...defs.map((d): RouteObject => ({
          id: `${d.page}${d.detail ? '-detail' : ''}`, path: [ROUTES[d.page][lang], d.detail && ':slug'].filter(Boolean).join('/') || undefined, index: (d.page === 'home') as never,
          loader: loader(d.load), lazy: async () => ({ Component: (await d.lazy()).default }),
        })),
        { id: 'missing', path: '*', loader: () => { throw new Response(null, { status: 404 }); } },
      ],
    }],
  }];
}

/** Hydration must match the server's markup, so the first page's code has to be present before it starts. */
export async function resolveLazy(routes: RouteObject[], pathname: string) {
  await Promise.all((matchRoutes(routes, pathname) ?? []).map(async ({ route }) => {
    if (typeof route.lazy !== 'function') return;
    Object.assign(route, await route.lazy());
    delete route.lazy;
  }));
}
