import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { RouterProvider } from './router';
import App from './App';
import { match } from './routes';
import './styles/tokens.css';
import './styles/base.css';
import './styles/site.css';

const root = document.getElementById('root');
const tree = (
  <StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </StrictMode>
);

// Pages prérendues (npm run build) : on hydrate. En dev : rendu client.
// La 404 est servie pour n'importe quelle adresse inconnue : on la rend côté client
// pour afficher la vraie adresse demandée.
const prerendered = root.firstElementChild && match(location.pathname).page !== '404';
if (prerendered) hydrateRoot(root, tree);
else {
  root.textContent = '';
  createRoot(root).render(tree);
}
