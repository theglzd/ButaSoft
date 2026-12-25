/**
 * Creates the first Super Admin. Interactive by default.
 * For automated deployments set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD for this one command.
 */
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { connectDb, disconnectDb } from '../config/db.js';
import { SUPER_ADMIN } from '../config/permissions.js';
import { User } from '../models/index.js';
import { ensureRoles } from '../seed/baseline.js';
import { hashPassword } from '../services/auth.service.js';
import { userCreateSchema } from '../validators/access.js';

let muted = false;
const output = new Writable({ write(chunk, _enc, done) { if (!muted) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const ask = (q: string, hidden = false) => new Promise<string>((resolve) => {
  rl.question(q, (a) => { if (hidden) { muted = false; process.stdout.write('\n'); } resolve(a); });
  muted = hidden;
});

async function main() {
  await connectDb();
  await ensureRoles();
  if ((await User.exists({ role: SUPER_ADMIN })) && !process.argv.includes('--additional')) {
    throw new Error('A Super Admin already exists. Add users from the admin panel, or run again with "-- --additional".');
  }
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!process.stdin.isTTY && !(ADMIN_NAME && ADMIN_EMAIL && ADMIN_PASSWORD)) throw new Error('No terminal to ask in. Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD.');
  const name = ADMIN_NAME ?? (await ask('Name: '));
  const email = ADMIN_EMAIL ?? (await ask('Email: '));
  const password = ADMIN_PASSWORD ?? (await ask('Password (at least 12 characters): ', true));
  if (!ADMIN_PASSWORD && (await ask('Repeat password: ', true)) !== password) throw new Error('Passwords do not match.');
  const data = userCreateSchema.safeParse({ name, email, password, role: SUPER_ADMIN });
  if (!data.success) throw new Error(data.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n'));
  await User.create({ name: data.data.name, email: data.data.email, role: SUPER_ADMIN, passwordHash: await hashPassword(password) });
  console.log(`Super Admin created. Sign in at /admin with ${data.data.email}`);
}

let code = 0;
await main().catch((e) => { console.error(e.code === 11000 ? 'That email is already in use.' : e.message); code = 1; });
rl.close();
await disconnectDb();
process.exit(code);
