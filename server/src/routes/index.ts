import { Router, type RequestHandler } from 'express';
import multer from 'multer';
import { DEFAULT_LANG, isLang } from '@butasoft/shared';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import * as admin from '../controllers/admin.controller.js';
import * as auth from '../controllers/auth.controller.js';
import { crudController } from '../controllers/crud.controller.js';
import { authenticate, requires, superAdminOnly } from '../middlewares/auth.js';
import { apiNotFound } from '../middlewares/errors.js';
import { apiLimiter, contactLimiter, loginLimiter, refreshLimiter, uploadLimiter } from '../middlewares/rateLimit.js';
import { body } from '../middlewares/validate.js';
import { submitContact } from '../services/contact.service.js';
import { publicEndpoints } from '../services/public.service.js';
import { resources } from '../services/resources.js';
import { recordVisit, visitStats } from '../services/visit.service.js';
import { notFound } from '../utils/errors.js';
import { ok, send } from '../utils/http.js';
import * as access from '../validators/access.js';
import * as content from '../validators/content.js';

const validId: RequestHandler = (req, _res, next) => { if (!/^[a-f\d]{24}$/i.test(String(req.params.id))) throw notFound(); next(); };

/* Public: read-only content, the contact form and the visit counter. */
const pub = Router();
for (const [path, handler] of Object.entries(publicEndpoints)) {
  pub.get(path, async (req, res) => {
    const { data, meta } = await handler(req.params as Record<string, string>, req.query, isLang(req.query.lang) ? req.query.lang : DEFAULT_LANG);
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    ok(res, data, meta);
  });
}
pub.post('/contact', contactLimiter, body(access.contactSchema), send(async (req) => { await submitContact(req.body); return null; }, 201));
pub.post('/visits', send(async (req) => { await recordVisit(req.ip ?? '', req.get('user-agent') ?? '', req.body); return visitStats(); }));

const authRouter = Router();
authRouter.post('/login', loginLimiter, body(access.loginSchema), auth.login);
authRouter.post('/refresh', refreshLimiter, auth.refresh);
authRouter.post('/logout', auth.logout);
authRouter.post('/password', authenticate, loginLimiter, body(access.changePasswordSchema), auth.changePassword);

const adm = Router();
adm.use(authenticate, (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
adm.get('/dashboard', admin.dashboard);
adm.get('/visits', admin.visits.report);
adm.get('/visits/log', superAdminOnly, admin.visits.log);

for (const [name, def] of Object.entries(resources)) {
  const c = crudController(def);
  const p = def.permission;
  adm.get(`/${name}`, requires(`${p}:read`), c.list);
  adm.post(`/${name}`, requires(`${p}:write`), body(def.schema), c.create);
  adm.get(`/${name}/:id`, validId, requires(`${p}:read`), c.get);
  adm.patch(`/${name}/:id`, validId, requires(`${p}:write`), body(def.schema), c.update);
  adm.delete(`/${name}/:id`, validId, requires(`${p}:delete` as never), c.remove);
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: Math.max(env.MAX_IMAGE_MB, env.MAX_VIDEO_MB) * 1024 * 1024, files: 1, fields: 5 } });
adm.get('/media', requires('media:read'), admin.media.list);
adm.post('/media', requires('media:write'), uploadLimiter, upload.single('file'), admin.media.upload);
adm.patch('/media/:id', validId, requires('media:write'), body(content.mediaPatchSchema), admin.media.update);
adm.delete('/media/:id', validId, requires('media:delete'), admin.media.remove);

adm.get('/messages', requires('messages:read'), admin.messages.list);
adm.get('/messages/:id', validId, requires('messages:read'), admin.messages.get);
adm.patch('/messages/:id', validId, requires('messages:write'), body(access.messageUpdateSchema), admin.messages.update);
adm.delete('/messages/:id', validId, requires('messages:delete'), admin.messages.remove);

adm.get('/settings', requires('settings:read'), admin.settings.get);
adm.patch('/settings', requires('settings:write'), body(content.settingsSchema), admin.settings.update);
adm.get('/pages', requires('pages:read'), admin.pages.list);
adm.patch('/pages/:key', requires('pages:write'), body(content.pageSchema), admin.pages.update);
adm.get('/translations', requires('translations:read'), admin.translations.list);
adm.put('/translations/:key', requires('translations:write'), body(content.translationSchema), admin.translations.set);
adm.delete('/translations/:key', requires('translations:delete'), admin.translations.reset);

adm.get('/users', requires('users:read'), admin.userAdmin.list);
adm.post('/users', requires('users:write'), body(access.userCreateSchema), admin.userAdmin.create);
adm.get('/users/:id', validId, requires('users:read'), admin.userAdmin.get);
adm.patch('/users/:id', validId, requires('users:write'), body(access.userUpdateSchema), admin.userAdmin.update);
adm.delete('/users/:id', validId, requires('users:delete'), admin.userAdmin.remove);
adm.get('/roles', requires('roles:read'), admin.roles.list);
adm.patch('/roles/:id', validId, requires('roles:write'), body(access.roleUpdateSchema), admin.roles.update);

export const api = Router();
api.get('/health', (_req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.status(up ? 200 : 503).json({ success: up, data: { database: up ? 'up' : 'down' } });
});
api.use(apiLimiter);
api.use('/public', pub);
api.use('/auth', authRouter);
api.use('/admin', adm);
api.use(apiNotFound);
