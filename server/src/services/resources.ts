import type { Model } from 'mongoose';
import type { ZodType } from 'zod';
import { LANGS } from '@butasoft/shared';
import type { Resource } from '../config/permissions.js';
import * as M from '../models/index.js';
import * as V from '../validators/content.js';
import { cleanHtml } from '../utils/sanitize.js';
import { readingMinutes, slugify } from '../utils/text.js';

export interface ResourceDef {
  model: Model<any>;
  schema: ZodType;
  permission: Resource;
  search: string[];
  sort: string[];
  defaultSort: Record<string, 1 | -1>;
  filters: Record<string, 'string' | 'id' | 'boolean'>;
  populate?: string[];
  /** Localized fields that must be filled for a language to count as complete. */
  complete?: string[];
  slugFrom?: string;
  before?: (doc: any) => void;
  /** Extra condition for publishing: returns a field error or null. */
  publishGuard?: (doc: any) => Record<string, string> | null;
  /** Where a document of this type may be referenced; deletion is refused while it is. */
  usedIn?: { model: Model<any>; path: string }[];
  public?: boolean;
}

const content = { filters: { status: 'string', featured: 'boolean' } as const, defaultSort: { order: 1, createdAt: -1 } as Record<string, 1 | -1> };
const titled = LANGS.map((l) => `title.${l}`);

export const resources: Record<string, ResourceDef> = {
  services: {
    model: M.Service, schema: V.serviceSchema, permission: 'services', search: titled, sort: ['order', 'title.az', 'updatedAt', 'status'], ...content,
    complete: ['title', 'summary', 'intro'], slugFrom: 'title', usedIn: [{ model: M.Project, path: 'services' }],
  },
  projects: {
    model: M.Project, schema: V.projectSchema, permission: 'projects', search: [...titled, 'client', 'technologies'], sort: ['order', 'title.az', 'updatedAt', 'status', 'year'], ...content,
    filters: { ...content.filters, category: 'id' }, populate: ['cover', 'gallery', 'category'], complete: ['title', 'summary', 'description'], slugFrom: 'title',
    usedIn: [{ model: M.Testimonial, path: 'project' }],
  },
  posts: {
    model: M.Post, schema: V.postSchema, permission: 'posts', search: [...titled, 'authorName'], sort: ['publishedAt', 'title.az', 'updatedAt', 'status'], ...content, defaultSort: { publishedAt: -1, createdAt: -1 },
    filters: { ...content.filters, category: 'id' }, populate: ['cover', 'category'], complete: ['title', 'excerpt', 'body'], slugFrom: 'title',
    before(doc) {
      for (const l of LANGS) if (doc.body?.[l]) doc.body[l] = cleanHtml(doc.body[l]);
      doc.readingTime = Object.fromEntries(LANGS.map((l) => [l, readingMinutes(doc.body?.[l] ?? '')]));
      if (doc.status === 'published') doc.publishedAt ??= new Date();
    },
  },
  'project-categories': {
    model: M.ProjectCategory, schema: V.categorySchema, permission: 'categories', search: LANGS.map((l) => `name.${l}`), sort: ['order', 'name.az'], defaultSort: { order: 1 }, filters: {}, slugFrom: 'name',
    usedIn: [{ model: M.Project, path: 'category' }],
  },
  'post-categories': {
    model: M.PostCategory, schema: V.categorySchema, permission: 'categories', search: LANGS.map((l) => `name.${l}`), sort: ['order', 'name.az'], defaultSort: { order: 1 }, filters: {}, slugFrom: 'name',
    usedIn: [{ model: M.Post, path: 'category' }],
  },
  testimonials: {
    model: M.Testimonial, schema: V.testimonialSchema, permission: 'testimonials', search: ['author', 'company'], sort: ['order', 'author', 'updatedAt'], ...content, filters: { status: 'string' }, complete: ['quote'],
    publishGuard: (d) => (d.consentConfirmed ? null : { consentConfirmed: 'consent_required' }),
  },
  team: { model: M.TeamMember, schema: V.teamSchema, permission: 'team', search: ['name'], sort: ['order', 'name', 'updatedAt'], ...content, filters: { status: 'string' }, populate: ['photo'], complete: ['position'] },
  navigation: { model: M.NavigationItem, schema: V.navigationSchema, permission: 'navigation', search: LANGS.map((l) => `label.${l}`), sort: ['order', 'location'], defaultSort: { location: -1, order: 1 }, filters: { location: 'string' } },
};

/** Fills blank slugs from titles and records which languages are ready to show. */
export function prepare(def: ResourceDef, doc: any) {
  if (def.slugFrom) for (const l of LANGS) if (doc[def.slugFrom]?.[l] && !doc.slug?.[l]) doc.set(`slug.${l}`, slugify(doc[def.slugFrom][l]));
  if (def.complete) doc.locales = LANGS.filter((l) => def.complete!.every((f) => String(doc[f]?.[l] ?? '').trim()));
  def.before?.(doc);
}
