import { Suspense, type ReactElement } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { LoadingState } from '@/components/ui/EmptyState';
import { lazyPage } from '@/lib/lazyPage';
import { useLiveContent } from '@/lib/liveContent';
import ErrorPage from '@/pages/ErrorPage';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';

const Menu = lazyPage(() => import('@/pages/Menu'));
const FindUs = lazyPage(() => import('@/pages/FindUs'));
const Events = lazyPage(() => import('@/pages/Events'));
const Story = lazyPage(() => import('@/pages/Story'));
const Faqs = lazyPage(() => import('@/pages/Faqs'));
const Contact = lazyPage(() => import('@/pages/Contact'));
const PolicyPage = lazyPage(() => import('@/pages/PolicyPage'));
const Admin = lazyPage(() => import('@/pages/Admin'));

/** Draws a page again when the content from /admin arrives, keeping whatever the visitor has typed. */
function Live({ page }: { page: () => ReactElement }) {
  useLiveContent();
  return page();
}
const live = (page: () => ReactElement) => <Live page={page} />;

export const router = createBrowserRouter([
  {
    path: '/admin',
    errorElement: <ErrorPage />,
    element: (
      <Suspense fallback={<LoadingState label="Opening…" />}>
        <Admin />
      </Suspense>
    ),
  },
  {
    element: <Layout />,
    errorElement: <ErrorPage />, // the layout itself failed
    children: [
      {
        errorElement: <ErrorPage />, // a page failed: header and footer stay usable
        children: [
          { path: '/', element: live(() => <Home />) },
          { path: '/menu', element: live(() => <Menu />) },
          { path: '/find-us', element: live(() => <FindUs />) },
          { path: '/events', element: live(() => <Events />) },
          { path: '/story', element: live(() => <Story />) },
          { path: '/ingredients-and-care', element: <Navigate to="/menu" replace /> },
          { path: '/faqs', element: live(() => <Faqs />) },
          { path: '/contact', element: live(() => <Contact />) },
          { path: '/privacy', element: live(() => <PolicyPage policyId="privacy" />) },
          { path: '/terms', element: live(() => <PolicyPage policyId="terms" />) },
          { path: '/pickup-delivery-cancellation', element: live(() => <PolicyPage policyId="pickup-delivery-cancellation" />) },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);
