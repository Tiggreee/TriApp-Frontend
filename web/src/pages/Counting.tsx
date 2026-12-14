import { useEffect, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { SectionHeader } from '../components/SectionHeader';
import { SoundButton } from '../components/SoundButton';
import { art } from '../data/places';
import { type CountMode, createRound } from '../games/counting';
import { sfx } from '../lib/sound';
import { speak } from '../lib/speech';

const THINGS = [
  { src: art('out-natural'), one: 'capibara', question: '¿Cuántas capibaras hay?' },
  { src: art('pom'), one: 'perrito', question: '¿Cuántos perritos hay?' },
  { src: art('out-astro'), one: 'astronauta', question: '¿Cuántos astronautas hay?' },
];

const MODES: { id: CountMode; name: string }[] = [
  { id: 'count', name: 'Contar' },
  { id: 'add', name: 'Sumar' },
];

export default function Counting() {
  const [mode, setMode] = useState<CountMode>('count');
  const [{ round, turn }, setGame] = useState(() => ({ round: createRound('count'), turn: 0 }));
  const [tapped, setTapped] = useState<string[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const thing = THINGS[turn % THINGS.length] as (typeof THINGS)[number];
  const solved = picked === round.answer;
  const question =
    mode === 'count' ? thing.question : `¿Cuánto es ${round.groups[0]} más ${round.groups[1]}?`;

  useEffect(() => speak(question), [question]);

  function deal(nextMode: CountMode) {
    setMode(nextMode);
    setGame((g) => ({
      round: createRound(nextMode, Math.random, g.round.answer),
      turn: g.turn + 1,
    }));
    setTapped([]);
    setPicked(null);
  }

  function count(id: string) {
    if (tapped.includes(id)) return;
    sfx.pop();
    speak(String(tapped.length + 1));
    setTapped([...tapped, id]);
  }

  function pick(value: number) {
    setPicked(value);
    if (value === round.answer) {
      sfx.win();
      speak(`¡Sí! ${value}`);
    } else {
      sfx.tap();
      speak('Casi. Contemos otra vez.');
      setTapped([]);
    }
  }

  return (
    <>
      <SectionHeader />

      <div className="r-row r-row--center" role="group" aria-label="Juego">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="r-chip r-chip--big"
            aria-pressed={mode === m.id}
            onClick={() => deal(m.id)}
          >
            {m.name}
          </button>
        ))}
        <button type="button" className="r-btn r-btn--big" onClick={() => speak(question)}>
          Escuchar
        </button>
        <SoundButton />
      </div>

      <h2 className="r-say">{question}</h2>

      <div className="r-things">
        {round.groups.map((size, g) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: one or two fixed groups per round
          <div key={`${turn}-${g}`} className="r-things__group">
            {g > 0 && (
              <span className="r-things__plus" aria-hidden="true">
                +
              </span>
            )}
            <div className="r-things__set">
              {Array.from({ length: size }, (_, i) => `${g}-${i}`).map((id) => {
                const order = tapped.indexOf(id) + 1;
                return (
                  <button
                    key={id}
                    type="button"
                    className="r-thing"
                    aria-label={order ? `${thing.one}, número ${order}` : `Contar ${thing.one}`}
                    onClick={() => count(id)}
                  >
                    <img src={thing.src} alt="" />
                    {order > 0 && <b aria-hidden="true">{order}</b>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="r-row r-row--center" role="group" aria-label="Respuestas">
        {round.choices.map((value) => (
          <button
            key={value}
            type="button"
            className="r-number"
            data-state={picked === value ? (solved ? 'yes' : 'again') : undefined}
            disabled={solved && picked !== value}
            onClick={() => pick(value)}
          >
            {value}
          </button>
        ))}
      </div>

      <p className="r-say" role="status">
        {picked !== null &&
          (solved ? `¡Sí, son ${round.answer}!` : 'Casi. Toca y contamos juntas.')}
      </p>

      {solved && (
        <>
          <Confetti key={turn} />
          <div className="r-row r-row--center">
            <button
              type="button"
              className="r-btn r-btn--primary r-btn--big"
              onClick={() => deal(mode)}
            >
              ▶ Otra
            </button>
          </div>
        </>
      )}
    </>
  );
}
