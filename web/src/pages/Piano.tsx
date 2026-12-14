import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { SectionHeader } from '../components/SectionHeader';
import { SoundButton } from '../components/SoundButton';
import { advance, isTuneDone, KEYS, TUNES, type Tune } from '../games/piano';
import { playNote, sfx } from '../lib/sound';
import { speak } from '../lib/speech';

export default function Piano() {
  const [tune, setTune] = useState<Tune | null>(null);
  const [step, setStep] = useState(0);
  const [down, setDown] = useState<number | null>(null);
  const release = useRef<number>(undefined);
  const done = tune !== null && isTuneDone(tune, step);
  const next = tune && !done ? tune.notes[step] : undefined;

  const play = useCallback(
    (index: number) => {
      const key = KEYS[index];
      if (!key) return;
      playNote(key.midi, 0.6, 'triangle', 0.26);
      setDown(index);
      window.clearTimeout(release.current);
      release.current = window.setTimeout(() => setDown(null), 220);
      if (tune) setStep((s) => advance(tune, s, index));
    },
    [tune],
  );

  useEffect(() => () => window.clearTimeout(release.current), []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const index = KEYS.findIndex((k) => k.shortcut === event.key);
      if (index >= 0) play(index);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [play]);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => {
      sfx.win();
      speak('¡Muy bien!');
    }, 500);
    return () => window.clearTimeout(timer);
  }, [done]);

  function choose(value: Tune | null) {
    speak(value?.name ?? 'Toca libre');
    setTune(value);
    setStep(0);
  }

  return (
    <>
      <SectionHeader />

      <div className="r-row r-row--center" role="group" aria-label="Canciones">
        <button
          type="button"
          className="r-chip r-chip--big"
          aria-pressed={tune === null}
          onClick={() => choose(null)}
        >
          Toca libre
        </button>
        {TUNES.map((t) => (
          <button
            key={t.id}
            type="button"
            className="r-chip r-chip--big"
            aria-pressed={tune?.id === t.id}
            onClick={() => choose(t)}
          >
            {t.name}
          </button>
        ))}
        <SoundButton />
      </div>

      <p className="r-say" role="status">
        {!tune && 'Toca las teclas como quieras (o usa los números 1 al 8).'}
        {tune && !done && `Toca la tecla que brilla: ${KEYS[next ?? 0]?.name}`}
        {tune && done && `¡Tocaste ${tune.name} completa!`}
      </p>

      <div className="r-piano">
        {KEYS.map((key, index) => (
          <button
            key={key.midi}
            type="button"
            className="r-key"
            style={{ '--key': key.color } as CSSProperties}
            data-down={down === index || undefined}
            data-next={next === index || undefined}
            // Pointer down, not click: a piano has to sound the moment it is touched.
            onPointerDown={() => play(index)}
            onClick={(event) => {
              // detail 0 is a keyboard or assistive-technology activation
              if (event.detail === 0) play(index);
            }}
          >
            <span>{key.name}</span>
          </button>
        ))}
      </div>

      {done && (
        <>
          <Confetti />
          <div className="r-row r-row--center">
            <button
              type="button"
              className="r-btn r-btn--primary r-btn--big"
              onClick={() => setStep(0)}
            >
              ▶ Otra vez
            </button>
          </div>
        </>
      )}
    </>
  );
}
