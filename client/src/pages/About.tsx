import { useTranslation } from 'react-i18next';
import { Head } from '@/app/head';
import { useSite } from '@/app/site';
import { Cover } from '@/components/Cover';
import { Mark } from '@/components/Mark';
import { TileBoard } from '@/components/TileBoard';
import { Closing } from '@/sections/Closing';
import { paths, useLoaded } from '@/services/api';
import type { PageContent, TeamMember } from '@/services/types';
import { reveal } from '@/utils/reveal';

export default function About() {
  const { t } = useTranslation();
  const { lang, to } = useSite();
  const page = useLoaded<PageContent>(paths.page(lang, 'about'));
  const team = useLoaded<TeamMember[]>(paths.team(lang)) ?? [];
  return (
    <>
      <Head page="about" title={page?.title ?? ''} description={page?.description} image={page?.ogImage} crumbs={[{ name: t('common.home'), path: to('home') }, { name: page?.title ?? '' }]} />
      <header className="wrap about-head"><div><h1>{t('about.title')}</h1><p className="lead">{t('about.lead')}</p></div><TileBoard seed="butasoft" size={6} /></header>
      <section className="flip about-philosophy">
        <div className="wrap"><div className="about-mark" ref={reveal} data-reveal="weave"><Mark /></div><div><h2>{t('about.philosophy.title')}</h2><p>{t('about.philosophy.text')}</p></div></div>
      </section>
      <section className="wrap section about-aims">
        <div><h2>{t('about.mission.title')}</h2><p>{t('about.mission.text')}</p></div>
        <div><h2>{t('about.vision.title')}</h2><p>{t('about.vision.text')}</p></div>
      </section>
      <section className="wrap section">
        <h2>{t('about.valuesTitle')}</h2>
        <dl className="values">{['v1', 'v2', 'v3', 'v4'].map((v) => <div key={v} ref={reveal} data-reveal><dt>{t(`about.${v}.title`)}</dt><dd>{t(`about.${v}.text`)}</dd></div>)}</dl>
      </section>
      <section className="wrap section about-culture">
        <div><h2>{t('about.cultureTitle')}</h2><ul className="knots">{['c1', 'c2', 'c3'].map((c) => <li key={c}>{t(`about.${c}`)}</li>)}</ul></div>
        <div><h2>{t('about.innovation.title')}</h2><p>{t('about.innovation.text')}</p></div>
      </section>
      {team.length > 0 && (
        <section className="wrap section"><h2>{t('about.team')}</h2>
          <ul className="team">{team.map((p, i) => <li key={p._id}><Cover media={p.photo} seed={p._id} index={i} cols={4} rows={5} sizes="320px" /><h3>{p.link ? <a href={p.link} target="_blank" rel="noopener noreferrer">{p.name}<span className="sr"> ({t('common.newTab')})</span></a> : p.name}</h3><p>{p.position}</p>{p.bio && <p className="team-bio">{p.bio}</p>}</li>)}</ul>
        </section>
      )}
      <Closing />
    </>
  );
}
