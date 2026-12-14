import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { PLACES } from '../data/places';
import { speak } from '../lib/speech';
import { useSession } from '../state/session';
import { AuthDialog } from './AuthDialog';
import { Backdrop } from './Backdrop';
import { HelpDialog } from './HelpDialog';
import { Icon } from './Icon';
import { InstallButton } from './InstallButton';
import { ParentGate } from './ParentGate';

// Pages that keep the earlier town look (and its day/night theme).
const CLASSIC = ['/games', '/premium', '/consejos', '/makeup/tutoriales', '/avatar/personajes'];

function formatRemaining(ms: number) {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function useFullscreen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const supported = typeof document !== 'undefined' && document.fullscreenEnabled;
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  };
  return { on, supported, toggle };
}

export function Shell() {
  const full = useFullscreen();
  const session = useSession();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to top on every route change
  useEffect(() => {
    window.scrollTo({ top: 0 });
    // On narrow screens the navbar scrolls sideways: keep the current section visible.
    document
      .querySelector('.r-nav [aria-current="page"]')
      ?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }, [pathname]);

  const { overlay, closeOverlay } = session;
  const classic = CLASSIC.some((path) => pathname.startsWith(path));

  return (
    <div className={classic ? 'app app--classic' : 'app r-app'}>
      {classic && <Backdrop />}

      <header className="r-nav">
        <div className="r-nav__inner">
          <Link to="/" className="r-brand" aria-label="Renata's Finder, ir al inicio">
            <span className="r-brand__logo">
              <img src="/capys/logo.webp" alt="" width="36" height="36" />
            </span>
            <span>Renata's Finder</span>
          </Link>
          {session.trial.active && (
            <span className="r-trial" title="Premium de prueba">
              <Icon name="crown" /> {formatRemaining(session.trial.remainingMs)}
            </span>
          )}
          <InstallButton />
          <nav aria-label="Secciones">
            {PLACES.map((place) => (
              <NavLink key={place.to} to={place.to} onClick={() => speak(place.label)}>
                {place.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className={classic ? 'page' : 'r-main'} id="main">
        <Outlet />
      </main>

      <footer className="r-foot">
        <Link to="/games">Juegos</Link>
        <button type="button" onClick={() => session.askParent(() => navigate('/premium'))}>
          Zona de papás
        </button>
        <button type="button" onClick={session.openHelp}>
          ¿Cómo se juega?
        </button>
        <button type="button" onClick={session.toggleSound} aria-pressed={session.sound}>
          {session.sound ? 'Sonido encendido' : 'Sonido apagado'}
        </button>
        {full.supported && (
          <button type="button" onClick={full.toggle} aria-pressed={full.on}>
            Pantalla completa
          </button>
        )}
        <span>Hecho con cariño por Tigre Dev · Sin anuncios · Sin rastreo</span>
      </footer>

      {session.toast && (
        <div className="toast" role="status">
          {session.toast}
        </div>
      )}

      {overlay?.kind === 'gate' && <ParentGate onPass={overlay.onPass} onClose={closeOverlay} />}
      {overlay?.kind === 'auth' && <AuthDialog onClose={closeOverlay} />}
      {overlay?.kind === 'help' && <HelpDialog onClose={closeOverlay} />}
    </div>
  );
}
