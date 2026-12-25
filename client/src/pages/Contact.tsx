import { useTranslation } from 'react-i18next';
import { Head } from '@/app/head';
import { useBootstrap, useSite } from '@/app/site';
import { ContactForm } from '@/features/ContactForm';
import { paths, useLoaded } from '@/services/api';
import type { PageContent } from '@/services/types';

export default function Contact() {
  const { t } = useTranslation();
  const { lang, to } = useSite();
  const { settings: s } = useBootstrap();
  const page = useLoaded<PageContent>(paths.page(lang, 'contact'));
  const direct = s.email || s.phone || s.address || s.workingHours || s.social.length > 0;
  return (
    <>
      <Head page="contact" title={page?.title ?? ''} description={page?.description} image={page?.ogImage} crumbs={[{ name: t('common.home'), path: to('home') }, { name: page?.title ?? '' }]} />
      <div className="wrap contact">
        <header><h1>{t('contact.title')}</h1><p className="lead">{t('contact.lead')}</p></header>
        <ContactForm />
        <aside>
          <h2>{t('contact.nextTitle')}</h2>
          <ol className="contact-next">{['n1', 'n2', 'n3'].map((n) => <li key={n}>{t(`contact.${n}`)}</li>)}</ol>
          {direct && <><h2>{t('contact.detailsTitle')}</h2><dl className="contact-details">
            {s.email && <div><dt>{t('contact.email')}</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>}
            {s.phone && <div><dt>{t('contact.phone')}</dt><dd><a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}>{s.phone}</a></dd></div>}
            {s.address && <div><dt>{t('contact.address')}</dt><dd>{s.address}</dd></div>}
            {s.workingHours && <div><dt>{t('contact.hours')}</dt><dd>{s.workingHours}</dd></div>}
            {s.social.length > 0 && <div><dt>{t('contact.social')}</dt><dd>{s.social.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">{x.label}<span className="sr"> ({t('common.newTab')})</span></a>)}</dd></div>}
          </dl></>}
        </aside>
      </div>
    </>
  );
}
