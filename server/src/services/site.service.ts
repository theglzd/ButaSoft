import { can } from '../config/permissions.js';
import * as M from '../models/index.js';
import { notFound } from '../utils/errors.js';
import { contentChanged } from '../utils/events.js';
import { cleanHtml } from '../utils/sanitize.js';
import { LANGS, type PageKey } from '@butasoft/shared';

export const getSettings = async () => (await M.SiteSettings.findById('site').populate('ogImage').lean()) ?? (await M.SiteSettings.create({ _id: 'site' })).toObject();
export async function updateSettings(data: object) {
  const doc = (await M.SiteSettings.findById('site')) ?? new M.SiteSettings({ _id: 'site' });
  doc.set(data);
  await doc.save();
  contentChanged();
  return getSettings();
}

export const listPages = () => M.Page.find().populate('ogImage').lean();
export async function updatePage(key: PageKey, data: any) {
  const doc = await M.Page.findOne({ key });
  if (!doc) throw notFound('Page');
  if (data.body) for (const l of LANGS) if (data.body[l]) data.body[l] = cleanHtml(data.body[l]);
  doc.set(data);
  await doc.save();
  contentChanged();
  return M.Page.findOne({ key }).populate('ogImage').lean();
}

export const listTranslations = () => M.Translation.find().sort({ key: 1 }).lean();
export async function setTranslation(key: string, values: object) {
  const doc = await M.Translation.findOneAndUpdate({ key }, { values }, { upsert: true, returnDocument: 'after' }).lean();
  contentChanged();
  return doc;
}
export async function resetTranslation(key: string) {
  await M.Translation.deleteOne({ key });
  contentChanged();
}

/** Only includes what the signed-in role may see. */
export async function dashboard(permissions: string[]) {
  const status = async (m: any) => ({ total: await m.countDocuments(), published: await m.countDocuments({ status: 'published' }) });
  const [projects, services, posts, media, newMessages, recent, settings, demo] = await Promise.all([
    status(M.Project), status(M.Service), status(M.Post), M.Media.countDocuments(),
    M.ContactMessage.countDocuments({ status: 'new' }),
    M.ContactMessage.find({ status: { $ne: 'spam' } }).sort({ createdAt: -1 }).limit(5).select('name company createdAt status').lean(),
    getSettings(), M.Project.countDocuments({ isDemo: true, status: 'published' }),
  ]);
  const s: any = settings;
  const partial = async (m: any) => m.countDocuments({ status: 'published', $expr: { $lt: [{ $size: '$locales' }, LANGS.length] } });
  const seesMessages = can(permissions, 'messages:read');
  return {
    counts: { projects, services, posts, media, newMessages: seesMessages ? newMessages : null },
    recentMessages: seesMessages ? recent : [],
    checklist: {
      email: !!s.email, phone: !!s.phone, address: !!s.address?.az, social: s.social.length > 0, legalName: !!s.legalName,
      realProjects: demo === 0, translationsComplete: (await partial(M.Project)) + (await partial(M.Service)) + (await partial(M.Post)) === 0,
    },
  };
}
