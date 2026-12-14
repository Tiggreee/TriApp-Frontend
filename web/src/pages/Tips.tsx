import { useState } from 'react';
import { Link } from 'react-router';
import { SectionHeader } from '../components/SectionHeader';
import { DAILY_TIPS } from '../data/dailyTips';
import { art } from '../data/places';
import { usePrefs } from '../lib/prefs';

export default function Tips() {
  const [index, setIndex] = useState(() => new Date().getDate() % DAILY_TIPS.length);
  const [prefs, update] = usePrefs();
  const tip = DAILY_TIPS[index] ?? DAILY_TIPS[0];
  const isSaved = prefs.saved.includes(index);
  const today = new Date().toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const without = (n: number) => prefs.saved.filter((s) => s !== n);

  return (
    <>
      <SectionHeader />
      <section className="r-tips">
        <article className="r-tip" aria-live="polite">
          <img src={art(`tip-${index}`)} alt="" height="140" />
          <span className="r-eyebrow">
            {today} · {tip?.category}
          </span>
          <p>{tip?.text}</p>
        </article>

        <div className="r-row">
          <button
            type="button"
            className="r-btn"
            onClick={() => setIndex((index + 1) % DAILY_TIPS.length)}
          >
            Otro consejo
          </button>
          <button
            type="button"
            className="r-btn"
            aria-pressed={isSaved}
            onClick={() => update({ saved: isSaved ? without(index) : [...prefs.saved, index] })}
          >
            {isSaved ? 'Guardado' : 'Guardar'}
          </button>
        </div>

        {prefs.saved.length > 0 && (
          <div className="r-saved">
            <h2 className="r-eyebrow">Tus guardados</h2>
            <ul>
              {prefs.saved.map((n) => (
                <li key={n}>
                  <span>{DAILY_TIPS[n]?.text}</span>
                  <button
                    type="button"
                    aria-label={`Quitar de guardados: ${DAILY_TIPS[n]?.text}`}
                    onClick={() => update({ saved: without(n) })}
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link to="/consejos" className="r-more">
          Más consejos →
        </Link>
      </section>
    </>
  );
}
