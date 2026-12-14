import { useEffect, useState } from 'react';
import type { Tuning } from '../data/instruments';
import { useTuner } from '../hooks/useTuner';
import { centsOff, hzToNote, nearestTarget, tuneState } from '../lib/pitch';
import { getAudio } from '../lib/sound';

/** The needle stops this many cents away from the centre. */
const METER_RANGE = 45;
/** A note closer than this to a string counts as that string being played. */
const AUTO_CENTS = 100;

const letterOf = (note: string) => note.replace(/-?\d+$/, '');
/** One decimal, dropped when it is zero: 880, 659.3. */
const shortHz = (hz: number) => String(Math.round(hz * 10) / 10);

function playReference(hz: number) {
  const ctx = getAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = 'triangle';
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.35, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 1.7);
}

export function Tuner({ name, tuning }: { name: string; tuning: Tuning }) {
  const { strings } = tuning;
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const { status, hz, start, stop } = useTuner();
  const listening = status === 'listening';

  // Which string is sounding, if any: the closest one within a semitone.
  const nearest = hz
    ? nearestTarget(
        hz,
        strings.map((s) => s.hz),
      )
    : null;
  const heardIndex = nearest && Math.abs(nearest.cents) <= AUTO_CENTS ? nearest.index : null;

  // In auto mode the string being played becomes the target, and stays selected afterwards.
  const activeIndex = auto && heardIndex !== null ? heardIndex : index;
  useEffect(() => {
    if (auto && heardIndex !== null) setIndex(heardIndex);
  }, [auto, heardIndex]);

  const target = strings[activeIndex] ?? strings[0];
  const cents = hz ? centsOff(hz, target.hz) : null;
  const state = cents === null ? null : tuneState(cents);
  const needle = 50 + Math.max(-METER_RANGE, Math.min(METER_RANGE, cents ?? 0));

  const select = (next: number) => {
    setAuto(false);
    setIndex((next + strings.length) % strings.length);
  };

  function verdict() {
    if (!listening) return 'Micrófono apagado';
    if (cents === null) return 'Toca la cuerda';
    if (Math.abs(cents) > 150) return `Toca la cuerda ${target.number}`;
    if (state === 'ok') return 'Afinada';
    return state === 'low' ? 'Sube' : 'Baja';
  }

  const mic = {
    idle: 'toca para escuchar',
    starting: 'abriendo el micrófono…',
    listening: 'escuchando',
    denied: 'No pudimos usar el micrófono. Revisa los permisos del navegador.',
    unsupported: 'Este navegador no puede usar el micrófono.',
  }[status];

  return (
    <section className="r-split" aria-label={`Afinador de ${name}`}>
      <div className="r-meter" data-state={listening ? (state ?? 'idle') : 'off'}>
        <span className="r-eyebrow">Ukulele sopranino · cuerda {target.number}</span>
        <div className="r-meter__note">
          <b>{letterOf(target.note)}</b>
          <span>
            <span data-testid="heard-hz">{hz ? hz.toFixed(1) : '—'} Hz</span>
            <small>{hz ? `Escucho ${hzToNote(hz)}` : ''}</small>
          </span>
        </div>
        <div className="r-meter__track">
          <i />
          <b style={{ left: `${needle}%` }} />
        </div>
        <div className="r-meter__scale">
          <span>Grave</span>
          <strong aria-live="polite">{verdict()}</strong>
          <span>Aguda</span>
        </div>
        <span role="status">
          Objetivo <span data-testid="target-hz">{shortHz(target.hz)}</span> Hz · {mic}
        </span>
      </div>

      <div className="r-stack">
        <div className="r-strings" role="group" aria-label="Cuerdas">
          {strings.map((s, i) => (
            <button
              key={s.number}
              type="button"
              aria-pressed={i === activeIndex}
              data-heard={i === heardIndex}
              aria-label={`Cuerda ${s.number}, ${s.note}, ${s.hz.toFixed(2)} hertz`}
              onClick={() => select(i)}
            >
              <small>Cuerda {s.number}</small>
              <b>{letterOf(s.note)}</b>
              <small>{shortHz(s.hz)} Hz</small>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="r-btn r-btn--primary"
          onClick={listening ? stop : () => void start()}
          aria-pressed={listening}
        >
          {listening ? 'Apagar micrófono' : 'Activar micrófono'}
        </button>
        <div className="r-row">
          <button type="button" className="r-chip" onClick={() => select(activeIndex - 1)}>
            Cuerda anterior
          </button>
          <button type="button" className="r-chip" onClick={() => select(activeIndex + 1)}>
            Cuerda siguiente
          </button>
          <button type="button" className="r-chip" onClick={() => playReference(target.hz)}>
            Escuchar nota
          </button>
          <button
            type="button"
            className="r-chip"
            aria-label="Selección automática de cuerda"
            aria-pressed={auto}
            onClick={() => setAuto((on) => !on)}
          >
            {auto ? 'Auto' : 'Manual'}
          </button>
        </div>
      </div>
    </section>
  );
}
