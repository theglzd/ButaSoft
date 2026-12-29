import { Schema, model, type InferSchemaType } from 'mongoose';
import { ILLUSTRATIONS, BUDGETS, LANGS, PAGE_KEYS } from '@butasoft/shared';
import { L, LL, publishable, seo, slugIndexes } from './fields.js';

const opts = { timestamps: true } as const;
const ref = (name: string) => ({ type: Schema.Types.ObjectId, ref: name });
const media = { ...ref('Media'), default: null };

/* ---------- Access ---------- */
const roleSchema = new Schema({
  key: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  permissions: { type: [String], default: [] },
}, opts);
export const Role = model('Role', roleSchema);

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, required: true, index: true },
  active: { type: Boolean, default: true },
  /** Bumped to invalidate every access token already issued. */
  tokenVersion: { type: Number, default: 0 },
  lastLoginAt: Date,
}, opts);
export const User = model('User', userSchema);
export type UserDoc = InferSchemaType<typeof userSchema>;

const refreshSchema = new Schema({
  user: { ...ref('User'), required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  family: { type: String, required: true, index: true },
  rotatedAt: Date,
  expiresAt: { type: Date, required: true, expires: 0 },
}, opts);
export const RefreshToken = model('RefreshToken', refreshSchema);

/* ---------- Media ---------- */
const mediaSchema = new Schema({
  kind: { type: String, enum: ['image', 'video'], required: true, index: true },
  name: { type: String, required: true, trim: true },
  url: { type: String, required: true },
  variants: [{ _id: false, width: Number, url: String }],
  mime: String, size: Number, width: Number, height: Number,
  alt: L(),
  uploadedBy: ref('User'),
}, opts);
export const Media = model('Media', mediaSchema);

/* ---------- Content ---------- */
const serviceSchema = new Schema({
  title: L(), slug: L(), summary: L(), intro: L(), value: L(),
  capabilities: LL(), useCases: LL(),
  technologies: { type: [String], default: [] },
  featured: { type: Boolean, default: false },
  ...publishable, ...seo,
}, opts);
slugIndexes(serviceSchema);
serviceSchema.index({ status: 1, order: 1 });
export const Service = model('Service', serviceSchema);

const categoryFields = { name: L(), slug: L(), order: { type: Number, default: 0 } };
const projectCategorySchema = new Schema(categoryFields, opts);
slugIndexes(projectCategorySchema);
export const ProjectCategory = model('ProjectCategory', projectCategorySchema);
const postCategorySchema = new Schema(categoryFields, opts);
slugIndexes(postCategorySchema);
export const PostCategory = model('PostCategory', postCategorySchema);

const projectSchema = new Schema({
  title: L(), slug: L(), summary: L(), description: L(), challenge: L(), solution: L(), results: L(),
  /** Results are only shown publicly when someone has confirmed them. */
  resultsVerified: { type: Boolean, default: false },
  isDemo: { type: Boolean, default: false },
  illustration: { type: String, enum: ['', ...ILLUSTRATIONS], default: '' },
  client: { type: String, default: '', trim: true },
  year: Number,
  url: { type: String, default: '' },
  category: { ...ref('ProjectCategory'), index: true, default: null },
  services: [ref('Service')],
  technologies: { type: [String], default: [] },
  cover: media,
  gallery: [ref('Media')],
  featured: { type: Boolean, default: false },
  ...publishable, ...seo,
}, opts);
slugIndexes(projectSchema);
projectSchema.index({ status: 1, featured: -1, order: 1 });
export const Project = model('Project', projectSchema);

const postSchema = new Schema({
  title: L(), slug: L(), excerpt: L(), body: L(),
  readingTime: { type: Object, default: {} },
  category: { ...ref('PostCategory'), index: true, default: null },
  authorName: { type: String, default: '', trim: true },
  cover: media,
  featured: { type: Boolean, default: false },
  publishedAt: Date,
  ...publishable, ...seo,
}, opts);
slugIndexes(postSchema);
postSchema.index({ status: 1, publishedAt: -1 });
export const Post = model('Post', postSchema);

const testimonialSchema = new Schema({
  author: { type: String, required: true, trim: true }, role: L(), company: { type: String, default: '', trim: true }, quote: L(),
  project: { ...ref('Project'), default: null },
  /** Must be true before publishing: a real person said this and agreed to its use. */
  consentConfirmed: { type: Boolean, default: false },
  ...publishable,
}, opts);
export const Testimonial = model('Testimonial', testimonialSchema);

const teamSchema = new Schema({
  name: { type: String, required: true, trim: true }, position: L(), bio: L(), photo: media, link: { type: String, default: '' },
  ...publishable,
}, opts);
export const TeamMember = model('TeamMember', teamSchema);

/* ---------- Site ---------- */
const pageSchema = new Schema({
  key: { type: String, enum: PAGE_KEYS, required: true, unique: true },
  title: L(), description: L(), body: L(), ogImage: media,
}, opts);
export const Page = model('Page', pageSchema);

const navSchema = new Schema({
  label: L(),
  location: { type: String, enum: ['header', 'footer'], required: true },
  type: { type: String, enum: ['page', 'url'], default: 'page' },
  page: { type: String, enum: [...PAGE_KEYS, ''], default: '' },
  url: { type: String, default: '' },
  order: { type: Number, default: 0 },
  visible: { type: Boolean, default: true },
}, opts);
navSchema.index({ location: 1, order: 1 });
export const NavigationItem = model('NavigationItem', navSchema, 'navigation');

const translationSchema = new Schema({ key: { type: String, required: true, unique: true }, values: L() }, opts);
export const Translation = model('Translation', translationSchema);

const settingsSchema = new Schema({
  _id: { type: String, default: 'site' },
  companyName: { type: String, default: 'ButaSoft' }, legalName: { type: String, default: '' },
  email: { type: String, default: '' }, phone: { type: String, default: '' },
  address: L(), workingHours: L(),
  social: [{ _id: false, label: String, url: String }],
  notificationEmail: { type: String, default: '' },
  ogImage: media,
}, opts);
export const SiteSettings = model('SiteSettings', settingsSchema, 'sitesettings');

const messageSchema = new Schema({
  name: { type: String, required: true }, email: { type: String, required: true }, company: { type: String, default: '' },
  service: { ...ref('Service'), default: null },
  budget: { type: String, enum: ['', ...BUDGETS], default: '' },
  message: { type: String, required: true },
  lang: { type: String, enum: LANGS },
  consentAt: { type: Date, required: true },
  status: { type: String, enum: ['new', 'read', 'replied', 'archived', 'spam'], default: 'new' },
  notes: { type: String, default: '' },
}, opts);
messageSchema.index({ status: 1, createdAt: -1 });
messageSchema.index({ createdAt: -1 });
export const ContactMessage = model('ContactMessage', messageSchema);

/* ---------- Visits ---------- */
/** Holds a one-way hash, never an address, and is removed two days after the visitor was last seen. */
const visitorSchema = new Schema({ _id: { type: String, required: true }, day: { type: String, required: true }, lastSeen: { type: Date, required: true } }, { versionKey: false });
visitorSchema.index({ lastSeen: 1 }, { expireAfterSeconds: 2 * 86_400 });
export const Visitor = model('Visitor', visitorSchema);

const visitDaySchema = new Schema({ _id: { type: String, required: true }, count: { type: Number, default: 0 }, salt: String }, { versionKey: false });
export const VisitDay = model('VisitDay', visitDaySchema);

/** Visits per day by country, device, source and page. No addresses. */
const visitTotalSchema = new Schema({ _id: { type: String, required: true }, day: { type: String, required: true }, kind: { type: String, required: true }, key: { type: String, default: '' }, count: { type: Number, default: 0 } }, { versionKey: false });
visitTotalSchema.index({ kind: 1, day: 1 });
export const VisitTotal = model('VisitTotal', visitTotalSchema);

/** The only place visitor addresses are stored. MongoDB deletes each record after 14 days, as the privacy policy promises. */
const pageViewSchema = new Schema({
  at: { type: Date, required: true }, ip: { type: String, required: true }, path: { type: String, required: true },
  country: { type: String, default: '' }, device: { type: String, default: '' }, browser: { type: String, default: '' }, system: { type: String, default: '' }, source: { type: String, default: '' },
}, { versionKey: false });
pageViewSchema.index({ at: 1 }, { expireAfterSeconds: 14 * 86_400 });
export const PageView = model('PageView', pageViewSchema);
