import type { ReactNode } from 'react';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { LazyMotion, MotionConfig } from 'motion/react';
import type { i18n } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { SiteProvider, type SiteContext } from '@/app/site';

const features = () => import('@/app/motionFeatures').then((m) => m.default);

export const App = ({ client, i18n, site, children }: { client: QueryClient; i18n: i18n; site: SiteContext; children: ReactNode }) => (
  <QueryClientProvider client={client}>
    <I18nextProvider i18n={i18n}>
      <SiteProvider value={site}>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.32, ease: [0.2, 0.7, 0.1, 1] }}>
          <LazyMotion features={features} strict>{children}</LazyMotion>
        </MotionConfig>
      </SiteProvider>
    </I18nextProvider>
  </QueryClientProvider>
);
