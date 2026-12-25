import { LANG_LOCALE, type Lang } from '@butasoft/shared';
const AZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
/** Some browsers ship without Azerbaijani month names, which would also break hydration, so those are spelled out here. */
export function formatDate(iso: string, lang: Lang) {
  const d = new Date(iso);
  if (lang === 'az') return `${d.getUTCDate()} ${AZ_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return new Intl.DateTimeFormat(LANG_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}
