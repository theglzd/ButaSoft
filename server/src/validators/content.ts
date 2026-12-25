import { z } from 'zod';
import { ILLUSTRATIONS, PAGE_KEYS } from '@butasoft/shared';
import { httpUrl, locSlug, locText, locTextList, objectId, refId, text } from './fields.js';

const publish = { status: z.enum(['draft', 'published']), order: z.number().int().min(-9999).max(9999) };
const seo = { seoTitle: locText(120), seoDescription: locText(320) };
const tags = z.array(text(60).min(1)).max(30);

/** Every field is optional: create and update share a schema, completeness is enforced when publishing. */
export const serviceSchema = z.strictObject({
  title: locText(140), slug: locSlug, summary: locText(400), intro: locText(1500), value: locText(1500),
  capabilities: locTextList(), useCases: locTextList(), technologies: tags, featured: z.boolean(), ...publish, ...seo,
}).partial();

export const projectSchema = z.strictObject({
  title: locText(140), slug: locSlug, summary: locText(400), description: locText(4000), challenge: locText(4000), solution: locText(4000), results: locText(4000),
  resultsVerified: z.boolean(), isDemo: z.boolean(), illustration: z.enum(['', ...ILLUSTRATIONS] as [string, ...string[]]), client: text(140), year: z.number().int().min(1990).max(2100).nullable(), url: httpUrl,
  category: refId, services: z.array(objectId).max(12), technologies: tags, cover: refId, gallery: z.array(objectId).max(30), featured: z.boolean(), ...publish, ...seo,
}).partial();

export const postSchema = z.strictObject({
  title: locText(200), slug: locSlug, excerpt: locText(500), body: locText(80_000), category: refId, authorName: text(120), cover: refId,
  featured: z.boolean(), publishedAt: z.iso.datetime({ offset: true }).nullable(), ...publish, ...seo,
}).partial();

export const categorySchema = z.strictObject({ name: locText(80), slug: locSlug, order: publish.order }).partial();

export const testimonialSchema = z.strictObject({
  author: text(120).min(1), role: locText(120), company: text(120), quote: locText(1200), project: refId, consentConfirmed: z.boolean(), ...publish,
}).partial();

export const teamSchema = z.strictObject({ name: text(120).min(1), position: locText(120), bio: locText(1200), photo: refId, link: httpUrl, ...publish }).partial();

export const navigationSchema = z.strictObject({
  label: locText(60), location: z.enum(['header', 'footer']), type: z.enum(['page', 'url']), page: z.enum([...PAGE_KEYS, '']), url: httpUrl, order: publish.order, visible: z.boolean(),
}).partial();

export const pageSchema = z.strictObject({ title: locText(120), description: locText(320), body: locText(60_000), ogImage: refId }).partial();
export const translationSchema = z.strictObject({ values: locText(4000) });
export const mediaPatchSchema = z.strictObject({ name: text(160).min(1), alt: locText(300) }).partial();

export const settingsSchema = z.strictObject({
  companyName: text(80).min(1), legalName: text(160), email: z.union([z.literal(''), z.email()]), phone: z.string().trim().max(40).regex(/^[+\d\s()-]*$/),
  address: locText(300), workingHours: locText(160), social: z.array(z.strictObject({ label: text(40).min(1), url: z.url({ protocol: /^https?$/ }) })).max(10),
  notificationEmail: z.union([z.literal(''), z.email()]), ogImage: refId,
}).partial();
