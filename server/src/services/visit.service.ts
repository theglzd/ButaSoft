import { createHmac, randomBytes } from 'node:crypto';
import { Visitor, VisitDay } from '../models/index.js';
import { DAY, dayKey } from '../utils/days.js';

/** The site reports every two minutes, so one missed report does not drop a visitor from the count. */
const ONLINE_MS = 5 * 60_000;
/** Search engines run the page's scripts too, and would otherwise count as people. */
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|monitor/i;
const isDuplicate = (err: unknown) => (err as { code?: number }).code === 11000;

let current: { day: string; salt: string } | undefined;
/** Each day has its own random salt, deleted once the day is over: visitors cannot be followed from day to day or traced back to an address. */
async function saltFor(day: string): Promise<string> {
  if (current?.day === day) return current.salt;
  const open = () => VisitDay.findOneAndUpdate({ _id: day }, { $setOnInsert: { count: 0, salt: randomBytes(32).toString('hex') } }, { upsert: true, returnDocument: 'after' }).lean();
  const doc = await open().catch((err) => { if (isDuplicate(err)) return open(); throw err; });
  await VisitDay.updateMany({ _id: { $lt: day }, salt: { $exists: true } }, { $unset: { salt: 1 } });
  current = { day, salt: doc!.salt! };
  return current.salt;
}

/** A visitor counts once a day, however many pages they open. */
export async function recordVisit(ip: string, agent: string, now = new Date()) {
  if (!agent || BOT.test(agent)) return;
  const day = dayKey(now);
  const id = `${day}:${createHmac('sha256', await saltFor(day)).update(`${ip}\n${agent}`).digest('base64url')}`;
  try {
    const { upsertedCount } = await Visitor.updateOne({ _id: id }, { $set: { day, lastSeen: now } }, { upsert: true });
    if (upsertedCount) await VisitDay.updateOne({ _id: day }, { $inc: { count: 1 } });
  } catch (err) {
    if (!isDuplicate(err)) throw err; // two tabs opened at once; the other request has counted this visitor
  }
}

/** Rolling periods, so the numbers do not fall back to zero every Monday or 1 January. */
export async function visitStats(now = new Date()) {
  const since = (days: number) => dayKey(new Date(now.getTime() - (days - 1) * DAY));
  const sum = (days: number) => ({ $sum: { $cond: [{ $gte: ['$_id', since(days)] }, '$count', 0] } });
  const [online, [totals]] = await Promise.all([
    Visitor.countDocuments({ day: dayKey(now), lastSeen: { $gt: new Date(now.getTime() - ONLINE_MS) } }),
    VisitDay.aggregate<{ today: number; week: number; month: number; year: number }>([
      { $match: { _id: { $gte: since(365) } } },
      { $group: { _id: null, today: sum(1), week: sum(7), month: sum(30), year: { $sum: '$count' } } },
      { $project: { _id: 0 } },
    ]),
  ]);
  return { online, ...(totals ?? { today: 0, week: 0, month: 0, year: 0 }) };
}
