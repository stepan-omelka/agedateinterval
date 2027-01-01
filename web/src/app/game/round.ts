import { halfPlusSeven } from '@shared/dating-range';
import { ADULT_AGE } from '../adult-age';

/** Two ages to judge, and whether the rule lets them pass. */
export type Round = {
  readonly older: number;
  readonly younger: number;
  readonly passes: boolean;
};

// From 24 up the youngest allowed partner is 19 or older, so a pair that fails has two adults too.
const YOUNGEST_OLDER = 24;
const OLDEST_OLDER = 80;

/** The next pair: as likely to pass as not, and closer to the limit the longer the streak. */
export function nextRound(streak: number, random: () => number = Math.random): Round {
  const pick = (from: number, to: number) => from + Math.floor(random() * (to - from + 1));
  const passes = random() < 0.5;
  const older = pick(YOUNGEST_OLDER, OLDEST_OLDER);
  const youngestAllowed = Math.ceil(halfPlusSeven(older));
  const spread = Math.max(1, 6 - Math.floor(streak / 3));
  const younger = passes
    ? pick(youngestAllowed, Math.min(youngestAllowed + spread, older))
    : pick(Math.max(youngestAllowed - spread, ADULT_AGE), youngestAllowed - 1);
  return { older, younger, passes };
}

/** Seconds to answer in: from 8 down to 3 as the streak grows. */
export function secondsFor(streak: number): number {
  return Math.max(3, 8 - streak / 2);
}

/** The rule worked out for `round`, shown when the game ends on it. */
export function explain({ older, younger, passes }: Round): string {
  return `Half of ${older} plus 7 is ${halfPlusSeven(older)}. ${younger} is ${passes ? 'a pass' : 'yikes'}.`;
}
