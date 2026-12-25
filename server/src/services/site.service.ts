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

