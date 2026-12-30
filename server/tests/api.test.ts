import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

process.env.MONGODB_URI = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/butasoft_test';
process.env.JWT_ACCESS_SECRET = 'test-only-secret-test-only-secret-0123456789';
process.env.SITE_URL = 'http://localhost:4000';
process.env.UPLOAD_DIR = (await import('node:os')).tmpdir() + '/butasoft-test-uploads';
process.env.SMTP_URL = '';

const { default: mongoose } = await import('mongoose');
const { default: request } = await import('supertest');
const { default: sharp } = await import('sharp');
const { createApp } = await import('../src/app.js');
const { connectDb } = await import('../src/config/db.js');
const M = await import('../src/models/index.js');
const { seed } = await import('../src/seed/run.js');
const { hashPassword } = await import('../src/services/auth.service.js');
const { recordVisit } = await import('../src/services/visit.service.js');

const app = createApp({ site: false });
const http = request(app);
const PASSWORD = 'fixture-password-1234';
const token: Record<string, string> = {};
const v1 = (p: string) => `/api/v1${p}`;
const as = (who: string) => ({ Authorization: `Bearer ${token[who]}` });
const L = (s: string) => ({ az: s, en: `${s} en`, ru: `${s} ru`, tr: `${s} tr` });

before(async () => {
  await connectDb();
  assert.match(mongoose.connection.name, /test/, 'refusing to drop a database that is not a test database');
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
  await seed();
  const passwordHash = await hashPassword(PASSWORD);
  for (const role of ['super_admin', 'admin', 'editor']) {
    await M.User.create({ name: role, email: `${role}@example.test`, role, passwordHash });
    const r = await http.post(v1('/auth/login')).send({ email: `${role}@example.test`, password: PASSWORD }).expect(200);
    token[role] = r.body.data.accessToken;
  }
});
after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

describe('public content', () => {
  it('serves each language on its own, with no field mixing', async () => {
    const az = (await http.get(v1('/public/services?lang=az')).expect(200)).body.data;
    const ru = (await http.get(v1('/public/services?lang=ru')).expect(200)).body.data;
    assert.equal(az.length, 13);
    assert.equal(ru.length, 13);
    assert.match(ru[0].title, /[а-я]/i);
    assert.doesNotMatch(az[0].title, /[а-я]/i);
  });
  it('defaults to Azerbaijani', async () => {
    const a = await http.get(v1('/public/services')), b = await http.get(v1('/public/services?lang=az'));
    assert.deepEqual(a.body.data, b.body.data);
  });
  it('returns slugs for every language of a detail page', async () => {
    const [s] = (await http.get(v1('/public/services?lang=en'))).body.data;
    const d = (await http.get(v1(`/public/services/${s.slug}?lang=en`)).expect(200)).body.data;
    assert.deepEqual(d.alternates.map((a: any) => a.lang), ['az', 'en', 'ru', 'tr']);
    await http.get(v1(`/public/services/${d.alternates[0].slug}?lang=az`)).expect(200);
  });
  it('searches and paginates articles', async () => {
    const r = await http.get(v1('/public/posts?lang=en&q=carpet&limit=1')).expect(200);
    assert.equal(r.body.data.length, 1);
    assert.ok(r.body.meta.total >= 1);
    assert.equal((await http.get(v1('/public/posts?lang=en&q=zzzzzz'))).body.meta.total, 0);
  });
  it('answers unknown items and endpoints with 404 and a consistent shape', async () => {
    for (const p of ['/public/projects/nope?lang=az', '/nope']) {
      const r = await http.get(v1(p)).expect(404);
      assert.equal(r.body.success, false);
      assert.ok(r.body.error.code);
    }
  });
  it('does not expose the notification address', async () => {
    await M.SiteSettings.updateOne({ _id: 'site' }, { notificationEmail: 'private@example.test' });
    assert.doesNotMatch(JSON.stringify((await http.get(v1('/public/bootstrap?lang=az'))).body), /private@example/);
  });
});

describe('contact form', () => {
  const good = { name: 'Aysel', email: 'aysel@example.test', message: 'Bizə anbar uçotu üçün sistem lazımdır.', consent: true, lang: 'az', elapsed: 9000 };
  it('stores a valid message', async () => {
    await http.post(v1('/public/contact')).send(good).expect(201);
    const m = await M.ContactMessage.findOne({ email: good.email }).lean();
    assert.equal(m?.status, 'new');
    assert.ok(m?.consentAt);
  });
  it('reports field errors', async () => {
    const r = await http.post(v1('/public/contact')).send({ ...good, email: 'x', message: 'short', consent: false }).expect(422);
    assert.deepEqual(r.body.error.fields, { email: 'email', message: 'message_short', consent: 'consent' });
  });
  it('accepts but never stores bot submissions', async () => {
    const n = await M.ContactMessage.countDocuments();
    await http.post(v1('/public/contact')).send({ ...good, website: 'http://spam.test' }).expect(201);
    await http.post(v1('/public/contact')).send({ ...good, elapsed: 100 }).expect(201);
    assert.equal(await M.ContactMessage.countDocuments(), n);
  });
  it('limits repeated submissions', async () => {
    let last = 0;
    for (let i = 0; i < 5; i++) last = (await http.post(v1('/public/contact')).send(good)).status;
    assert.equal(last, 429);
  });
});

describe('visit counter', () => {
  const visit = async (agent: string) => (await http.post(v1('/public/visits')).set('User-Agent', agent).expect(200)).body.data;
  it('counts a visitor once a day and ignores bots', async () => {
    assert.deepEqual(await visit('Mozilla/5.0 (compatible; Googlebot/2.1)'), { online: 0, today: 0, week: 0, month: 0, year: 0 });
    await visit('Browser A');
    assert.deepEqual(await visit('Browser A'), { online: 1, today: 1, week: 1, month: 1, year: 1 });
    await Promise.all(Array.from({ length: 5 }, () => visit('Browser B')));
    assert.deepEqual(await visit('Browser B'), { online: 2, today: 2, week: 2, month: 2, year: 2 });
  });
  it('adds up each period and forgets who has left', async () => {
    const day = (ago: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date(Date.now() - ago * 86_400_000));
    await M.VisitDay.insertMany([[6, 10], [7, 100], [29, 1000], [30, 10_000], [364, 100_000], [365, 1_000_000]].map(([ago, count]) => ({ _id: day(ago!), count })));
    await M.Visitor.updateMany({}, { lastSeen: new Date(Date.now() - 6 * 60_000) });
    assert.deepEqual(await visit('Browser A'), { online: 1, today: 2, week: 12, month: 1112, year: 111_112 });
  });
  it('stores no address or browser details', async () => {
    assert.doesNotMatch(JSON.stringify([await M.Visitor.find().lean(), await M.VisitTotal.find().lean()]), /127\.0\.0\.1|Browser/);
  });
  it('reports countries, devices, sources and real pages only', async () => {
    const phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
    await recordVisit('::ffff:8.8.8.8', phone, { path: '/az', referrer: 'https://www.google.az/search?q=secret' });
    await recordVisit('8.8.8.8', phone, { path: '/en', referrer: 'https://www.google.az/' });
    await recordVisit('8.8.8.8', phone, { path: '/not-a-page' });
    await recordVisit('8.8.8.8', phone, { path: { $ne: '' }, referrer: 'javascript:alert(1)' });
    const r = (await http.get(v1('/admin/visits?days=7')).set(as('editor')).expect(200)).body.data;
    const count = (list: { key: string; count: number }[], key: string) => list.find((x) => x.key === key)?.count;
    assert.deepEqual([count(r.countries, 'US'), count(r.devices, 'mobile'), count(r.sources, 'google.com'), count(r.pages, '/az'), count(r.pages, '/en'), count(r.pages, '/not-a-page')], [1, 1, 1, 1, 1, undefined]);
    assert.equal(r.daily.length, 7);
    assert.equal(r.daily.at(-1).count, r.totals.today);
    assert.doesNotMatch(JSON.stringify(r), /8\.8\.8\.8|secret/);
  });
  it('shows the visit log to a super admin only and deletes it after 14 days', async () => {
    await http.get(v1('/admin/visits/log')).expect(401);
    for (const who of ['admin', 'editor']) await http.get(v1('/admin/visits/log')).set(as(who)).expect(403);
    const r = (await http.get(v1('/admin/visits/log?q=8.8.8')).set(as('super_admin')).expect(200)).body;
    assert.equal(r.meta.total, 2);
    const { _id, at, ...row } = r.data[0];
    assert.deepEqual(row, { ip: '8.8.8.8', path: '/en', country: 'US', device: 'mobile', browser: 'Safari', system: 'iOS', source: 'google.com' });
    assert.equal((await M.PageView.collection.indexes()).find((i: any) => i.key.at)?.expireAfterSeconds, 14 * 86_400);
  });
});

describe('authentication', () => {
  it('gives the same answer for a wrong password and an unknown address', async () => {
    const a = await http.post(v1('/auth/login')).send({ email: 'admin@example.test', password: 'wrong' }).expect(401);
    const b = await http.post(v1('/auth/login')).send({ email: 'nobody@example.test', password: 'wrong' }).expect(401);
    assert.deepEqual(a.body, b.body);
  });
  it('rejects query operators in place of values', async () => {
    await http.post(v1('/auth/login')).send({ email: { $ne: null }, password: { $ne: null } }).expect(422);
  });
  it('requires a valid token', async () => {
    await http.get(v1('/admin/dashboard')).expect(401);
    await http.get(v1('/admin/dashboard')).set('Authorization', 'Bearer x.y.z').expect(401);
  });
  it('rotates refresh tokens and ends the session when an old one is replayed', async () => {
    const jar = (r: any) => r.headers['set-cookie'][0].split(';')[0];
    const login = await http.post(v1('/auth/login')).send({ email: 'editor@example.test', password: PASSWORD }).expect(200);
    assert.match(login.headers['set-cookie']![0]!, /HttpOnly.*SameSite=Strict/);
    const first = jar(login);
    const second = jar(await http.post(v1('/auth/refresh')).set('Cookie', first).expect(200));
    assert.notEqual(first, second);
    await M.RefreshToken.updateMany({ rotatedAt: { $ne: null } }, { rotatedAt: new Date(Date.now() - 60_000) });
    await http.post(v1('/auth/refresh')).set('Cookie', first).expect(401);
    await http.post(v1('/auth/refresh')).set('Cookie', second).expect(401);
  });
  it('never returns password hashes', async () => {
    assert.doesNotMatch(JSON.stringify((await http.get(v1('/admin/users')).set(as('super_admin')).expect(200)).body), /passwordHash|argon2/);
  });
});

describe('content management', () => {
  let id = '';
  it('creates a draft, builds slugs, and keeps it off the site', async () => {
    const r = await http.post(v1('/admin/projects')).set(as('editor')).send({ title: { az: 'Şəhər Xəritəsi', en: '', ru: 'Карта города', tr: '' } }).expect(201);
    id = r.body.data._id;
    assert.equal(r.body.data.slug.az, 'seher-xeritesi');
    assert.equal(r.body.data.slug.ru, 'karta-goroda');
    await http.get(v1('/public/projects/seher-xeritesi?lang=az')).expect(404);
  });
  it('stores a known illustration and rejects any other value', async () => {
    const r = await http.patch(v1(`/admin/projects/${id}`)).set(as('editor')).send({ illustration: 'orders' }).expect(200);
    assert.equal(r.body.data.illustration, 'orders');
    await http.patch(v1(`/admin/projects/${id}`)).set(as('editor')).send({ illustration: '<script>' }).expect(422);
  });
  it('does not let an editor publish', async () => {
    await http.patch(v1(`/admin/projects/${id}`)).set(as('editor')).send({ status: 'published' }).expect(403);
  });
  it('refuses to publish incomplete Azerbaijani content', async () => {
    const r = await http.patch(v1(`/admin/projects/${id}`)).set(as('admin')).send({ status: 'published' }).expect(422);
    assert.equal(r.body.error.fields['summary.az'], 'required_to_publish');
  });
  it('publishes only in the languages that are complete', async () => {
    await http.patch(v1(`/admin/projects/${id}`)).set(as('admin')).send({ status: 'published', summary: { az: 'Qısa', en: '', ru: '', tr: '' }, description: { az: 'Uzun', en: '', ru: '', tr: '' }, results: L('Secret figure') }).expect(200);
    const r = await http.get(v1('/public/projects/seher-xeritesi?lang=az')).expect(200);
    assert.equal(r.body.data.results, undefined, 'unverified results stay hidden');
    await http.get(v1('/public/projects/karta-goroda?lang=ru')).expect(404);
  });
  it('does not let an editor change published content', async () => {
    await http.patch(v1(`/admin/projects/${id}`)).set(as('editor')).send({ client: 'x' }).expect(403);
  });
  it('rejects a slug that is taken', async () => {
    const r = await http.post(v1('/admin/projects')).set(as('admin')).send({ title: L('B'), slug: { az: 'seher-xeritesi' } }).expect(409);
    assert.equal(r.body.error.fields['slug.az'], 'duplicate');
  });
  it('rejects unknown fields', async () => {
    await http.patch(v1(`/admin/projects/${id}`)).set(as('admin')).send({ locales: ['ru'] }).expect(422);
  });
  it('cleans article HTML', async () => {
    const r = await http.post(v1('/admin/posts')).set(as('admin')).send({ title: L('X'), body: { az: '<h2>A</h2><script>alert(1)</script><p onclick="x()">B <a href="javascript:x">c</a></p>' } }).expect(201);
    assert.doesNotMatch(r.body.data.body.az, /script|onclick|javascript/);
    assert.match(r.body.data.body.az, /<h2>A<\/h2>/);
  });
  it('requires confirmed consent before a testimonial is published', async () => {
    await http.post(v1('/admin/testimonials')).set(as('admin')).send({ author: 'A', quote: L('Q'), status: 'published' }).expect(422);
    assert.deepEqual((await http.get(v1('/public/testimonials?lang=az'))).body.data, []);
  });
  it('will not delete a category in use', async () => {
    const c = await M.ProjectCategory.findOne();
    await http.delete(v1(`/admin/project-categories/${c!._id}`)).set(as('admin')).expect(409);
  });
  it('filters, sorts and searches lists', async () => {
    const r = await http.get(v1('/admin/projects?status=published&sort=title.az&q=karvan')).set(as('admin')).expect(200);
    assert.equal(r.body.data.length, 1);
    await http.get(v1('/admin/projects?q=%5B(&status[$ne]=x')).set(as('admin')).expect(200);
  });
  it('applies copy edits to the site', async () => {
    await http.put(v1('/admin/translations/hero.title')).set(as('admin')).send({ values: { az: 'Yeni', en: '', ru: '', tr: '' } }).expect(200);
    assert.equal((await http.get(v1('/public/bootstrap?lang=az'))).body.data.overrides['hero.title'], 'Yeni');
    assert.equal((await http.get(v1('/public/bootstrap?lang=en'))).body.data.overrides['hero.title'], undefined);
  });
  it('deletes', async () => {
    await http.delete(v1(`/admin/projects/${id}`)).set(as('editor')).expect(403);
    await http.delete(v1(`/admin/projects/${id}`)).set(as('admin')).expect(200);
    await http.get(v1(`/admin/projects/${id}`)).set(as('admin')).expect(404);
  });
});

describe('media', () => {
  it('re-encodes images and refuses to delete one in use', async () => {
    const png = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#FF4B3E' } }).png().toBuffer();
    const r = await http.post(v1('/admin/media')).set(as('editor')).attach('file', png, 'şəkil.png').expect(201);
    const m = r.body.data;
    assert.equal(m.name, 'şəkil');
    assert.equal(m.mime, 'image/webp');
    assert.deepEqual(m.variants.map((x: any) => x.width), [640, 900]);
    await http.get(m.url).expect(200).expect('content-type', /webp/);
    const p = await M.Project.findOne();
    await http.patch(v1(`/admin/projects/${p!._id}`)).set(as('admin')).send({ cover: m._id }).expect(200);
    await http.delete(v1(`/admin/media/${m._id}`)).set(as('admin')).expect(409);
  });
  it('judges files by content, not by name', async () => {
    await http.post(v1('/admin/media')).set(as('admin')).attach('file', Buffer.from('<svg onload="x()"/>'), 'a.png').expect(415);
  });
});

describe('dashboard', () => {
  it('counts messages per day in Baku time, compares periods and leaves spam out', async () => {
    await M.ContactMessage.deleteMany({});
    const service = await M.Service.findOne().lean();
    const at = (daysAgo: number, status = 'new', extra = {}) => ({ name: 'A', email: 'a@example.test', message: 'x', consentAt: new Date(), status, createdAt: new Date(Date.now() - daysAgo * 86_400_000), ...extra });
    await M.ContactMessage.insertMany([at(0, 'new', { service: service!._id }), at(0, 'spam'), at(2, 'replied'), at(9), at(9), at(40)]);
    const get = async (q: string) => (await http.get(v1(`/admin/dashboard${q}`)).set(as('admin')).expect(200)).body.data.messages;
    const week = await get('?days=7');
    assert.deepEqual([week.total, week.previous, week.replied, week.unread], [2, 2, 1, 4]);
    assert.equal(week.daily.length, 7);
    assert.equal(week.daily.at(-1).date, new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date()));
    assert.equal(week.daily.at(-1).count, 1);
    assert.equal(week.byStatus.spam, 1);
    assert.equal(week.byService.find((x: any) => x.title)?.title.az, (service as any).title.az);
    assert.equal((await get('?days=84')).total, 5);
    assert.equal((await get('?days[$gt]=1')).daily.length, 30);
  });
  it('lists drafts, scheduled articles and missing translations', async () => {
    const draft = (await http.post(v1('/admin/posts')).set(as('admin')).send({ title: L('Panel qaralaması') }).expect(201)).body.data;
    const post = await M.Post.findOne({ status: 'published' });
    const { publishedAt, locales } = post as any;
    await M.Post.updateOne({ _id: post!._id }, { publishedAt: new Date(Date.now() + 86_400_000), locales: ['az'] });
    const d = (await http.get(v1('/admin/dashboard')).set(as('admin')).expect(200)).body.data;
    assert.ok(d.drafts.some((x: any) => x._id === draft._id && x.type === 'posts'));
    assert.deepEqual(d.scheduled.map((x: any) => x._id), [String(post!._id)]);
    assert.ok(d.untranslated.some((x: any) => x._id === String(post!._id)));
    await M.Post.updateOne({ _id: post!._id }, { publishedAt, locales });
    await http.delete(v1(`/admin/posts/${draft._id}`)).set(as('admin')).expect(200);
  });
});

describe('access control', () => {
  it('keeps editors out of messages, users and settings', async () => {
    for (const p of ['/admin/messages', '/admin/users', '/admin/settings']) await http.get(v1(p)).set(as('editor')).expect(403);
    const d = await http.get(v1('/admin/dashboard')).set(as('editor')).expect(200);
    assert.equal(d.body.data.messages, null);
    assert.equal(d.body.data.mail, null);
    assert.ok(!('email' in d.body.data.checklist));
    assert.ok(d.body.data.counts.projects.total > 0);
  });
  it('stops an admin from creating or editing a super admin', async () => {
    await http.post(v1('/admin/users')).set(as('admin')).send({ name: 'X', email: 'x@example.test', password: PASSWORD, role: 'super_admin' }).expect(403);
    const boss = await M.User.findOne({ role: 'super_admin' });
    await http.patch(v1(`/admin/users/${boss!._id}`)).set(as('admin')).send({ password: 'another-password-1' }).expect(403);
  });
  it('protects the last super admin', async () => {
    const boss = await M.User.findOne({ role: 'super_admin' });
    await http.patch(v1(`/admin/users/${boss!._id}`)).set(as('super_admin')).send({ active: false }).expect(409);
  });
  it('locks the super admin role', async () => {
    const role = await M.Role.findOne({ key: 'super_admin' });
    await http.patch(v1(`/admin/roles/${role!._id}`)).set(as('super_admin')).send({ permissions: [] }).expect(409);
  });
  it('ends a deactivated user\'s session at once', async () => {
    const u = await M.User.findOne({ role: 'editor' });
    await http.patch(v1(`/admin/users/${u!._id}`)).set(as('super_admin')).send({ active: false }).expect(200);
    await http.get(v1('/admin/dashboard')).set(as('editor')).expect(401);
  });
});
