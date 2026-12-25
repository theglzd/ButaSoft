import { z } from 'zod';
import { BUDGETS, LANGS } from '@butasoft/shared';
import { PERMISSIONS } from '../config/permissions.js';
import { email, objectId, password, text } from './fields.js';

export const loginSchema = z.strictObject({ email, password: z.string().min(1).max(128) });
export const changePasswordSchema = z.strictObject({ current: z.string().min(1).max(128), next: password });

export const userCreateSchema = z.strictObject({ name: text(120).min(1), email, password, role: text(40).min(1), active: z.boolean().optional() });
export const userUpdateSchema = z.strictObject({ name: text(120).min(1), email, password: z.union([z.literal(''), password]), role: text(40).min(1), active: z.boolean() }).partial();
export const roleUpdateSchema = z.strictObject({ name: text(60).min(1), permissions: z.array(z.enum(PERMISSIONS)) }).partial();

export const messageUpdateSchema = z.strictObject({ status: z.enum(['new', 'read', 'replied', 'archived', 'spam']), notes: text(4000) }).partial();

export const contactSchema = z.object({
  name: text(120).min(2, 'required'),
  email: z.string().trim().max(200).pipe(z.email('email')),
  company: text(160).optional(),
  service: z.union([objectId, z.literal('')]).optional(),
  budget: z.union([z.enum(BUDGETS), z.literal('')]).optional(),
  message: z.string().trim().min(20, 'message_short').max(5000, 'message_long'),
  consent: z.literal(true, 'consent'),
  lang: z.enum(LANGS),
  /** Honeypot: hidden from people, filled by bots. */
  website: z.string().max(500).optional(),
  /** Milliseconds between showing the form and sending it. */
  elapsed: z.number().nonnegative().optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;
