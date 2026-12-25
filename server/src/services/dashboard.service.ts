import { LANGS } from '@butasoft/shared';
import { env } from '../config/env.js';
import { can, type Permission } from '../config/permissions.js';
import * as M from '../models/index.js';
import { getSettings } from './site.service.js';

export const RANGES = [7, 30, 84] as const;
/** Days are counted where the company works, not where the server runs. Baku has no daylight saving time. */
const TZ = 'Asia/Baku', DAY = 86_400_000;
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);

const CONTENT: Record<string, { model: any; label: string }> = {
  projects: { model: M.Project, label: 'title' }, services: { model: M.Service, label: 'title' }, posts: { model: M.Post, label: 'title' },
  testimonials: { model: M.Testimonial, label: 'author' }, team: { model: M.TeamMember, label: 'name' },
};

async function messageStats(days: number) {
  const today = new Date(`${dayKey(new Date())}T00:00:00+04:00`).getTime();
  const from = new Date(today - (days - 1) * DAY), before = new Date(from.getTime() - days * DAY);
  const real = { status: { $ne: 'spam' as const } }, inRange = { createdAt: { $gte: from } };
  const [total, previous, replied, unread, perDay, perStatus, perService, recent] = await Promise.all([
    M.ContactMessage.countDocuments({ ...inRange, ...real }),
    M.ContactMessage.countDocuments({ createdAt: { $gte: before, $lt: from }, ...real }),
    M.ContactMessage.countDocuments({ ...inRange, status: 'replied' }),
    M.ContactMessage.countDocuments({ status: 'new' }),
    M.ContactMessage.aggregate([{ $match: { ...inRange, ...real } }, { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: TZ } }, n: { $sum: 1 } } }]),
    M.ContactMessage.aggregate([{ $match: inRange }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    M.ContactMessage.aggregate([{ $match: { ...inRange, ...real } }, { $group: { _id: '$service', n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }]),
    M.ContactMessage.find(real).sort({ createdAt: -1 }).limit(6).select('name company email createdAt status').lean(),
  ]);
  const counted = new Map(perDay.map((d) => [d._id, d.n]));
  const titles = new Map((await M.Service.find({ _id: { $in: perService.map((x) => x._id).filter(Boolean) } }).select('title').lean()).map((x: any) => [String(x._id), x.title]));
  return {
    total, previous, replied, unread, recent,
    daily: Array.from({ length: days }, (_, i) => { const date = dayKey(new Date(from.getTime() + i * DAY)); return { date, count: counted.get(date) ?? 0 }; }),
    byStatus: Object.fromEntries(perStatus.map((x) => [x._id, x.n])) as Record<string, number>,
    byService: perService.map((x) => ({ title: titles.get(String(x._id)) ?? null, count: x.n as number })),
  };
}

/** Only includes what the signed-in role may see. */
export async function dashboard(permissions: string[], days: number) {
  const sees = (r: string) => can(permissions, `${r}:read` as Permission);
  const visible = Object.entries(CONTENT).filter(([name]) => sees(name));
  const now = new Date();
  const items = async (filter: object, sort: Record<string, 1 | -1>, limit: number, only = visible) =>
    (await Promise.all(only.map(async ([type, { model, label }]) =>
      (await model.find(filter).sort(sort).limit(limit).select(`${label} status locales updatedAt publishedAt`).lean())
        .map((d: any) => ({ _id: d._id, type, title: d[label], status: d.status, locales: d.locales, updatedAt: d.updatedAt, publishedAt: d.publishedAt })))))
      .flat().sort((a: any, b: any) => (Object.entries(sort)[0]![1]) * (+a[Object.keys(sort)[0]!] - +b[Object.keys(sort)[0]!])).slice(0, limit);
  const partial = { status: 'published', $expr: { $lt: [{ $size: '$locales' }, LANGS.length] } };
  const translated = visible.filter(([n]) => n !== 'team' && n !== 'testimonials');
  const posts = visible.filter(([n]) => n === 'posts');

  const [messages, counts, drafts, scheduled, untranslated, activity, storage, settings, demo] = await Promise.all([
    sees('messages') ? messageStats(days) : null,
    Promise.all(visible.map(async ([name, { model }]) => [name, { total: await model.countDocuments(), published: await model.countDocuments({ status: 'published' }) }] as const)).then(Object.fromEntries),
    items({ status: 'draft' }, { updatedAt: -1 }, 6),
    items({ status: 'published', publishedAt: { $gt: now } }, { publishedAt: 1 }, 6, posts),
    items(partial, { updatedAt: -1 }, 6, translated),
    items({}, { updatedAt: -1 }, 6),
    sees('media') ? M.Media.aggregate([{ $group: { _id: null, files: { $sum: 1 }, bytes: { $sum: '$size' } } }]) : null,
    sees('settings') ? getSettings() : null,
    sees('projects') ? M.Project.countDocuments({ isDemo: true, status: 'published' }) : 0,
  ]);
  const s: any = settings;
  return {
    days, messages, counts, drafts, scheduled, untranslated, activity,
    media: storage && { files: storage[0]?.files ?? 0, bytes: storage[0]?.bytes ?? 0 },
    checklist: {
      ...(s && { email: !!s.email, phone: !!s.phone, address: !!s.address?.az, social: s.social.length > 0, legalName: !!s.legalName }),
      ...(sees('projects') && { realProjects: demo === 0 }),
    },
    /** Whether new messages are also sent by email: needs both the server's SMTP address and a recipient. */
    mail: s && { smtp: !!env.SMTP_URL, recipient: !!s.notificationEmail },
  };
}
