import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useBootstrap, useSite } from '@/app/site';
import { Logo } from '@/components/Mark';
import { VisitStats } from '@/features/VisitStats';
import { NavLinks } from './Header';
import { LanguageLinks } from './LanguageMenu';

export function Footer() {
  const { t } = useTranslation();
  const { to } = useSite();
  const { navigation, settings: s, services } = useBootstrap();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand"><Link to={to('home')} className="footer-logo" aria-label={`${s.companyName}, ${t('common.home')}`} viewTransition><Logo name={s.companyName} /></Link><p>{t('footer.tagline')}</p></div>
        <nav aria-label={t('common.footerNav')}><h2>{t('footer.company')}</h2><NavLinks items={navigation.filter((n) => n.location === 'footer')} /></nav>
        <div><h2>{t('footer.services')}</h2><ul>{services.filter((x) => x.featured).map((x) => <li key={x._id}><Link to={to('services', x.slug)} viewTransition>{x.title}</Link></li>)}</ul></div>
        <div>
          <h2>{t('footer.contact')}</h2>
          <ul>
            <li><Link to={to('contact')} viewTransition>{t('cta.short')}</Link></li>
            {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s.phone && <li><a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}>{s.phone}</a></li>}
            {s.address && <li>{s.address}</li>}
            {s.social.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.label}<span className="sr"> ({t('common.newTab')})</span></a></li>)}
          </ul>
        </div>
      </div>
      <VisitStats />
      <div className="wrap footer-end"><p>© {new Date().getUTCFullYear()} {s.legalName || s.companyName}. {t('footer.rights')}</p><LanguageLinks /></div>
    </footer>
  );
}
