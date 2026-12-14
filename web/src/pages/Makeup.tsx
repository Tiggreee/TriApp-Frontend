import { useState } from 'react';
import { Link } from 'react-router';
import { SectionHeader } from '../components/SectionHeader';
import { LOOKS } from '../data/looks';

const VIDEO = /\.(mp4|webm)$/i;

export default function Makeup() {
  const [key, setKey] = useState(LOOKS[0].key);
  const [step, setStep] = useState(0);
  const look = LOOKS.find((l) => l.key === key) ?? LOOKS[0];

  return (
    <>
      <SectionHeader />
      <section className="r-split r-split--top">
        <div className="r-stack">
          {LOOKS.map((l) => (
            <button
              key={l.key}
              type="button"
              className="r-look"
              aria-pressed={l.key === look.key}
              onClick={() => {
                setKey(l.key);
                setStep(0);
              }}
            >
              <b>{l.title}</b>
              <span>{l.meta}</span>
            </button>
          ))}
          <Link to="/makeup/tutoriales" className="r-more">
            Más tutoriales →
          </Link>
        </div>

        <div className="r-panel r-stack">
          <div className="r-media">
            {look.media && VIDEO.test(look.media) && (
              // biome-ignore lint/a11y/useMediaCaption: owner-provided clip without speech track
              <video src={look.media} controls playsInline />
            )}
            {look.media && !VIDEO.test(look.media) && <img src={look.media} alt={look.title} />}
            {!look.media && <span>Video o foto · {look.title}</span>}
          </div>
          <span className="r-eyebrow">
            Paso {step + 1} de {look.steps.length}
          </span>
          <p className="r-step" aria-live="polite">
            {look.steps[step]}
          </p>
          <div className="r-row r-steps">
            <button type="button" onClick={() => setStep(Math.max(0, step - 1))}>
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setStep(Math.min(look.steps.length - 1, step + 1))}
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
