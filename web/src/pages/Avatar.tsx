import { Link } from 'react-router';
import { SectionHeader } from '../components/SectionHeader';
import { art } from '../data/places';
import { usePrefs } from '../lib/prefs';
import { sfx } from '../lib/sound';
import { useSession } from '../state/session';

const OUTFITS = [
  { id: 'out-natural', label: 'Natural' },
  { id: 'avatar', label: 'Flores' },
  { id: 'out-chef', label: 'Chef' },
  { id: 'out-astro', label: 'Astronauta' },
  { id: 'out-doctor', label: 'Doctora' },
  { id: 'out-fire', label: 'Bombera' },
];

const BACKGROUNDS = [
  { name: 'Durazno', hue: 25 },
  { name: 'Vainilla', hue: 85 },
  { name: 'Menta', hue: 150 },
  { name: 'Cielo', hue: 220 },
  { name: 'Lila', hue: 300 },
  { name: 'Rosa', hue: 350 },
];
const background = (hue: number) => `oklch(0.9 0.06 ${hue})`;

const SIZE = 1080;

async function download(name: string, outfit: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  const image = new Image();
  image.src = art(outfit);
  await Promise.all([image.decode(), document.fonts.load("700 72px 'Fredoka Variable'")]);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const scale = Math.min(760 / image.width, 800 / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.drawImage(image, (SIZE - width) / 2, SIZE - height - 90, width, height);
  ctx.fillStyle = '#3a2533';
  ctx.font = "700 72px 'Fredoka Variable', sans-serif";
  ctx.fillText(name, 70, 130);
  const link = document.createElement('a');
  link.download = `${name}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

const pick = (length: number) => Math.floor(Math.random() * length);

export default function Avatar() {
  const [prefs, update] = usePrefs();
  const { showToast } = useSession();
  const outfit = OUTFITS.find((o) => o.id === prefs.acc) ?? OUTFITS[1];
  const bg = BACKGROUNDS[prefs.bg] ?? BACKGROUNDS[0];
  if (!outfit || !bg) return null;

  return (
    <>
      <SectionHeader />
      <section className="r-split">
        <div className="r-avatar" style={{ background: background(bg.hue) }}>
          <img src={art(outfit.id)} alt={`Capibara ${outfit.label.toLowerCase()}`} />
          <span>{prefs.name}</span>
        </div>

        <div className="r-stack r-stack--wide">
          <label className="r-field">
            Nombre
            <input
              value={prefs.name}
              maxLength={30}
              autoComplete="off"
              onChange={(e) => update({ name: e.target.value })}
            />
          </label>

          <fieldset className="r-field">
            <legend>Atuendo</legend>
            <div className="r-row">
              {OUTFITS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className="r-chip"
                  aria-pressed={o.id === outfit.id}
                  onClick={() => {
                    update({ acc: o.id });
                    sfx.pop();
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="r-field">
            <legend>Fondo</legend>
            <div className="r-row">
              {BACKGROUNDS.map((b, i) => (
                <button
                  key={b.name}
                  type="button"
                  className="r-dot"
                  style={{ background: background(b.hue) }}
                  aria-label={`Fondo ${b.name}`}
                  aria-pressed={b.name === bg.name}
                  onClick={() => update({ bg: i })}
                />
              ))}
            </div>
          </fieldset>

          <div className="r-row">
            <button
              type="button"
              className="r-btn"
              onClick={() => {
                download(prefs.name.trim() || 'Capi', outfit.id, background(bg.hue)).catch(() =>
                  showToast('No pudimos crear la imagen. Intenta otra vez.'),
                );
              }}
            >
              Descargar imagen
            </button>
            <button
              type="button"
              className="r-btn r-btn--primary"
              onClick={() => {
                update({
                  acc: OUTFITS[pick(OUTFITS.length)]?.id ?? outfit.id,
                  bg: pick(BACKGROUNDS.length),
                });
                sfx.win();
              }}
            >
              Sorpréndeme
            </button>
          </div>

          <Link to="/avatar/personajes" className="r-more">
            Más personajes dibujados con tu nombre →
          </Link>
        </div>
      </section>
    </>
  );
}
