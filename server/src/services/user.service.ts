import type { Actor } from '../middlewares/auth.js';
import { SUPER_ADMIN } from '../config/permissions.js';
import { Role, User } from '../models/index.js';
import { conflict, forbidden, invalid, notFound } from '../utils/errors.js';
import { hashPassword } from './auth.service.js';
import { revokeAll } from './token.service.js';

/** Nobody can hand out, or tamper with an account holding, more access than they have themselves. */
async function assertCanGrant(actor: Actor, roleKey: string) {
  const role = await Role.findOne({ key: roleKey }).lean();
  if (!role) throw invalid({ role: 'unknown_role' });
  if (actor.permissions.includes('*')) return;
  if (role.permissions.some((p) => !actor.permissions.includes(p))) throw forbidden('That role has more access than yours');
}
async function assertNotLastSuperAdmin(id: string) {
  const others = await User.countDocuments({ role: SUPER_ADMIN, active: true, _id: { $ne: id } });
  if (!others) throw conflict('last_super_admin', 'At least one active Super Admin is required');
}

export async function createUser(actor: Actor, { password, ...data }: { name: string; email: string; password: string; role: string; active?: boolean }) {
  await assertCanGrant(actor, data.role);
  const user = await User.create({ ...data, passwordHash: await hashPassword(password) });
  const { passwordHash: _, ...safe } = user.toObject();
  return safe;
}

export async function updateUser(actor: Actor, id: string, { password, ...data }: { name?: string; email?: string; password?: string; role?: string; active?: boolean }) {
  const user = await User.findById(id);
  if (!user) throw notFound('User');
  await assertCanGrant(actor, user.role);
  if (data.role && data.role !== user.role) await assertCanGrant(actor, data.role);
  const losesSuper = user.role === SUPER_ADMIN && ((data.role && data.role !== SUPER_ADMIN) || data.active === false);
  if (losesSuper) await assertNotLastSuperAdmin(id);
  const endSessions = !!password || data.active === false;
  user.set(data);
  if (password) user.passwordHash = await hashPassword(password);
  if (endSessions) user.tokenVersion += 1;
  await user.save();
  if (endSessions) await revokeAll(id);
  const { passwordHash: _, ...safe } = user.toObject();
  return safe;
}

export async function deleteUser(actor: Actor, id: string) {
  if (id === actor.id) throw conflict('self_delete', 'You cannot delete your own account');
  const user = await User.findById(id);
  if (!user) throw notFound('User');
  await assertCanGrant(actor, user.role);
  if (user.role === SUPER_ADMIN) await assertNotLastSuperAdmin(id);
  await user.deleteOne();
  await revokeAll(id);
}

export async function updateRole(id: string, data: { name?: string; permissions?: string[] }) {
  const role = await Role.findById(id);
  if (!role) throw notFound('Role');
  if (role.key === SUPER_ADMIN) throw conflict('role_locked', 'The Super Admin role cannot be changed');
  role.set(data);
  return role.save();
}
