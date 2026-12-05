// Routeur minimal relié au moteur : leave() pendant que React prépare la page suivante,
// cleanup() avant l'échange, enter() une fois le nouveau DOM en place.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { boot, cleanup, enter, leave, scrollToTarget } from './engine';
import { meta, normalize } from './routes';
import { setupMotion } from './motion';

const RouterCtx = createContext({ path: '/', navigate: () => {} });
export const useRouter = () => useContext(RouterCtx);
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function applyMeta(path) {
  const m = meta(path);
  document.title = m.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
  const can = document.querySelector('link[rel="canonical"]');
  if (can && m.canonical) can.setAttribute('href', m.canonical);
}

const labelFor = (path) => {
  const p = normalize(path);
  return p === '/' ? 'accueil' : p.replace(/^\//, '');
};

export function RouterProvider({ initialPath, children }) {
  const [path, setPath] = useState(() => normalize(initialPath ?? (typeof location !== 'undefined' ? location.pathname : '/')));
  const pending = useRef(null); // { hash, transition, scrollTop }
  const busy = useRef(false);

  const navigate = useCallback(async (href) => {
    const url = new URL(href, location.href);
    const next = normalize(url.pathname);
    if (next === normalize(location.pathname)) {
      if (url.hash) { history.replaceState(null, '', url.hash); scrollToTarget(url.hash); }
      else scrollToTarget(0);
      return;
    }
    if (busy.current) return;
    busy.current = true;
    await leave(labelFor(next));
    cleanup();
    history.pushState(null, '', url.pathname + url.hash);
    pending.current = { hash: url.hash, transition: true, scrollTop: true };
    setPath(next);
  }, []);

  // Premier chargement : démarrage du moteur.
  useEffect(() => {
    boot(setupMotion);
    if (location.hash) setTimeout(() => scrollToTarget(location.hash), 300);
    const onPop = () => {
      cleanup();
      pending.current = { hash: location.hash, transition: false, scrollTop: false };
      setPath(normalize(location.pathname));
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  // Après chaque échange de page : enter(), focus sur <main>, métadonnées.
  useIso(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    applyMeta(path);
    (async () => {
      await enter({ transition: p.transition, scrollTop: p.scrollTop });
      busy.current = false;
      document.getElementById('main')?.focus({ preventScroll: true });
      if (p.hash) scrollToTarget(p.hash);
    })();
  }, [path]);

  return <RouterCtx.Provider value={{ path, navigate }}>{children}</RouterCtx.Provider>;
}

export function Link({ href, children, onClick, ...rest }) {
  const { navigate } = useRouter();
  const handle = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };
  return <a href={href} onClick={handle} {...rest}>{children}</a>;
}
