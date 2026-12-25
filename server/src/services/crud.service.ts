import { can } from '../config/permissions.js';
import type { Actor } from '../middlewares/auth.js';
import { conflict, forbidden, invalid, notFound } from '../utils/errors.js';
import { contentChanged } from '../utils/events.js';
import { escapeRegex } from '../utils/text.js';
import { prepare, type ResourceDef } from './resources.js';

export type Query = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export function paging(q: Query, max = 100) {
  const page = Math.max(1, Math.trunc(Number(q.page)) || 1);
  const limit = Math.min(max, Math.max(1, Math.trunc(Number(q.limit)) || 20));
  return { page, limit, skip: (page - 1) * limit };
}
export const pageMeta = (page: number, limit: number, total: number) => ({ page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });

export async function list(def: Pick<ResourceDef, 'model' | 'search' | 'sort' | 'defaultSort' | 'filters' | 'populate'>, q: Query) {
  const where: Record<string, unknown> = {};
  for (const [name, type] of Object.entries(def.filters)) {
    const v = str(q[name]);
    if (!v) continue;
    if (type === 'boolean') where[name] = v === 'true';
    else if (type === 'id') { if (/^[a-f\d]{24}$/i.test(v)) where[name] = v; }
    else where[name] = v;
  }
  const term = str(q.q).slice(0, 100);
  if (term) where.$or = def.search.map((f) => ({ [f]: { $regex: escapeRegex(term), $options: 'i' } }));
  const wanted = str(q.sort);
  const field = wanted.replace(/^-/, '');
  const sort: Record<string, 1 | -1> = def.sort.includes(field) ? { [field]: wanted.startsWith('-') ? -1 : 1, _id: 1 } : { ...def.defaultSort, _id: 1 };
  const { page, limit, skip } = paging(q);
  const [items, total] = await Promise.all([
    def.model.find(where).sort(sort).skip(skip).limit(limit).populate(def.populate ?? []).lean(),
    def.model.countDocuments(where),
  ]);
  return { items, meta: pageMeta(page, limit, total) };
}

export async function get(def: ResourceDef, id: string) {
  const doc = await def.model.findById(id).populate(def.populate ?? []).lean();
  if (!doc) throw notFound();
  return doc;
}

async function save(def: ResourceDef, doc: any, actor: Actor, wasPublished: boolean) {
  const publishes = doc.status === 'published';
  if ((publishes || wasPublished) && def.complete && !can(actor.permissions, 'content:publish')) throw forbidden('Publishing, or changing published content, needs the publish permission');
  prepare(def, doc);
  if (publishes && def.complete) {
    if (!doc.locales.includes('az')) throw invalid(Object.fromEntries(def.complete.filter((f) => !doc[f]?.az).map((f) => [`${f}.az`, 'required_to_publish'])));
    const blocked = def.publishGuard?.(doc);
    if (blocked) throw invalid(blocked);
  }
  await doc.save();
  contentChanged();
  return get(def, String(doc._id));
}

export const create = (def: ResourceDef, data: object, actor: Actor) => save(def, new def.model(data), actor, false);

export async function update(def: ResourceDef, id: string, data: object, actor: Actor) {
  const doc = await def.model.findById(id);
  if (!doc) throw notFound();
  const wasPublished = doc.status === 'published';
  doc.set(data);
  return save(def, doc, actor, wasPublished);
}

export async function remove(def: ResourceDef, id: string, actor: Actor) {
  const doc = await def.model.findById(id);
  if (!doc) throw notFound();
  if (doc.status === 'published' && !can(actor.permissions, 'content:publish')) throw forbidden();
  for (const u of def.usedIn ?? []) {
    const n = await u.model.countDocuments({ [u.path]: id });
    if (n) throw conflict('in_use', `Still used by ${n} item(s) in ${u.model.modelName}`);
  }
  await doc.deleteOne();
  contentChanged();
}
