import { useTranslation } from 'react-i18next';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Closing } from '@/sections/Closing';
import { ServiceIndex } from '@/sections/ServiceIndex';
import { paths, useLoaded } from '@/services/api';
import type { PageContent, ServiceCard } from '@/services/types';

export default function Services() {
  const { t } = useTranslation();
  const { lang, to } = useSite();
  const page = useLoaded<PageContent>(paths.page(lang, 'services'));
  const services = useLoaded<ServiceCard[]>(paths.services(lang)) ?? [];
  return (
    <>
      <Head page="services" title={page?.title ?? ''} description={page?.description} image={page?.ogImage} crumbs={[{ name: t('common.home'), path: to('home') }, { name: page?.title ?? '' }]} />
      <header className="wrap page-head"><h1>{t('services.title')}</h1><p className="lead">{t('services.lead')}</p></header>
      <section className="wrap section-tight"><ServiceIndex services={services} heading="h2" /></section>
      <Closing />
    </>
  );
}
