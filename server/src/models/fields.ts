import { Schema, type SchemaDefinition } from 'mongoose';
import { LANGS } from '@butasoft/shared';

/** { az, en, ru, tr } sub-document. New languages only need adding to the shared package. */
export const loc = (): any => new Schema(Object.fromEntries(LANGS.map((l) => [l, { type: String, default: '', trim: true }])), { _id: false });
export const locList = (): any => new Schema(Object.fromEntries(LANGS.map((l) => [l, { type: [String], default: [] }])), { _id: false });
export const L = (): any => ({ type: loc(), default: () => ({}) });
export const LL = (): any => ({ type: locList(), default: () => ({}) });

export const publishable: SchemaDefinition = {
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  /** Languages with complete content. An item is only listed in these. Computed on save. */
  locales: { type: [String], default: [] },
  order: { type: Number, default: 0 },
};
export const seo: SchemaDefinition = { seoTitle: L(), seoDescription: L() };

export function slugIndexes(schema: Schema) {
  for (const l of LANGS) schema.index({ [`slug.${l}`]: 1 }, { unique: true, partialFilterExpression: { [`slug.${l}`]: { $gt: '' } } });
}
