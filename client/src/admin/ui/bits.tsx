import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { LANGS, type Lang } from '@butasoft/shared';
import { useAdmin } from '../context';

export const State = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => <div className="state"><h2>{title}</h2>{text && <p>{text}</p>}{children}</div>;
export function Loading({ rows = 6 }: { rows?: number }) {
  const { t } = useAdmin();
  return <div className="skeleton" role="status"><span className="sr">{t('loading')}</span>{Array.from({ length: rows }, (_, i) => <i key={i} />)}</div>;
}
export function Failed({ retry }: { retry: () => void }) {
  const { t } = useAdmin();
  return <State title={t('loadError')} text={t('e_network')}><button className="b" onClick={retry}>{t('retry')}</button></State>;
}
export const Status = ({ on, children }: { on: 'good' | 'warn' | 'off' | 'hot'; children: ReactNode }) => <span className="status" data-on={on}>{children}</span>;
export function LocaleDots({ locales = [] }: { locales?: string[] }) {
  const { t } = useAdmin();
  return <span className="dots">{LANGS.map((l) => <span key={l} data-on={locales.includes(l) || undefined}>{l.toUpperCase()}<span className="sr"> {t(locales.includes(l) ? 'complete' : 'incomplete')}</span></span>)}</span>;
}
export function LangTabs({ value, onChange, done }: { value: Lang; onChange: (l: Lang) => void; done?: (l: Lang) => boolean }) {
  const { t } = useAdmin();
  return <div className="tabs" role="group" aria-label={t('languages')}>{LANGS.map((l) => <button key={l} type="button" aria-pressed={l === value} onClick={() => onChange(l)}>{l.toUpperCase()}{done && <i data-on={done(l) || undefined}><span className="sr">{t(done(l) ? 'complete' : 'incomplete')}</span></i>}</button>)}</div>;
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useAdmin();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="modal" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}><div className="modal-top"><h2>{title}</h2><button type="button" className="b b-icon" aria-label={t('close')} onClick={onClose}><X size={18} /></button></div>{children}</dialog>;
}
export function Pager({ meta, onPage }: { meta?: { page: number; pages: number; total: number }; onPage: (p: number) => void }) {
  const { t } = useAdmin();
  if (!meta) return null;
  return <div className="pager"><span>{t('total', { n: meta.total })}</span>{meta.pages > 1 && <div><button className="b" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>{t('prev')}</button><span>{t('pageOf', { a: meta.page, b: meta.pages })}</span><button className="b" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}>{t('next')}</button></div>}</div>;
}
export const when = (iso: string | undefined, lang: 'az' | 'en') => (iso ? new Intl.DateTimeFormat(lang === 'az' ? 'tr-TR' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '');
