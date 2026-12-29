import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Reader, type CountryResponse } from 'mmdb-lib';

/** Looked up in a file on this server: visitor addresses are never sent to another service. `npm update` refreshes the file. */
const countries = new Reader<CountryResponse & { country_code?: string }>(readFileSync(createRequire(import.meta.url).resolve('@ip-location-db/geo-whois-asn-country-mmdb/geo-whois-asn-country.mmdb')));
export function countryOf(ip: string) {
  try { return countries.get(ip)?.country_code ?? ''; } catch { return ''; }
}

/** Order matters: most browsers also name the ones they are based on. */
const BROWSERS: [RegExp, string][] = [[/Instagram/, 'Instagram'], [/FBAN|FBAV/, 'Facebook'], [/Edg/, 'Edge'], [/OPR|Opera/, 'Opera'], [/YaBrowser/, 'Yandex'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']];
const SYSTEMS: [RegExp, string][] = [[/iPhone|iPad|iPod/, 'iOS'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'macOS'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux']];
const first = (list: [RegExp, string][], ua: string) => list.find(([re]) => re.test(ua))?.[1] ?? '';
export const browserOf = (ua: string) => first(BROWSERS, ua);
export const systemOf = (ua: string) => first(SYSTEMS, ua);
export const deviceOf = (ua: string) => (/iPad|Tablet|Android(?!.*Mobile)/.test(ua) ? 'tablet' : /Mobi|iPhone|Android/.test(ua) ? 'mobile' : 'desktop');

/** The referring site's name only, never the full address. Empty when the visitor came directly or from this site. */
export function sourceOf(referrer: unknown, ownHost: string) {
  if (typeof referrer !== 'string' || !referrer) return '';
  let host: string;
  try { host = new URL(referrer.slice(0, 2000)).hostname.toLowerCase(); } catch { return ''; }
  host = host.replace(/^(www|m|l|lm|out)\./, '');
  if (!/^[a-z\d.-]+\.[a-z\d-]+$/.test(host) || host.length > 100 || host === ownHost.replace(/^www\./, '')) return '';
  return /^google\.[a-z.]+$/.test(host) ? 'google.com' : host;
}
