import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { lazyPage } from '@/lib/lazyPage';
import ErrorPage from '@/pages/ErrorPage';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';

const Menu = lazyPage(() => import('@/pages/Menu'));
const FindUs = lazyPage(() => import('@/pages/FindUs'));
const Events = lazyPage(() => import('@/pages/Events'));
const Story = lazyPage(() => import('@/pages/Story'));
const IngredientsCare = lazyPage(() => import('@/pages/IngredientsCare'));
const Faqs = lazyPage(() => import('@/pages/Faqs'));
const Contact = lazyPage(() => import('@/pages/Contact'));
const PolicyPage = lazyPage(() => import('@/pages/PolicyPage'));

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />, // the layout itself failed
    children: [
      {
        errorElement: <ErrorPage />, // a page failed: header and footer stay usable
        children: [
          { path: '/', element: <Home /> },
          { path: '/menu', element: <Menu /> },
          { path: '/find-us', element: <FindUs /> },
          { path: '/events', element: <Events /> },
          { path: '/story', element: <Story /> },
          { path: '/ingredients-and-care', element: <IngredientsCare /> },
          { path: '/faqs', element: <Faqs /> },
          { path: '/contact', element: <Contact /> },
          { path: '/privacy', element: <PolicyPage policyId="privacy" /> },
          { path: '/terms', element: <PolicyPage policyId="terms" /> },
          { path: '/pickup-delivery-cancellation', element: <PolicyPage policyId="pickup-delivery-cancellation" /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);
