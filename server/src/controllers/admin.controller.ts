import type { RequestHandler } from 'express';
import type { PageKey } from '@butasoft/shared';
import { PERMISSIONS } from '../config/permissions.js';
import { ContactMessage, Media, PageView, Role, User } from '../models/index.js';
import { list } from '../services/crud.service.js';
import { deleteMedia, storeUpload } from '../services/media.service.js';
import { dashboard as buildDashboard, RANGES } from '../services/dashboard.service.js';
import * as site from '../services/site.service.js';
import * as users from '../services/user.service.js';
import { visitReport } from '../services/visit.service.js';
import { contentChanged } from '../utils/events.js';
import { invalid, notFound } from '../utils/errors.js';
import { ok, param, send } from '../utils/http.js';

type ListDef = Parameters<typeof list>[0];
const listOf = (def: ListDef): RequestHandler => async (req, res) => {
  const { items, meta } = await list(def, req.query);
  ok(res, items, meta);
};

const range = (days: unknown) => RANGES.find((d) => String(d) === days) ?? 30;
export const dashboard = send((req) => buildDashboard(req.actor!.permissions, range(req.query.days)));

export const visits = {
  report: send((req) => visitReport(range(req.query.days))),
  log: listOf({ model: PageView, search: ['ip', 'path'], sort: ['at'], defaultSort: { at: -1 }, filters: { country: 'string', device: 'string' } }),
};

export const media = {
  list: listOf({ model: Media, search: ['name', 'alt.az', 'alt.en'], sort: ['createdAt', 'name', 'size'], defaultSort: { createdAt: -1 }, filters: { kind: 'string' } }),
  upload: send(async (req) => {
    if (!req.file) throw invalid({ file: 'required' });
    return storeUpload(req.file, req.actor!.id);
  }, 201),
  update: send(async (req) => {
    const doc = await Media.findByIdAndUpdate(param(req, 'id'), req.body, { returnDocument: 'after' }).lean();
    if (!doc) throw notFound('Media');
    contentChanged();
    return doc;
  }),
  remove: send(async (req) => { await deleteMedia(param(req, 'id')); return null; }),
};

export const messages = {
  list: listOf({ model: ContactMessage, search: ['name', 'email', 'company', 'message'], sort: ['createdAt', 'name', 'status'], defaultSort: { createdAt: -1 }, filters: { status: 'string' }, populate: ['service'] }),
  get: send(async (req) => {
    const doc = await ContactMessage.findById(param(req, 'id')).populate('service', 'title').lean();
    if (!doc) throw notFound('Message');
    return doc;
  }),
  update: send(async (req) => {
    const doc = await ContactMessage.findByIdAndUpdate(param(req, 'id'), req.body, { returnDocument: 'after', runValidators: true }).populate('service', 'title').lean();
    if (!doc) throw notFound('Message');
    return doc;
  }),
  remove: send(async (req) => {
    if (!(await ContactMessage.findByIdAndDelete(param(req, 'id')))) throw notFound('Message');
    return null;
  }),
};

export const settings = { get: send(() => site.getSettings()), update: send((req) => site.updateSettings(req.body)) };
export const pages = { list: send(() => site.listPages()), update: send((req) => site.updatePage(param(req, 'key') as PageKey, req.body)) };
export const translations = {
  list: send(() => site.listTranslations()),
  set: send((req) => site.setTranslation(param(req, 'key'), req.body.values)),
  reset: send(async (req) => { await site.resetTranslation(param(req, 'key')); return null; }),
};

export const userAdmin = {
  list: listOf({ model: User, search: ['name', 'email'], sort: ['name', 'email', 'lastLoginAt', 'createdAt'], defaultSort: { createdAt: 1 }, filters: { role: 'string', active: 'boolean' } }),
  get: send(async (req) => {
    const doc = await User.findById(param(req, 'id')).lean();
    if (!doc) throw notFound('User');
    return doc;
  }),
  create: send((req) => users.createUser(req.actor!, req.body), 201),
  update: send((req) => users.updateUser(req.actor!, param(req, 'id'), req.body)),
  remove: send(async (req) => { await users.deleteUser(req.actor!, param(req, 'id')); return null; }),
};
export const roles = {
  list: send(async () => ({ roles: await Role.find().sort({ createdAt: 1 }).lean(), permissions: PERMISSIONS })),
  update: send((req) => users.updateRole(param(req, 'id'), req.body)),
};
