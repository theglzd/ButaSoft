import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMatches, useParams } from 'react-router';
import { buildPath, LANGS, PAGE_KEYS, type Lang, type PageKey } from '@butasoft/shared';
import { useSite } from '@/app/site';
import { paths } from '@/services/api';
import type { Paged, Seo } from '@/services/types';

export const LANG_NAMES: Record<Lang, string> = { az: 'Azərbaycanca', en: 'English', ru: 'Русский', tr: 'Türkçe' };

/** The same page in every language. An item not translated yet falls back to its section, never to mixed text. */
export function useAlternates(): Record<Lang, string> {
  const { lang } = useSite();
  const { slug } = useParams();
  const client = useQueryClient();
  const id = useMatches().at(-1)?.id ?? 'home';
  const page = id.replace('-detail', '') as PageKey;
  const known = PAGE_KEYS.includes(page) ? page : 'home';
  let alternates: Seo['alternates'] = [];
  if (slug && id.endsWith('-detail')) {
    const key = known === 'services' ? paths.service(lang, slug) : known === 'projects' ? paths.project(lang, slug) : paths.post(lang, slug);
    alternates = client.getQueryData<Paged<Seo>>([key])?.data.alternates ?? [];
  }
  return Object.fromEntries(LANGS.map((l) => [l, buildPath(known, l, alternates.find((a) => a.lang === l)?.slug)])) as Record<Lang, string>;
}
const remember = (l: Lang) => { document.cookie = `bs_lang=${l}; path=/; max-age=31536000; samesite=lax`; };

/** A full page load on purpose: the document language, direction of fonts and copy all change together. */
export const LanguageLinks = () => {
  const { lang } = useSite();
  const alternates = useAlternates();
  return <ul className="langs">{LANGS.map((l) => <li key={l}><a href={alternates[l]} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined} onClick={() => remember(l)}>{LANG_NAMES[l]}</a></li>)}</ul>;
};

export function LanguageMenu() {
  const { t } = useTranslation();
  const { lang } = useSite();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); root.current?.querySelector('button')?.focus(); } };
    addEventListener('pointerdown', outside); addEventListener('focusin', outside); addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', outside); removeEventListener('focusin', outside); removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="langmenu" ref={root} data-open={open || undefined}>
      <button type="button" className="chrome-btn" aria-expanded={open} aria-controls="langs" onClick={() => setOpen(!open)}>
        <span className="sr">{t('common.language')}: </span>{lang.toUpperCase()}<span className="sr"> ({LANG_NAMES[lang]})</span><ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="langs" className="langmenu-panel"><LanguageLinks /></div>
    </div>
  );
}
