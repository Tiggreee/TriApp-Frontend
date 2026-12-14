import { type CSSProperties, useState } from 'react';
import { Link } from 'react-router';
import { art, MINI_APPS, PLACES } from '../data/places';
import { useUnlock } from '../hooks/useUnlock';
import { speak } from '../lib/speech';
import { useSession } from '../state/session';

const GREETINGS = ['Buenas noches', 'Buenos días', 'Buenas tardes', 'Buenas noches'];

export default function Home() {
  const { isRegistered } = useSession();
  const unlock = useUnlock();
  const [greeting] = useState(() => GREETINGS[Math.floor(new Date().getHours() / 6)]);

  return (
    <>
      <section className="r-hero">
        <div className="r-hero__text">
          <span className="r-eyebrow">{greeting}</span>
          <h1>Bienvenida al pueblo de las capibaras</h1>
          <p>
            Cada edificio guarda algo distinto: música, colores, tu avatar, maquillaje, un consejo
            del día y un afinador. Entra donde quieras.
          </p>
        </div>

        <div className="r-house">
          <div className="r-sign">
            <i className="r-sign__nail" />
            <svg viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
              <path d="M50 2 L10 32 M50 2 L90 32" />
            </svg>
            <div className="r-sign__board">Casa Morada</div>
          </div>
          <img
            src={art('tip-3')}
            width="280"
            height="326"
            fetchPriority="high"
            alt="Renata con su gato negro"
          />
          <img
            src={art('hero')}
            width="250"
            height="324"
            fetchPriority="high"
            alt="Capibara con corazón"
          />
          <div className="r-house__pair">
            <img src={art('tip-4')} width="256" height="338" alt="Dino con su vaso" />
            <img src={art('dog')} width="140" height="156" alt="Perrito mirándola" />
          </div>
        </div>
      </section>

      <ul className="r-places" aria-label="Lugares del pueblo">
        {PLACES.map((place) => {
          const locked = place.needsAccount && !isRegistered;
          const inner = (
            <>
              <span className="r-place__art">
                <img
                  src={place.art}
                  width="300"
                  height="240"
                  loading="lazy"
                  decoding="async"
                  alt={`Capibara de ${place.label}`}
                />
              </span>
              <span className="r-place__text">
                <b>{place.label}</b>
                <span>{place.blurb}</span>
                {locked && <span className="sr-only">Necesita permiso de un adulto</span>}
              </span>
            </>
          );
          const style = { '--hue': place.hue } as CSSProperties;
          return (
            <li key={place.to}>
              {locked ? (
                <button
                  type="button"
                  className="r-place"
                  style={style}
                  onClick={() => {
                    speak(place.label);
                    unlock();
                  }}
                >
                  {inner}
                </button>
              ) : (
                <Link
                  to={place.to}
                  className="r-place"
                  style={style}
                  onClick={() => speak(place.label)}
                >
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <section className="r-stack r-play" aria-labelledby="play-title">
        <h2 id="play-title">Para jugar y crear</h2>
        <ul className="r-places">
          {MINI_APPS.map((app) => (
            <li key={app.to}>
              <Link
                to={app.to}
                className="r-place"
                style={{ '--hue': app.hue } as CSSProperties}
                onClick={() => speak(app.label)}
              >
                <span className="r-place__art">
                  <img
                    src={app.art}
                    width="300"
                    height="240"
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                </span>
                <span className="r-place__text">
                  <b>{app.label}</b>
                  <span>{app.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
