import { useRouter } from './router';
import { match } from './routes';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Case from './pages/Case';
import NotFound from './pages/NotFound';

export default function App() {
  const { path } = useRouter();
  const r = match(path);
  return (
    <>
      <a className="skip-link" href="#main">Aller au contenu</a>
      <div id="curtain" aria-hidden="true">
        <div className="curtain__panel">
          <span className="curtain__label mono" />
        </div>
      </div>
      <Header />
      <main id="main" tabIndex={-1} key={path}>
        {r.page === 'home' && <Home />}
        {r.page === 'case' && <Case slug={r.slug} />}
        {r.page === '404' && <NotFound />}
      </main>
      <Footer />
    </>
  );
}
