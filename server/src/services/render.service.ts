import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ViteDevServer } from 'vite';
import { env, ROOT } from '../config/env.js';
import { bus } from '../utils/events.js';
import { resolvePublic } from './public.service.js';

interface Rendered { status: number; html: string }
interface EntryServer { render(o: { url: string; siteUrl: string; api: (path: string) => Promise<unknown> }): Promise<{ status: number; lang: string; head: string; app: string; state: string }> }

const TTL_MS = 5 * 60_000;
const MAX_ENTRIES = 1000;
const cache = new Map<string, Rendered & { expires: number }>();
let version = 0;
bus.on('content', () => { version += 1; cache.clear(); });

const dist = path.join(ROOT, 'client/dist');
let vite: ViteDevServer | undefined;
export const useVite = (v: ViteDevServer) => { vite = v; };

let production: Promise<{ entry: EntryServer; template: string }> | undefined;
async function load(url: string) {
  if (vite) {
    const raw = await readFile(path.join(ROOT, 'client/index.html'), 'utf8');
    return { template: await vite.transformIndexHtml(url, raw), entry: (await vite.ssrLoadModule('/src/entry-server.tsx')) as EntryServer };
  }
  return (production ??= (async () => ({
    template: await readFile(path.join(dist, 'client/index.html'), 'utf8'),
    entry: (await import(pathToFileURL(path.join(dist, 'server/entry-server.js')).href)) as EntryServer,
  }))());
}

/** The admin is a client-only app: it gets the bare document and is never cached or indexed. */
export async function adminShell(url: string) {
  const { template } = await load(url);
  return template.replace('<!--head-->', '<title>ButaSoft Admin</title><meta name="robots" content="noindex, nofollow">').replace('<!--app-->', '').replace('<!--state-->', '');
}

export async function renderPage(url: string): Promise<Rendered> {
  const cacheable = !vite && !url.includes('?');
  const hit = cacheable && cache.get(url);
  if (hit && hit.expires > Date.now()) return hit;
  const started = version;
  const { template, entry } = await load(url);
  const r = await entry.render({ url, siteUrl: env.SITE_URL, api: resolvePublic });
  const html = template
    .replace('<html lang="az"', () => `<html lang="${r.lang}"`)
    .replace('<!--head-->', () => r.head).replace('<!--app-->', () => r.app).replace('<!--state-->', () => r.state);
  const out = { status: r.status, html };
  // Skip storing if content changed while rendering, or a stale page would outlive the edit.
  if (cacheable && r.status === 200 && started === version) {
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value!);
    cache.set(url, { ...out, expires: Date.now() + TTL_MS });
  }
  return out;
}
