import { createHmac, randomBytes } from 'node:crypto';
import { env } from '../config/env.js';
import { PageView, Visitor, VisitDay, VisitTotal } from '../models/index.js';
import { DAY, dayKey } from '../utils/days.js';
import { bus } from '../utils/events.js';
import { browserOf, countryOf, deviceOf, sourceOf, systemOf } from '../utils/visitor.js';
import { publicPaths } from './sitemap.service.js';

/** The site reports every two minutes, so one missed report does not drop a visitor from the count. */
const ONLINE_MS = 5 * 60_000;
/** Search engines run the page's scripts too, and would otherwise count as people. */
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|monitor/i;
const OWN_HOST = new URL(env.SITE_URL).hostname;
const isDuplicate = (err: unknown) => (err as { code?: number }).code === 11000;

let current: { day: string; salt: string } | undefined;
/** Each day has its own random salt, deleted once the day is over, so the hashes behind the count cannot be traced back to an address. */
async function saltFor(day: string): Promise<string> {
  if (current?.day === day) return current.salt;
  const open = () => VisitDay.findOneAndUpdate({ _id: day }, { $setOnInsert: { count: 0, salt: randomBytes(32).toString('hex') } }, { upsert: true, returnDocument: 'after' }).lean();
  const doc = await open().catch((err) => { if (isDuplicate(err)) return open(); throw err; });
  await VisitDay.updateMany({ _id: { $lt: day }, salt: { $exists: true } }, { $unset: { salt: 1 } });
  current = { day, salt: doc!.salt! };
  return current.salt;
}

/** Only real pages are recorded, so made-up addresses cannot fill the statistics. Rebuilt when content changes, or when a scheduled article may have appeared. */
let known: { at: number; paths: Set<string> } | undefined;
bus.on('content', () => { known = undefined; });
async function knownPage(path: unknown): Promise<string> {
  if (typeof path !== 'string' || path.length > 300) return '';
  if (!known || Date.now() - known.at > 10 * 60_000) known = { at: Date.now(), paths: new Set(await publicPaths()) };
  return known.paths.has(path) ? path : '';
}

const add = (day: string, totals: Record<string, string>) =>
  VisitTotal.bulkWrite(Object.entries(totals).map(([kind, key]) => ({ updateOne: { filter: { _id: `${day}|${kind}|${key}` }, update: { $inc: { count: 1 }, $setOnInsert: { day, kind, key } }, upsert: true } })), { ordered: false });

export interface View { path?: unknown; referrer?: unknown }
/** A visitor counts once a day, however many pages they open. A report without a page only says that they are still here. */
export async function recordVisit(address: string, agent: string, view: View = {}, now = new Date()) {
  if (!agent || BOT.test(agent)) return;
  const ip = address.replace(/^::ffff:/, ''), day = dayKey(now);
  const id = `${day}:${createHmac('sha256', await saltFor(day)).update(`${ip}\n${agent}`).digest('base64url')}`;
  const isNew = await Visitor.updateOne({ _id: id }, { $set: { day, lastSeen: now } }, { upsert: true })
    .then((r) => r.upsertedCount > 0, (err) => { if (isDuplicate(err)) return false; throw err; }); // two tabs opened at once; the other request has counted this visitor
  const country = countryOf(ip), device = deviceOf(agent), source = sourceOf(view.referrer, OWN_HOST);
  if (isNew) await Promise.all([VisitDay.updateOne({ _id: day }, { $inc: { count: 1 } }), add(day, { country, device, source })]);
  const path = await knownPage(view.path);
  if (path) await Promise.all([PageView.create({ at: now, ip, path, country, device, source, browser: browserOf(agent), system: systemOf(agent) }), add(day, { page: path })]);
}

const since = (days: number, now: Date) => dayKey(new Date(now.getTime() - (days - 1) * DAY));

/** Rolling periods, so the numbers do not fall back to zero every Monday or 1 January. */
export async function visitStats(now = new Date()) {
  const sum = (days: number) => ({ $sum: { $cond: [{ $gte: ['$_id', since(days, now)] }, '$count', 0] } });
  const [online, [totals]] = await Promise.all([
    Visitor.countDocuments({ day: dayKey(now), lastSeen: { $gt: new Date(now.getTime() - ONLINE_MS) } }),
    VisitDay.aggregate<{ today: number; week: number; month: number; year: number }>([
      { $match: { _id: { $gte: since(365, now) } } },
      { $group: { _id: null, today: sum(1), week: sum(7), month: sum(30), year: { $sum: '$count' } } },
      { $project: { _id: 0 } },
    ]),
  ]);
  return { online, ...(totals ?? { today: 0, week: 0, month: 0, year: 0 }) };
}

/** Totals for the admin panel. They hold no addresses, so they are kept after the visit log is gone. */
export async function visitReport(days: number, now = new Date()) {
  const from = since(days, now);
  const top = (kind: string) => VisitTotal.aggregate<{ key: string; count: number }>([
    { $match: { kind, day: { $gte: from } } }, { $group: { _id: '$key', count: { $sum: '$count' } } }, { $sort: { count: -1, _id: 1 } }, { $limit: 10 }, { $project: { _id: 0, key: '$_id', count: 1 } },
  ]);
  const [totals, perDay, countries, devices, sources, pages] = await Promise.all([visitStats(now), VisitDay.find({ _id: { $gte: from } }).select('count').lean(), top('country'), top('device'), top('source'), top('page')]);
  const counted = new Map(perDay.map((d) => [d._id, d.count]));
  const daily = Array.from({ length: days }, (_, i) => { const date = since(days - i, now); return { date, count: counted.get(date) ?? 0 }; });
  return { days, totals, daily, countries, devices, sources, pages };
}
