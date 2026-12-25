import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { invalid } from '../utils/errors.js';

export function parse<T>(schema: ZodType<T>, input: unknown): T {
  const r = schema.safeParse(input ?? {});
  if (r.success) return r.data;
  const fields: Record<string, string> = {};
  for (const i of r.error.issues) fields[i.path.join('.') || '_'] ??= i.message;
  throw invalid(fields);
}
/** Replaces req.body with the parsed value, so nothing unvalidated (including query operators) reaches a model. */
export const body = (schema: ZodType): RequestHandler => (req, _res, next) => {
  req.body = parse(schema, req.body);
  next();
};
