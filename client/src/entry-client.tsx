import { hydrate } from '@tanstack/react-query';
import { hydrateRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { App } from './app/App';
import { createRoutes, resolveLazy } from './app/routes';
import { createI18n, loadBundle } from './i18n';
import { browserFetcher, createQueryClient, paths } from './services/api';
import type { Bootstrap, Paged } from './services/types';

export async function start() {
  const state = JSON.parse(document.getElementById('__state')!.textContent!);
  const client = createQueryClient(browserFetcher);
  hydrate(client, state.query);
  const boot = client.getQueryData<Paged<Bootstrap>>([paths.bootstrap(state.lang)]);
  const routes = createRoutes(state.lang, client);
  const [bundle] = await Promise.all([loadBundle(state.lang), resolveLazy(routes, location.pathname)]);
  const router = createBrowserRouter(routes, { hydrationData: { loaderData: state.loaderData, errors: state.errors } });
  hydrateRoot(
    document.getElementById('root')!,
    <App client={client} i18n={createI18n(state.lang, bundle, boot?.data.overrides)} site={{ lang: state.lang, siteUrl: state.siteUrl }}>
      <RouterProvider router={router} />
    </App>,
  );
}
