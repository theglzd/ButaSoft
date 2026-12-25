/** Languages in display order. The first is the default. Add a language here, then in ROUTES. */
export const LANGS = ['az', 'en', 'ru', 'tr'];
export const DEFAULT_LANG = 'az';
export const LANG_LOCALE = { az: 'az-AZ', en: 'en-GB', ru: 'ru-RU', tr: 'tr-TR' };

/** Localized first path segment per page. '' is the language root. */
export const ROUTES = {
  home: { az: '', en: '', ru: '', tr: '' },
  services: { az: 'xidmetler', en: 'services', ru: 'services', tr: 'hizmetler' },
  projects: { az: 'layiheler', en: 'projects', ru: 'projects', tr: 'projeler' },
  about: { az: 'haqqimizda', en: 'about', ru: 'about', tr: 'hakkimizda' },
  insights: { az: 'meqaleler', en: 'insights', ru: 'insights', tr: 'yazilar' },
  contact: { az: 'elaqe', en: 'contact', ru: 'contact', tr: 'iletisim' },
  privacy: { az: 'mexfilik', en: 'privacy', ru: 'privacy', tr: 'gizlilik' },
};
export const PAGE_KEYS = Object.keys(ROUTES);
export const DETAIL_PAGES = ['services', 'projects', 'insights'];

export const isLang = (v) => LANGS.includes(v);

export function buildPath(page, lang, slug) {
  const seg = ROUTES[page][lang];
  return '/' + [lang, seg, slug].filter(Boolean).join('/');
}

/** Built-in product drawings a project can use instead of an uploaded cover. */
export const ILLUSTRATIONS = ['freight', 'clinic', 'orders', 'documents'];

export const BUDGETS = ['unsure', 'under-10k', '10k-30k', '30k-75k', 'over-75k'];
