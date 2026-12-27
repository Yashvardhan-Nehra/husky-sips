import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './App';
import { loadContent } from './lib/liveContent';
import './styles/tokens.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/play.css';
import './styles/admin.css';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element missing');

void loadContent();

createRoot(rootEl).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
