import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { paths, useLoaded } from '@/services/api';
import type { PageContent } from '@/services/types';

export default function Privacy() {
  const { lang } = useSite();
  const page = useLoaded<PageContent>(paths.page(lang, 'privacy'));
  if (!page) return null;
  return <><Head page="privacy" title={page.title} description={page.description} /><header className="wrap page-head"><h1>{page.title}</h1></header><div className="wrap section-tight"><div className="prose" dangerouslySetInnerHTML={{ __html: page.body }} /></div></>;
}
