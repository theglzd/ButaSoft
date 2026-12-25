import type { CookieOptions, Request, RequestHandler, Response } from 'express';
import { env, isProd } from '../config/env.js';
import * as auth from '../services/auth.service.js';
import { revokeFamily } from '../services/token.service.js';
import { unauthorized } from '../utils/errors.js';
import { ok } from '../utils/http.js';

const COOKIE = 'bs_refresh';
const cookie: CookieOptions = { httpOnly: true, secure: isProd, sameSite: 'strict', path: '/api/v1/auth' };

function respond(res: Response, { refreshToken, ...session }: { refreshToken: string; accessToken: string; user: object }) {
  res.cookie(COOKIE, refreshToken, { ...cookie, maxAge: env.REFRESH_TOKEN_TTL_DAYS * 86_400_000 });
  res.set('Cache-Control', 'no-store');
  ok(res, session);
}
const token = (req: Request): string | undefined => (typeof req.cookies?.[COOKIE] === 'string' ? req.cookies[COOKIE] : undefined);

export const login: RequestHandler = async (req, res) => respond(res, await auth.login(req.body.email, req.body.password));

export const refresh: RequestHandler = async (req, res) => {
  const t = token(req);
  if (!t) throw unauthorized('no_session', 'No active session');
  try {
    respond(res, await auth.refresh(t));
  } catch (e) {
    res.clearCookie(COOKIE, cookie);
    throw e;
  }
};
export const logout: RequestHandler = async (req, res) => {
  const t = token(req);
  if (t) await revokeFamily(t);
  res.clearCookie(COOKIE, cookie);
  ok(res, null);
};
export const changePassword: RequestHandler = async (req, res) => respond(res, await auth.changePassword(req.actor!.id, req.body.current, req.body.next));
