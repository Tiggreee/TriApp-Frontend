/** Region id -> colour. A region that is missing is still unpainted. */
export type Fills = Record<string, string>;

export interface PaintState {
  fills: Fills;
  /** Earlier pictures, newest last, so every stroke (and "Borrar") can be undone. */
  past: Fills[];
}

export type PaintAction =
  { type: 'paint'; region: string; color: string } | { type: 'undo' } | { type: 'clear' };

const HISTORY = 50;

export const startPaint = (fills: Fills = {}): PaintState => ({ fills, past: [] });

export function paintReducer(state: PaintState, action: PaintAction): PaintState {
  if (action.type === 'undo') {
    const previous = state.past.at(-1);
    return previous ? { fills: previous, past: state.past.slice(0, -1) } : state;
  }
  const past = [...state.past, state.fills].slice(-HISTORY);
  if (action.type === 'clear') {
    return Object.keys(state.fills).length ? { fills: {}, past } : state;
  }
  if (state.fills[action.region] === action.color) return state;
  return { fills: { ...state.fills, [action.region]: action.color }, past };
}
