import { type CSSProperties, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { MINI_APPS, PLACES } from '../data/places';

/** "Back to town" link, title, description and the guide capybara of a section. */
export function SectionHeader() {
  const { pathname } = useLocation();
  const place = [...PLACES, ...MINI_APPS].find((p) => pathname.startsWith(p.to));

  useEffect(() => {
    if (!place) return;
    const previous = document.title;
    document.title = `${place.label} · Renata's Finder`;
    return () => {
      document.title = previous;
    };
  }, [place]);

  if (!place) return null;

  return (
    <header className="r-head">
      <div className="r-head__text">
        <Link to="/" className="r-back">
          ← Volver al pueblo
        </Link>
        <h1>{place.label}</h1>
        <p>{place.blurb}</p>
      </div>
      <div className="r-head__guide" style={{ '--hue': place.hue } as CSSProperties}>
        <img src={place.art} alt="" width="160" height="160" />
      </div>
    </header>
  );
}
