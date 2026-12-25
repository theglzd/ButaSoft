import path from 'node:path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type RequestHandler } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { ViteDevServer } from 'vite';
import { buildPath, DEFAULT_LANG, isLang } from '@butasoft/shared';
import { env, isProd, ROOT, UPLOAD_PATH } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler } from './middlewares/errors.js';
import { api } from './routes/index.js';
import { adminShell, renderPage, useVite } from './services/render.service.js';
import { robotsTxt, sitemapXml } from './services/sitemap.service.js';

export function createApp({ vite, site = true }: { vite?: ViteDevServer; site?: boolean } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.set('query parser', 'simple'); // strings only: ?a[$ne]=1 cannot become an object

  app.use(helmet({
    contentSecurityPolicy: isProd && {
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:', 'blob:'], mediaSrc: ["'self'"], fontSrc: ["'self'"],
        connectSrc: ["'self'"], objectSrc: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"], frameAncestors: ["'none'"],
        upgradeInsecureRequests: env.SITE_URL.startsWith('https') ? [] : null,
      },
    },
    strictTransportSecurity: env.SITE_URL.startsWith('https'),
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }));
  app.use(compression());
  app.use(pinoHttp({
    logger,
    // Method, path and result only: no addresses, headers or query strings.
    serializers: { req: (r) => ({ id: r.id, method: r.method, url: String(r.url).split('?')[0] }), res: (r) => ({ statusCode: r.statusCode }) },
    autoLogging: { ignore: (req) => !req.url?.startsWith('/api') || req.url.startsWith('/api/v1/health') },
  }));

  const apiCors = cors({ origin: env.CORS_ORIGINS.length ? env.CORS_ORIGINS : false, credentials: true });
  app.use('/api/v1', apiCors, express.json({ limit: '1mb' }), cookieParser(), api);
  app.use('/api', errorHandler);

  app.use('/uploads', express.static(UPLOAD_PATH, { index: false, dotfiles: 'deny', immutable: true, maxAge: '1y', fallthrough: false }));
  if (site) mountSite(app, vite);
  app.use(errorHandler);
  return app;
}

function mountSite(app: express.Express, vite?: ViteDevServer) {
  app.get('/robots.txt', (_req, res) => { res.type('text/plain').send(robotsTxt()); });
  app.get('/sitemap.xml', async (_req, res) => { res.type('application/xml').send(await sitemapXml()); });

  if (vite) {
    useVite(vite);
    app.use(vite.middlewares);
  } else {
    const dist = path.join(ROOT, 'client/dist/client');
    app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', index: false, fallthrough: false }));
    app.use(express.static(dist, { index: false, maxAge: '1d', redirect: false }));
  }

  /** First visit opens in Azerbaijani; afterwards the visitor's own choice is remembered. */
  const root: RequestHandler = (req, res) => {
    const saved = /(?:^|;\s*)bs_lang=(\w+)/.exec(req.headers.cookie ?? '')?.[1];
    res.set({ Vary: 'Cookie', 'Cache-Control': 'no-cache' }).redirect(302, buildPath('home', isLang(saved) ? saved : DEFAULT_LANG));
  };
  app.get('/', root);
  app.get(/^\/admin(\/.*)?$/, async (req, res) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }).type('html').send(await adminShell(req.originalUrl));
  });
  app.get(/.*/, async (req, res, next) => {
    if (req.path !== '/' && req.path.endsWith('/')) return res.redirect(301, req.path.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/');
    if (path.extname(req.path)) return void res.status(404).type('text/plain').send('Not found');
    try {
      const { status, html } = await renderPage(req.originalUrl);
      res.status(status).set('Cache-Control', 'no-cache').type('html').send(html);
    } catch (err) {
      vite?.ssrFixStacktrace(err as Error);
      next(err);
    }
  });
}
