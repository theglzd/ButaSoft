import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { Footer } from './Footer';
import { Header } from './Header';

export function SiteLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const busy = useNavigation().state === 'loading';
  const main = useRef<HTMLElement>(null);
  const previous = useRef(pathname);
  // Client navigation does not move focus by itself; without this, keyboard and screen reader users stay on the old link.
  useEffect(() => {
    if (previous.current !== pathname) main.current?.focus({ preventScroll: true });
    previous.current = pathname;
  }, [pathname]);
  return (
    <>
      <a className="skip" href="#main">{t('common.skip')}</a>
      <div className="progress" data-busy={busy || undefined} role="status">{busy && <span className="sr">{t('common.loading')}</span>}</div>
      <Header />
      <main id="main" ref={main} tabIndex={-1}><Outlet /></main>
      <Footer />
      <ScrollRestoration />
    </>
  );
}
