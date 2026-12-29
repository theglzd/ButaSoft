import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ApiError } from '@/services/api';
import { AdminProvider, useAdmin } from './context';
import { Dashboard } from './pages/Dashboard';
import { Account, MediaLibrary, MessageDetail, Messages, Pages, Roles, SiteSettings, Translations, Users } from './pages/screens';
import { Visits } from './pages/Visits';
import { ResourceForm } from './pages/ResourceForm';
import { ResourceList } from './pages/ResourceList';
import { adminResources } from './resources';
import { Shell } from './Shell';
import { State } from './ui/bits';
import './admin.css';

const Missing = () => <State title={useAdmin().t('notFound')} />;
const Crash = () => { const { t } = useAdmin(); return <main style={{ padding: '3rem' }}><State title={t('e_internal')}><button className="b" onClick={() => location.reload()}>{t('retry')}</button></State></main>; };

export function start() {
  document.documentElement.classList.add('admin');
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, retry: (n, e) => n < 2 && !(e instanceof ApiError && e.status >= 400 && e.status < 500) } } });
  const router = createBrowserRouter([{
    path: '/admin', Component: Shell, errorElement: <Crash />,
    children: [
      { index: true, Component: Dashboard }, { path: 'visits', Component: Visits }, { path: 'messages', Component: Messages }, { path: 'messages/:id', Component: MessageDetail }, { path: 'media', Component: MediaLibrary },
      { path: 'pages', Component: Pages }, { path: 'translations', Component: Translations }, { path: 'settings', Component: SiteSettings }, { path: 'users', Component: Users }, { path: 'roles', Component: Roles }, { path: 'account', Component: Account },
      // Keys make each resource, and each document, start with fresh state.
      ...Object.keys(adminResources).flatMap((name) => [{ path: name, element: <ResourceList key={name} name={name} /> }, { path: `${name}/:id`, element: <ResourceForm key={name} name={name} /> }]),
      { path: '*', Component: Missing },
    ],
  }]);
  createRoot(document.getElementById('root')!).render(<QueryClientProvider client={client}><AdminProvider><RouterProvider router={router} /></AdminProvider></QueryClientProvider>);
}
