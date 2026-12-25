import { z } from 'zod';
import { LANGS } from '@butasoft/shared';

export const text = (max = 200) => z.string().trim().max(max);
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const refId = z.union([objectId, z.literal('').transform(() => null), z.null()]);
export const locText = (max = 200) => z.object(Object.fromEntries(LANGS.map((l) => [l, text(max).optional()]))).strict();
export const locTextList = (maxItems = 12, max = 300) => z.object(Object.fromEntries(LANGS.map((l) => [l, z.array(text(max).min(1)).max(maxItems).optional()]))).strict();
export const locSlug = z.object(Object.fromEntries(LANGS.map((l) => [l, z.string().trim().max(100).regex(/^[a-z0-9-]*$/, 'Use a-z, 0-9 and hyphens').optional()]))).strict();
export const httpUrl = z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(500)]);
export const password = z.string().min(12, 'At least 12 characters').max(128);
export const email = z.string().trim().toLowerCase().pipe(z.email().max(200));
