export interface PianoKey {
  midi: number;
  name: string;
  /** Computer keyboard shortcut. */
  shortcut: string;
  color: string;
}

// One octave of white keys, C to C: enough for simple songs and big enough for small fingers.
export const KEYS: PianoKey[] = [
  { midi: 60, name: 'Do', shortcut: '1', color: '#ff9aa2' },
  { midi: 62, name: 'Re', shortcut: '2', color: '#ffb77a' },
  { midi: 64, name: 'Mi', shortcut: '3', color: '#ffd96b' },
  { midi: 65, name: 'Fa', shortcut: '4', color: '#a8e08f' },
  { midi: 67, name: 'Sol', shortcut: '5', color: '#8fd8d2' },
  { midi: 69, name: 'La', shortcut: '6', color: '#9cc3ff' },
  { midi: 71, name: 'Si', shortcut: '7', color: '#c4adff' },
  { midi: 72, name: 'Do agudo', shortcut: '8', color: '#ffa8dc' },
];

export interface Tune {
  id: string;
  name: string;
  /** Indexes into KEYS. Traditional, public-domain melodies. */
  notes: number[];
}

export const TUNES: Tune[] = [
  { id: 'estrellita', name: 'Estrellita', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { id: 'martinillo', name: 'Martinillo', notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] },
];

/** Guided play: the right key moves on, any other key just sounds. Nothing is ever lost. */
export function advance(tune: Tune, step: number, key: number): number {
  return tune.notes[step] === key ? step + 1 : step;
}

export const isTuneDone = (tune: Tune, step: number) => step >= tune.notes.length;
