import { createServer } from 'node:http';
import path from 'node:path';
import { connectDb, disconnectDb } from './config/db.js';
import { env, isProd, ROOT } from './config/env.js';
import { logger } from './config/logger.js';
import { createApp } from './app.js';
import { ensureRoles } from './seed/baseline.js';

await connectDb();
await ensureRoles();

const http = createServer();
const vite = isProd ? undefined : await (await import('vite')).createServer({ root: path.join(ROOT, 'client'), server: { middlewareMode: true, hmr: { server: http } }, appType: 'custom' });
http.on('request', createApp({ vite }));
http.listen(env.PORT, () => console.log(`ButaSoft is running at http://localhost:${env.PORT}`));

let closing = false;
async function shutdown(signal: string) {
  if (closing) return;
  closing = true;
  logger.info({ signal }, 'shutting down');
  setTimeout(() => process.exit(1), 10_000).unref();
  await vite?.close();
  await new Promise((r) => { http.close(r); http.closeIdleConnections(); });
  await disconnectDb();
  process.exit(0);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (err) => logger.error({ err }, 'unhandled rejection'));
