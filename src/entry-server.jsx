import { renderToString } from 'react-dom/server';
import { RouterProvider } from './router';
import App from './App';

export function render(path) {
  return renderToString(
    <RouterProvider initialPath={path}>
      <App />
    </RouterProvider>
  );
}
export { meta, staticPaths } from './routes';
