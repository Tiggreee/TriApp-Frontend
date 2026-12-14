import { type KeyboardEvent, useEffect, useReducer, useState } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { SoundButton } from '../components/SoundButton';
import { PAGES, PALETTE, type Page } from '../data/coloring';
import { type Fills, paintReducer, startPaint } from '../games/paint';
import { sfx } from '../lib/sound';
import { speak } from '../lib/speech';
import { readJSON, writeJSON } from '../lib/storage';

type Color = (typeof PALETTE)[number];

const saveKey = (page: Page) => `paint:${page.id}`;

function Sheet({ page, color }: { page: Page; color: Color }) {
  const [state, dispatch] = useReducer(paintReducer, undefined, () =>
    startPaint(readJSON<Fills>(saveKey(page), {})),
  );

  // The drawing stays on this device only.
  useEffect(() => writeJSON(saveKey(page), state.fills), [page, state.fills]);

  function paint(region: string) {
    sfx.pop();
    dispatch({ type: 'paint', region, color: color.hex });
  }

  function onKey(event: KeyboardEvent, region: string) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    paint(region);
  }

  return (
    <div className="r-stack">
      <svg className="r-sheet" viewBox="0 0 300 300">
        <title>{`Dibujo para colorear: ${page.name}`}</title>
        {page.regions.map((region) => {
          const fill = state.fills[region.id];
          const painted = PALETTE.find((c) => c.hex === fill)?.name.toLowerCase();
          return (
            <path
              key={region.id}
              d={region.d}
              fill={fill ?? '#fff'}
              role="button"
              tabIndex={0}
              aria-label={`${region.name}, ${painted ?? 'sin pintar'}`}
              onClick={() => paint(region.id)}
              onKeyDown={(event) => onKey(event, region.id)}
            />
          );
        })}
        <path className="r-sheet__details" d={page.details} />
      </svg>

      <div className="r-row r-row--center">
        <button
          type="button"
          className="r-btn r-btn--big"
          onClick={() => dispatch({ type: 'undo' })}
          disabled={state.past.length === 0}
        >
          ↩ Deshacer
        </button>
        <button
          type="button"
          className="r-btn r-btn--big"
          onClick={() => dispatch({ type: 'clear' })}
          disabled={Object.keys(state.fills).length === 0}
        >
          ✕ Borrar todo
        </button>
      </div>
    </div>
  );
}

export default function Paint() {
  const [page, setPage] = useState(PAGES[0] as Page);
  const [color, setColor] = useState(PALETTE[0] as Color);

  return (
    <>
      <SectionHeader />

      <div className="r-row r-row--center" role="group" aria-label="Dibujos">
        {PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="r-chip r-chip--big"
            aria-pressed={p.id === page.id}
            onClick={() => {
              speak(p.name);
              setPage(p);
            }}
          >
            {p.name}
          </button>
        ))}
        <SoundButton />
      </div>

      <div className="r-paints" role="group" aria-label="Colores">
        {PALETTE.map((c) => (
          <button
            key={c.hex}
            type="button"
            className="r-paint"
            style={{ background: c.hex }}
            aria-label={c.name}
            aria-pressed={c.hex === color.hex}
            onClick={() => {
              speak(c.name);
              setColor(c);
            }}
          />
        ))}
      </div>

      <Sheet key={page.id} page={page} color={color} />
    </>
  );
}
