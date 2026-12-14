import { type Rng, shuffle } from '../lib/rng';

export type CountMode = 'count' | 'add';

export interface Round {
  /** One group when counting, two when adding. */
  groups: number[];
  answer: number;
  choices: number[];
}

export const MAX_TOTAL = 10;

const between = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1));

export function createRound(mode: CountMode, rng: Rng = Math.random, previous?: number): Round {
  const min = mode === 'add' ? 2 : 1;
  let answer = between(min, MAX_TOTAL, rng);
  // Two rounds in a row with the same answer look like nothing happened.
  if (answer === previous) answer = answer === MAX_TOTAL ? min : answer + 1;

  const first = mode === 'add' ? between(1, answer - 1, rng) : answer;
  const groups = mode === 'add' ? [first, answer - first] : [first];

  const others = shuffle(
    Array.from({ length: MAX_TOTAL }, (_, i) => i + 1).filter((n) => n !== answer),
    rng,
  ).slice(0, 2);

  return { groups, answer, choices: [answer, ...others].sort((a, b) => a - b) };
}
