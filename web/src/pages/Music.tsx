import { useQuery } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { useFavorites } from '../hooks/useFavorites';
import { usePreviewPlayer } from '../hooks/usePreviewPlayer';
import { useUnlock } from '../hooks/useUnlock';
import { useVoiceSearch } from '../hooks/useVoiceSearch';
import { searchTracks, type Track } from '../lib/itunes';
import { usePrefs } from '../lib/prefs';
import { useSession } from '../state/session';

const IDEAS = ['Bad Bunny', 'lofi chill', 'Karol G', 'K-pop', 'baladas 80s'];
const trackKey = (t: Track) => t.trackId;
const spotifyLink = (t: Track) =>
  `https://open.spotify.com/search/${encodeURIComponent(`${t.trackName} ${t.artistName}`)}`;

export default function Music() {
  const { isRegistered } = useSession();
  const unlock = useUnlock();
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  const [prefs, update] = usePrefs();
  const favorites = useFavorites<Track>('music', trackKey, 'music-favs');
  const player = usePreviewPlayer();
  const [playing, setPlaying] = useState<Track | null>(null);

  const results = useQuery({
    queryKey: ['tracks', query],
    queryFn: ({ signal }) => searchTracks(query, signal),
    enabled: query.length > 0,
    staleTime: 5 * 60_000,
  });

  function search(value: string) {
    const clean = value.trim();
    if (!clean) return;
    setTerm(clean);
    setQuery(clean);
    const others = prefs.recent.filter((r) => r.toLowerCase() !== clean.toLowerCase());
    update({ recent: [clean, ...others].slice(0, 6) });
  }

  const voice = useVoiceSearch(search);

  function submit(event: FormEvent) {
    event.preventDefault();
    search(term);
  }

  const tracks = query ? (results.data ?? []) : favorites.items;
  const chips = prefs.recent.length > 0 ? prefs.recent : IDEAS;

  function note() {
    if (results.isFetching) return 'Buscando…';
    if (results.isError) return 'No hay conexión. Intenta de nuevo.';
    if (query && results.data?.length === 0) return 'Sin resultados. Prueba con otra búsqueda.';
    if (query) return `${tracks.length} resultados · vista previa de 30 s, cortesía de Apple`;
    return favorites.items.length > 0 ? 'Tus favoritos' : 'Busca una canción para empezar.';
  }

  return (
    <>
      <SectionHeader />
      <section className="r-stack">
        <form className="r-search" onSubmit={submit} role="search">
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Canción, artista o álbum"
            aria-label="Buscar canciones o artistas"
          />
          {voice.supported && (
            <button
              type="button"
              className="r-search__voice"
              onClick={isRegistered ? voice.start : unlock}
              aria-label="Buscar por voz"
              aria-pressed={voice.listening}
            >
              {voice.listening ? '■' : 'Voz'}
            </button>
          )}
          <button type="submit" className="r-btn r-btn--primary">
            Buscar
          </button>
        </form>

        <div className="r-row">
          <span className="r-eyebrow">{prefs.recent.length > 0 ? 'Recientes' : 'Ideas'}</span>
          {chips.map((chip) => (
            <button key={chip} type="button" className="r-chip" onClick={() => search(chip)}>
              {chip}
            </button>
          ))}
        </div>

        <span role="status" className="r-muted">
          {note()}
        </span>

        {tracks.length > 0 && (
          <ul className="r-tracks">
            {tracks.map((track) => {
              const on = player.playingId === track.trackId;
              const fav = favorites.isFavorite(track);
              return (
                <li key={track.trackId} data-on={on}>
                  <button
                    type="button"
                    className="r-tracks__play"
                    onClick={() => {
                      if (!track.previewUrl) return;
                      setPlaying(track);
                      player.toggle(track.trackId, track.previewUrl);
                    }}
                    aria-pressed={on}
                    aria-label={`${on ? 'Pausar' : 'Escuchar'} ${track.trackName}`}
                  >
                    <img src={track.artworkUrl100} alt="" width="52" height="52" loading="lazy" />
                    <span aria-hidden="true">{on ? '❚❚' : '▶'}</span>
                  </button>
                  <span className="r-tracks__info">
                    <b>{track.trackName}</b>
                    <span>{track.artistName}</span>
                  </span>
                  <button
                    type="button"
                    className="r-tracks__fav"
                    onClick={isRegistered ? () => favorites.toggle(track) : unlock}
                    aria-pressed={fav}
                    aria-label={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                  >
                    {fav ? '♥' : '♡'}
                  </button>
                  <a href={spotifyLink(track)} target="_blank" rel="noopener noreferrer">
                    Abrir
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        {playing && player.playingId === playing.trackId && (
          <div className="r-now">
            <span className="r-eyebrow">Sonando</span>
            <b>
              {playing.trackName} · {playing.artistName}
            </b>
            <div className="r-now__bar">
              <div style={{ width: `${player.progress}%` }} />
            </div>
          </div>
        )}
      </section>
    </>
  );
}
