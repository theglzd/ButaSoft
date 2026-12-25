import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Lang } from '@butasoft/shared';

const bundles = import.meta.glob<{ default: Record<string, unknown> }>('./locales/*.json');
export const loadBundle = async (lang: Lang) => (await bundles[`./locales/${lang}.json`]!()).default;

/**
 * One instance per document: on the server per request, in the browser per page load.
 * `overrides` are flat keys edited in the admin panel; they win over the bundled copy.
 */
export function createI18n(lang: Lang, bundle: Record<string, unknown>, overrides: Record<string, string> = {}): i18n {
  const instance = i18next.createInstance();
  instance.use(initReactI18next).init({ lng: lang, fallbackLng: false, initAsync: false, resources: { [lang]: { translation: structuredClone(bundle) } }, interpolation: { escapeValue: false }, react: { useSuspense: false } });
  for (const [key, value] of Object.entries(overrides)) instance.addResource(lang, 'translation', key, value);
  return instance;
}
