import { DEFAULT_ROLES } from '../config/permissions.js';
import { Role } from '../models/index.js';

/** Safe on every start: only creates roles that are missing, never overwrites edited ones. */
export const ensureRoles = () =>
  Role.bulkWrite(DEFAULT_ROLES.map((r) => ({ updateOne: { filter: { key: r.key }, update: { $setOnInsert: r }, upsert: true } })));
