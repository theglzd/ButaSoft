export type Lang = 'az' | 'en' | 'ru' | 'tr';
export type PageKey = 'home' | 'services' | 'projects' | 'about' | 'insights' | 'contact' | 'privacy';
export type Localized<T = string> = Record<Lang, T>;
export const LANGS: Lang[];
export const DEFAULT_LANG: Lang;
export const LANG_LOCALE: Record<Lang, string>;
export const ROUTES: Record<PageKey, Record<Lang, string>>;
export const PAGE_KEYS: PageKey[];
export const DETAIL_PAGES: PageKey[];
export function isLang(v: unknown): v is Lang;
export function buildPath(page: PageKey, lang: Lang, slug?: string): string;
export const BUDGETS: string[];

export type Illustration = 'freight' | 'clinic' | 'orders' | 'documents';
export const ILLUSTRATIONS: Illustration[];
