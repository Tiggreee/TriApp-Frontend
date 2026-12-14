import { useSession } from '../state/session';
import { Icon } from './Icon';

/** Mute switch kept in sight on the play pages. */
export function SoundButton() {
  const { sound, toggleSound } = useSession();
  return (
    <button type="button" className="r-btn r-sound" onClick={toggleSound} aria-pressed={sound}>
      <Icon name={sound ? 'volume' : 'mute'} />
      {sound ? 'Con sonido' : 'En silencio'}
    </button>
  );
}
