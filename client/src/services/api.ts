import { QueryClient, useQuery } from '@tanstack/react-query';
import type { Lang } from '@butasoft/shared';
import type { Paged } from './types';

export class ApiError extends Error {
  constructor(public status: number, public code: string, public fields?: Record<string, string>) { super(code); }
}
export type Fetcher = (path: string) => Promise<Paged<unknown>>;

export async function request<T>(url: string, init?: RequestInit): Promise<Paged<T>> {
  let res: Response;
  try { res = await fetch(`/api/v1${url}`, init); } catch { throw new ApiError(0, 'network'); }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new ApiError(res.status, json?.error?.code ?? 'network', json?.error?.fields);
  return json;
}
export const browserFetcher: Fetcher = (path) => request(`/public${path}`);

export function createQueryClient(fetcher: Fetcher) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        queryFn: ({ queryKey }) => fetcher(queryKey[0] as string), staleTime: 60_000, refetchOnWindowFocus: false,
        retry: (n, e) => n < 2 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
      },
    },
  });
}

/** Public endpoints, each a complete cache key. Loaders and components build them the same way. */
export const paths = {
  bootstrap: (l: Lang) => `/bootstrap?lang=${l}`,
  page: (l: Lang, key: string) => `/pages/${key}?lang=${l}`,
  services: (l: Lang) => `/services?lang=${l}`,
  service: (l: Lang, slug: string) => `/services/${encodeURIComponent(slug)}?lang=${l}`,
  projects: (l: Lang) => `/projects?lang=${l}&limit=48`,
  featured: (l: Lang) => `/projects?lang=${l}&featured=true&limit=3`,
  project: (l: Lang, slug: string) => `/projects/${encodeURIComponent(slug)}?lang=${l}`,
  projectCategories: (l: Lang) => `/project-categories?lang=${l}`,
  posts: (l: Lang, o: { category?: string; q?: string; limit?: number } = {}) => {
    const p = new URLSearchParams({ lang: l, limit: String(o.limit ?? 9) });
    if (o.category) p.set('category', o.category);
    if (o.q) p.set('q', o.q);
    return `/posts?${p}`;
  },
  post: (l: Lang, slug: string) => `/posts/${encodeURIComponent(slug)}?lang=${l}`,
  postCategories: (l: Lang) => `/post-categories?lang=${l}`,
  testimonials: (l: Lang) => `/testimonials?lang=${l}`,
  team: (l: Lang) => `/team?lang=${l}`,
};
export const useApi = <T,>(path: string, keepPrevious = false) => useQuery<Paged<T>>({ queryKey: [path], ...(keepPrevious && { placeholderData: (p: Paged<T> | undefined) => p }) });
/** For data a route loader has already put in the cache. */
export const useLoaded = <T,>(path: string) => useApi<T>(path).data?.data;
