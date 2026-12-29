import { useEffect, useState, type FormEvent } from 'react';
import { ChartColumn, ExternalLink, FileText, FolderKanban, Images, LayoutDashboard, Layers, Languages, LogOut, Mail, Menu, Navigation, PanelsTopLeft, Quote, Settings, ShieldCheck, Tag, UserRound, Users as UsersIcon, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Logo } from '@/components/Mark';
import { TileBoard } from '@/components/TileBoard';
import { useAdmin } from './context';
import type { StringKey } from './strings';
import { State } from './ui/bits';

const NAV: { group?: StringKey; items: [string, StringKey, typeof Mail, string][] }[] = [
  { items: [['', 'dashboard', LayoutDashboard, ''], ['visits', 'visits', ChartColumn, ''], ['messages', 'messages', Mail, 'messages:read']] },
  { group: 'gContent', items: [['projects', 'projects', FolderKanban, 'projects:read'], ['services', 'services', Layers, 'services:read'], ['posts', 'posts', FileText, 'posts:read'], ['project-categories', 'project-categories', Tag, 'categories:read'], ['post-categories', 'post-categories', Tag, 'categories:read'], ['testimonials', 'testimonials', Quote, 'testimonials:read'], ['team', 'team', UserRound, 'team:read'], ['media', 'media', Images, 'media:read']] },
  { group: 'gSite', items: [['pages', 'pages', PanelsTopLeft, 'pages:read'], ['translations', 'translations', Languages, 'translations:read'], ['navigation', 'navigation', Navigation, 'navigation:read'], ['settings', 'settings', Settings, 'settings:read']] },
  { group: 'gAccess', items: [['users', 'users', UsersIcon, 'users:read'], ['roles', 'roles', ShieldCheck, 'roles:read']] },
];

function LangSwitch() {
  const { lang, setLang } = useAdmin();
  return <div className="tabs" role="group" aria-label="Dil / Language">{(['az', 'en'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</div>;
}

function Login() {
  const { t, login, errorText } = useAdmin();
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setError(''); try { await login(email, password); } catch (x) { setError(errorText(x)); setBusy(false); } };
  return (
    <main className="login">
      <form onSubmit={submit}>
        <Logo /><h1>{t('signInTitle')}</h1>
        <div className="f"><label className="f-label" htmlFor="l1">{t('email')}</label><input id="l1" className="i" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="f"><label className="f-label" htmlFor="l2">{t('password')}</label><input id="l2" className="i" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <p className="f-error" role="alert">{error}</p>
        <button className="b b-main b-wide" disabled={busy}>{t(busy ? 'signingIn' : 'signIn')}</button><LangSwitch />
      </form>
      <TileBoard seed="closing" size={8} />
    </main>
  );
}

export function Shell() {
  const { t, user, ready, can, logout } = useAdmin();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  if (!ready) return <div className="boot" role="status"><span className="sr">{t('loading')}</span></div>;
  if (!user) return <Login />;
  const section = pathname.split('/')[2] ?? '';
  const needed = NAV.flatMap((g) => g.items).find(([p]) => p === section)?.[3];
  return (
    <div className="shell">
      <a className="skip" href="#content">{t('gMain')}</a>
      <div className="shell-bar"><Logo /><button className="b b-icon" aria-expanded={open} aria-controls="side" aria-label={t('menu')} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button></div>
      <aside id="side" className="side" data-open={open || undefined}>
        <Link to="/admin" className="side-logo" aria-label="ButaSoft"><Logo /></Link>
        <nav aria-label={t('menu')}>{NAV.map((g, i) => { const items = g.items.filter(([, , , p]) => !p || can(p)); return items.length > 0 && <div key={i}>{g.group && <h2>{t(g.group)}</h2>}<ul>{items.map(([path, key, Icon]) => <li key={path}><NavLink end={!path} to={`/admin${path && `/${path}`}`}><Icon size={17} aria-hidden="true" />{t(key)}</NavLink></li>)}</ul></div>; })}</nav>
        <div className="side-end"><a href="/" target="_blank" rel="noopener"><ExternalLink size={16} aria-hidden="true" />{t('openSite')}</a><NavLink to="/admin/account"><UserRound size={16} aria-hidden="true" />{user.name}</NavLink><button onClick={logout}><LogOut size={16} aria-hidden="true" />{t('signOut')}</button><LangSwitch /></div>
      </aside>
      <main id="content" className="content" tabIndex={-1}>{needed && !can(needed) ? <State title={t('forbiddenTitle')} text={t('forbiddenText')} /> : <Outlet />}</main>
    </div>
  );
}
