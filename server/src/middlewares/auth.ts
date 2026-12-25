import type { RequestHandler } from 'express';
import { can, type Permission } from '../config/permissions.js';
import { Role, User } from '../models/index.js';
import { verifyAccessToken } from '../services/token.service.js';
import { forbidden, unauthorized } from '../utils/errors.js';

export interface Actor { id: string; email: string; name: string; role: string; permissions: string[] }
declare global { namespace Express { interface Request { actor?: Actor } } }

/** Loads user and role on every admin request, so deactivation and permission changes apply immediately. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
  if (!token) throw unauthorized();
  const claims = verifyAccessToken(token);
  const user = await User.findById(claims.sub).lean();
  if (!user || !user.active || user.tokenVersion !== claims.v) throw unauthorized('session_ended', 'Session is no longer valid');
  const role = await Role.findOne({ key: user.role }).lean();
  req.actor = { id: String(user._id), email: user.email, name: user.name, role: user.role, permissions: role?.permissions ?? [] };
  next();
};

export const requires = (permission: Permission): RequestHandler => (req, _res, next) => {
  if (!req.actor || !can(req.actor.permissions, permission)) throw forbidden();
  next();
};
