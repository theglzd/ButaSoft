import { ILLUSTRATIONS, PAGE_KEYS, type PageKey } from '@butasoft/shared';
import type { StringKey } from './strings';

export type FieldType = 'text' | 'area' | 'long' | 'rich' | 'lines' | 'plain' | 'url' | 'number' | 'bool' | 'tags' | 'select' | 'ref' | 'refs' | 'media' | 'medias' | 'datetime';
export interface Field { name: string; type: FieldType; label: StringKey; hint?: StringKey; /** Has one value per language. */ loc?: boolean; options?: { value: string; label?: StringKey }[]; from?: string; required?: boolean; when?: (v: any) => boolean }
export interface AdminResource { key: StringKey; permission: string; titleField: string; titleLoc: boolean; publishable: boolean; page?: PageKey; complete?: string[]; main: Field[]; side: Field[]; seo?: boolean; defaults: Record<string, unknown>; sorts: [string, StringKey][]; categoryFrom?: string }

const L = (name: string, type: FieldType, label: StringKey, x: Partial<Field> = {}): Field => ({ name, type, label, loc: true, ...x });
const F = (name: string, type: FieldType, label: StringKey, x: Partial<Field> = {}): Field => ({ name, type, label, ...x });
const slug = L('slug', 'text', 'slug', { hint: 'slugHint' });
const order = F('order', 'number', 'order');
const seo = [L('seoTitle', 'text', 'seoTitle', { hint: 'seoHint' }), L('seoDescription', 'area', 'seoDescription')];
const sorts: [string, StringKey][] = [['', 'order'], ['title.az', 'title'], ['-updatedAt', 'updated']];

export const adminResources: Record<string, AdminResource> = {
  projects: {
    key: 'projects', permission: 'projects', titleField: 'title', titleLoc: true, publishable: true, page: 'projects', complete: ['title', 'summary', 'description'], sorts, categoryFrom: 'project-categories', defaults: { isDemo: false, order: 0 },
    main: [L('title', 'text', 'title'), slug, L('summary', 'area', 'summary'), L('description', 'long', 'description'), L('challenge', 'long', 'challenge'), L('solution', 'long', 'solution'), L('results', 'long', 'results'), F('resultsVerified', 'bool', 'resultsVerified', { hint: 'resultsHint' }), F('gallery', 'medias', 'gallery'), ...seo],
    side: [F('cover', 'media', 'cover', { hint: 'coverHint' }), F('illustration', 'select', 'illustration', { hint: 'illustrationHint', options: [{ value: '', label: 'il_none' }, ...ILLUSTRATIONS.map((value) => ({ value, label: `il_${value}` as StringKey }))] }), F('category', 'ref', 'category', { from: 'project-categories' }), F('services', 'refs', 'services', { from: 'services' }), F('technologies', 'tags', 'technologies', { hint: 'tagsHint' }), F('client', 'plain', 'client'), F('year', 'number', 'year'), F('url', 'url', 'url'), order, F('featured', 'bool', 'featured'), F('isDemo', 'bool', 'isDemo', { hint: 'isDemoHint' })],
  },
  services: {
    key: 'services', permission: 'services', titleField: 'title', titleLoc: true, publishable: true, page: 'services', complete: ['title', 'summary', 'intro'], sorts, defaults: { order: 0 },
    main: [L('title', 'text', 'title'), slug, L('summary', 'area', 'summary'), L('intro', 'long', 'intro'), L('value', 'long', 'value'), L('capabilities', 'lines', 'capabilities', { hint: 'listHint' }), L('useCases', 'lines', 'useCases', { hint: 'listHint' }), ...seo],
    side: [F('technologies', 'tags', 'technologies', { hint: 'tagsHint' }), order, F('featured', 'bool', 'featured')],
  },
  posts: {
    key: 'posts', permission: 'posts', titleField: 'title', titleLoc: true, publishable: true, page: 'insights', complete: ['title', 'excerpt', 'body'], sorts: [['', 'publishedAt'], ['title.az', 'title'], ['-updatedAt', 'updated']], categoryFrom: 'post-categories', defaults: {},
    main: [L('title', 'text', 'title'), slug, L('excerpt', 'area', 'excerpt'), L('body', 'rich', 'body'), ...seo],
    side: [F('cover', 'media', 'cover', { hint: 'coverHint' }), F('category', 'ref', 'category', { from: 'post-categories' }), F('authorName', 'plain', 'authorName'), F('publishedAt', 'datetime', 'publishedAt', { hint: 'publishedAtHint' }), F('featured', 'bool', 'featured')],
  },
  'project-categories': { key: 'project-categories', permission: 'categories', titleField: 'name', titleLoc: true, publishable: false, sorts: [['', 'order'], ['name.az', 'name']], defaults: { order: 0 }, main: [L('name', 'text', 'name'), slug], side: [order] },
  'post-categories': { key: 'post-categories', permission: 'categories', titleField: 'name', titleLoc: true, publishable: false, sorts: [['', 'order'], ['name.az', 'name']], defaults: { order: 0 }, main: [L('name', 'text', 'name'), slug], side: [order] },
  testimonials: {
    key: 'testimonials', permission: 'testimonials', titleField: 'author', titleLoc: false, publishable: true, complete: ['quote'], sorts: [['', 'order'], ['author', 'author']], defaults: { order: 0 },
    main: [F('author', 'plain', 'author', { required: true }), F('company', 'plain', 'company'), L('role', 'text', 'position'), L('quote', 'long', 'quote'), F('consentConfirmed', 'bool', 'consentConfirmed')],
    side: [F('project', 'ref', 'project', { from: 'projects' }), order],
  },
  team: {
    key: 'team', permission: 'team', titleField: 'name', titleLoc: false, publishable: true, complete: ['position'], sorts: [['', 'order'], ['name', 'name']], defaults: { order: 0 },
    main: [F('name', 'plain', 'name', { required: true }), L('position', 'text', 'position'), L('bio', 'long', 'bio')], side: [F('photo', 'media', 'photo'), F('link', 'url', 'link'), order],
  },
  navigation: {
    key: 'navigation', permission: 'navigation', titleField: 'label', titleLoc: true, publishable: false, sorts: [['', 'location'], ['order', 'order']], defaults: { location: 'header', type: 'page', page: 'home', order: 0, visible: true },
    main: [L('label', 'text', 'label'), F('location', 'select', 'location', { options: [{ value: 'header', label: 'header' }, { value: 'footer', label: 'footer' }] }), F('type', 'select', 'type', { options: [{ value: 'page', label: 'page' }, { value: 'url', label: 'url' }] }),
      F('page', 'select', 'page', { options: PAGE_KEYS.map((value) => ({ value })), when: (v) => v.type !== 'url' }), F('url', 'url', 'url', { when: (v) => v.type === 'url' })],
    side: [order, F('visible', 'bool', 'visible')],
  },
};
