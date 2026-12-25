import { hash, verify } from '@node-rs/argon2';
import { Role, User } from '../models/index.js';
import { invalid, unauthorized } from '../utils/errors.js';
import { issueRefreshToken, revokeAll, rotateRefreshToken, signAccessToken } from './token.service.js';

/** Argon2id with OWASP's recommended minimum (19 MiB, 2 passes). */
export const hashPassword = (p: string) => hash(p, { memoryCost: 19_456, timeCost: 2, parallelism: 1 });
let dummy: Promise<string> | undefined;

async function profile(id: string) {
  const user = await User.findById(id).lean();
  if (!user || !user.active) throw unauthorized('session_ended', 'Session is no longer valid');
  const role = await Role.findOne({ key: user.role }).lean();
  return {
    accessToken: signAccessToken(String(user._id), user.tokenVersion),
    user: { id: String(user._id), name: user.name, email: user.email, role: user.role, roleName: role?.name ?? user.role, permissions: role?.permissions ?? [] },
  };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email }).select('+passwordHash');
  // Always verify against something, so response time does not reveal whether the address exists.
  const valid = await verify(user?.passwordHash ?? (await (dummy ??= hashPassword('no-such-user'))), password);
  if (!user || !valid || !user.active) throw unauthorized('bad_credentials', 'Email or password is incorrect');
  user.lastLoginAt = new Date();
  await user.save();
  const id = String(user._id);
  return { ...(await profile(id)), refreshToken: await issueRefreshToken(id) };
}

export async function refresh(token: string) {
  const next = await rotateRefreshToken(token);
  return { ...(await profile(next.userId)), refreshToken: next.token };
}

export async function changePassword(id: string, current: string, next: string) {
  const user = await User.findById(id).select('+passwordHash');
  if (!user || !(await verify(user.passwordHash, current))) throw invalid({ current: 'wrong_password' });
  user.passwordHash = await hashPassword(next);
  user.tokenVersion += 1;
  await user.save();
  await revokeAll(id);
  return { ...(await profile(id)), refreshToken: await issueRefreshToken(id) };
}
