import { createHash, randomBytes, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/index.js';
import { unauthorized } from '../utils/errors.js';

const DAY = 86_400_000;
/** Two tabs may refresh with the same cookie at once; within this window that is not treated as theft. */
const REUSE_GRACE_MS = 10_000;
const hash = (t: string) => createHash('sha256').update(t).digest('hex');

export const signAccessToken = (userId: string, tokenVersion: number) =>
  jwt.sign({ v: tokenVersion }, env.JWT_ACCESS_SECRET, { subject: userId, expiresIn: env.ACCESS_TOKEN_TTL_MIN * 60, issuer: 'butasoft', audience: 'admin', algorithm: 'HS256' });

export function verifyAccessToken(token: string): { sub: string; v: number } {
  try {
    const p = jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ['HS256'], issuer: 'butasoft', audience: 'admin' }) as jwt.JwtPayload;
    return { sub: String(p.sub), v: Number(p.v) };
  } catch {
    throw unauthorized('token_invalid', 'Access token is missing or expired');
  }
}

export async function issueRefreshToken(user: string, family: string = randomUUID()) {
  const token = randomBytes(48).toString('base64url');
  await RefreshToken.create({ user, family, tokenHash: hash(token), expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * DAY) });
  return token;
}

/** Single-use tokens. Replaying a used one ends every session descended from the same login. */
export async function rotateRefreshToken(token: string) {
  const tokenHash = hash(token);
  const now = new Date();
  const fresh = await RefreshToken.findOneAndUpdate({ tokenHash, rotatedAt: null, expiresAt: { $gt: now } }, { rotatedAt: now });
  const doc = fresh ?? (await RefreshToken.findOne({ tokenHash, expiresAt: { $gt: now } }));
  if (!doc) throw unauthorized('session_ended', 'Session has expired');
  if (!fresh && now.getTime() - doc.rotatedAt!.getTime() > REUSE_GRACE_MS) {
    await RefreshToken.deleteMany({ family: doc.family });
    throw unauthorized('session_ended', 'Session has expired');
  }
  const userId = String(doc.user);
  return { userId, token: await issueRefreshToken(userId, doc.family) };
}

export async function revokeFamily(token: string) {
  const doc = await RefreshToken.findOne({ tokenHash: hash(token) });
  if (doc) await RefreshToken.deleteMany({ family: doc.family });
}
export const revokeAll = (user: string) => RefreshToken.deleteMany({ user });
