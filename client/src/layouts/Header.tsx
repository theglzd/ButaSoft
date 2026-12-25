import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation } from 'react-router';
import { useBootstrap, useSite } from '@/app/site';
import { Button } from '@/components/Button';
import { Logo } from '@/components/Mark';
import type { NavItem } from '@/services/types';
import { LanguageLinks, LanguageMenu } from './LanguageMenu';

export function NavLinks({ items }: { items: NavItem[] }) {
  const { to } = useSite();
  const { t } = useTranslation();
  return <ul>{items.map((n) => <li key={n._id}>{n.type === 'page' && n.page
    ? <NavLink to={to(n.page)} viewTransition>{n.label}</NavLink>
    : <a href={n.url} target="_blank" rel="noopener noreferrer">{n.label}<span className="sr"> ({t('common.newTab')})</span></a>}</li>)}</ul>;
}

function ThemeToggle() {
  const { t } = useTranslation();
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.dataset.theme === 'light'), []);
  const toggle = () => {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#EFE9DD' : '#0B0C14');
    try { localStorage.setItem('bs_theme', next ? 'light' : 'dark'); } catch { /* storage blocked: applies to this visit only */ }
  };
  return <button type="button" className="chrome-btn icon" onClick={toggle} aria-label={t(light ? 'common.themeToDark' : 'common.themeToLight')}>{light ? <Moon size={19} /> : <Sun size={19} />}</button>;
}

export function Header() {
  const { t } = useTranslation();
  const { to } = useSite();
  const { navigation, settings } = useBootstrap();
  const { pathname } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [solid, setSolid] = useState(false);
  const items = navigation.filter((n) => n.location === 'header');

  useEffect(() => {
    const on = () => setSolid(scrollY > 24);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { dialog.current?.close(); }, [pathname]);

  return (
    <header className="header" data-solid={solid || undefined}>
      <div className="wrap header-row">
        <Link to={to('home')} className="header-logo" aria-label={`${settings.companyName}, ${t('common.home')}`} viewTransition><Logo name={settings.companyName} /></Link>
        <nav className="header-nav" aria-label={t('common.mainNav')}><NavLinks items={items} /></nav>
        <div className="header-tools">
          <LanguageMenu /><ThemeToggle />
          <Button to={to('contact')} className="header-cta">{t('cta.short')}</Button>
          <button type="button" className="chrome-btn icon header-burger" aria-haspopup="dialog" aria-label={t('common.menu')} onClick={() => dialog.current?.showModal()}><Menu size={22} /></button>
        </div>
      </div>
      <dialog ref={dialog} className="drawer" aria-label={t('common.menu')}>
        <div className="wrap header-row"><Logo name={settings.companyName} /><button type="button" className="chrome-btn icon" aria-label={t('common.close')} onClick={() => dialog.current?.close()}><X size={22} /></button></div>
        <nav className="wrap drawer-nav" aria-label={t('common.mainNav')}><NavLinks items={items} /><Button to={to('contact')}>{t('cta.talk')}</Button><LanguageLinks /></nav>
      </dialog>
    </header>
  );
}
