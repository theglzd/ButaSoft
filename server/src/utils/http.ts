import type { Request, RequestHandler, Response } from 'express';

export interface PageMeta { page: number; limit: number; total: number; pages: number }

/** Every successful response has the same envelope: { success, data, meta? }. */
export const ok = (res: Response, data: unknown, meta?: PageMeta, status = 200) =>
  res.status(status).json({ success: true, data, ...(meta && { meta }) });

export const param = (req: Request, name: string) => String(req.params[name] ?? '');

/** Wraps a function returning data so controllers stay one-liners. Express 5 forwards rejections. */
export const send = (fn: (req: Request) => Promise<unknown>, status = 200): RequestHandler => async (req, res) => {
  ok(res, await fn(req), undefined, status);
};
