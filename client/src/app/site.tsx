import { createContext, useContext, type ReactNode } from 'react';
import { buildPath, type Lang, type PageKey } from '@butasoft/shared';
import { paths, useLoaded } from '@/services/api';
import type { Bootstrap } from '@/services/types';
import type { HeadSink } from '@/app/head';

export interface SiteContext { lang: Lang; siteUrl: string; sink?: HeadSink }
const Ctx = createContext<SiteContext | null>(null);
export const SiteProvider = ({ value, children }: { value: SiteContext; children: ReactNode }) => <Ctx value={value}>{children}</Ctx>;

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error('SiteProvider is missing');
  return { ...v, to: (page: PageKey, slug?: string) => buildPath(page, v.lang, slug) };
}
const EMPTY: Bootstrap = { settings: { companyName: 'ButaSoft', social: [] }, navigation: [], overrides: {}, services: [] };
export const useBootstrap = () => useLoaded<Bootstrap>(paths.bootstrap(useSite().lang)) ?? EMPTY;
