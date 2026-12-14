import { useState } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { useFavorites } from '../hooks/useFavorites';
import { useUnlock } from '../hooks/useUnlock';
import { oklchToHex, spanishColorName } from '../lib/colors';
import { sfx } from '../lib/sound';
import { speak } from '../lib/speech';
import { useSession } from '../state/session';

const SCHEMES: Record<string, number[]> = {
  Análoga: [-40, -20, 0, 20, 40],
  Complementaria: [0, 15, 180, 195, 165],
  Tríada: [0, 120, 240, 20, 140],
};
const SHADES = [
  { name: 'Bruma', l: 0.86 },
  { name: 'Pétalo', l: 0.76 },
  { name: 'Centro', l: 0.66 },
  { name: 'Profundo', l: 0.56 },
  { name: 'Noche', l: 0.46 },
];
const CHROMA = 0.12;

// `hue` is missing on palettes saved before the redesign.
type SavedPalette = { key: string; mode: string; colors: string[]; hue?: number };

export default function Colors() {
  const { isRegistered } = useSession();
  const unlock = useUnlock();
  const [hue, setHue] = useState(300);
  const [scheme, setScheme] = useState('Análoga');
  const [copied, setCopied] = useState('');
  const favorites = useFavorites<SavedPalette>('color', (p) => p.key);

  const palette = (SCHEMES[scheme] ?? []).map((offset, i) => {
    const h = (((hue + offset) % 360) + 360) % 360;
    const shade = SHADES[i] ?? { name: '', l: 0.66 };
    return {
      name: shade.name,
      css: `oklch(${shade.l} ${CHROMA} ${h})`,
      hex: oklchToHex(shade.l, CHROMA, h),
    };
  });
  const current: SavedPalette = {
    key: `${hue}-${scheme}`,
    mode: scheme,
    colors: palette.map((c) => c.hex),
    hue,
  };
  const isSaved = favorites.isFavorite(current);

  function copy(hex: string) {
    sfx.pop();
    speak(spanishColorName(hex));
    navigator.clipboard?.writeText(hex).then(
      () => setCopied(`Copiado ${hex}`),
      () => setCopied(`No se pudo copiar ${hex}`),
    );
  }

  function restore(saved: SavedPalette) {
    if (saved.hue !== undefined && saved.mode in SCHEMES) {
      setHue(saved.hue);
      setScheme(saved.mode);
      return;
    }
    navigator.clipboard?.writeText(saved.colors.join(', ')).then(
      () => setCopied('Copiados los códigos de tu paleta'),
      () => setCopied(saved.colors.join(', ')),
    );
  }

  return (
    <>
      <SectionHeader />
      <section className="r-stack">
        <div className="r-panel r-hue">
          <b>Tono base</b>
          <input
            type="range"
            aria-label="Tono base"
            min="0"
            max="360"
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
          />
          <output>{hue}°</output>
          <div className="r-row">
            {Object.keys(SCHEMES).map((name) => (
              <button
                key={name}
                type="button"
                className="r-chip"
                aria-pressed={scheme === name}
                onClick={() => setScheme(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="r-swatches">
          {palette.map((color) => (
            <button
              key={color.name}
              type="button"
              className="r-swatch"
              onClick={() => copy(color.hex)}
              aria-label={`${color.name}, ${color.hex}. Toca para copiar`}
            >
              <i style={{ background: color.css }} />
              <span>
                <b>{color.name}</b>
                <code>{color.hex}</code>
              </span>
            </button>
          ))}
        </div>

        <span role="status" className="r-muted">
          {copied || 'Toca un color para copiar su código.'}
        </span>

        <div className="r-row">
          <button
            type="button"
            className="r-chip"
            aria-pressed={isSaved}
            onClick={isRegistered ? () => favorites.toggle(current) : unlock}
          >
            {isSaved ? 'Paleta guardada' : 'Guardar paleta'}
          </button>
        </div>

        {favorites.items.length > 0 && (
          <div className="r-stack">
            <h2 className="r-eyebrow">Tus paletas</h2>
            <div className="r-row">
              {favorites.items.map((saved) => (
                <button
                  key={saved.key}
                  type="button"
                  className="r-palette"
                  onClick={() => restore(saved)}
                  aria-label="Ver esta paleta"
                >
                  {saved.colors.map((c, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: palette can repeat a colour
                    <i key={i} style={{ background: c }} />
                  ))}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
