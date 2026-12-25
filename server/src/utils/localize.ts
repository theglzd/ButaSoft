import { LANGS, type Lang } from '@butasoft/shared';

const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;

/** Collapses every { az, en, ru, tr } leaf in a lean document to the requested language. */
export function localize(value: unknown, lang: Lang): any {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang));
  if (!isPlain(value)) return value;
  const keys = Object.keys(value);
  if (keys.length && keys.length <= LANGS.length && keys.every((k) => (LANGS as string[]).includes(k))) return value[lang] ?? '';
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang)]));
}
