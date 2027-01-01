import { MAX_AGE, MIN_AGE } from '@shared/dating-range';
import { ADULT_AGE } from '../adult-age';
import type { Note } from '../note-list/note-list';
import { years } from '../years';
import type { Verdict } from './verdict';

/** What else there is to say about two people in the calendar year `year`. */
export function factsAbout(verdict: Verdict, year: number): Note[] {
  return [waitingGame(verdict), cultureGap(verdict, year), famousGap(verdict)].filter(
    note => note !== undefined,
  );
}

/**
 * Two people of the same age pass from 14 on, and every year between them adds one year to that:
 * y = (y + gap) / 2 + 7 solves to y = gap + 14.
 */
function waitingGame({ gap, younger, margin }: Verdict): Note | undefined {
  const fineAt = { older: 2 * gap + MIN_AGE, younger: gap + MIN_AGE };
  const note = (text: string) => ({ emoji: '⏳', title: 'The waiting game', text });
  if (margin < 0) {
    const wait = years(fineAt.younger - younger);
    return note(
      fineAt.older > MAX_AGE
        ? `Wait ${wait}. At ${fineAt.older} and ${fineAt.younger} this is totally fine. Stay hydrated.`
        : `Wait ${wait}. At ${fineAt.older} and ${fineAt.younger} it's fine.`,
    );
  }
  if (fineAt.younger < ADULT_AGE) {
    return undefined;
  }
  return note(
    margin === 0
      ? "This is the very first year it's fine."
      : `Fine since ${fineAt.older} and ${fineAt.younger}.`,
  );
}

/** Oldest first: of those between the two births, the oldest says the most about the gap. */
const LANDMARKS = [
  { name: 'the Moon landing', year: 1969 },
  { name: 'Star Wars', year: 1977 },
  { name: 'the Web', year: 1991 },
  { name: 'Google', year: 1998 },
  { name: 'Shrek', year: 2001 },
  { name: 'YouTube', year: 2005 },
  { name: 'the iPhone', year: 2007 },
];

function cultureGap({ older, younger }: Verdict, year: number): Note | undefined {
  // An age leaves two possible birth years, so this counts only what both of them agree on.
  const between = LANDMARKS.find(
    landmark => year - older < landmark.year && landmark.year < year - younger - 1,
  );
  return between
    ? {
        emoji: '📼',
        title: 'Culture gap',
        text: `One of you is older than ${between.name}. The other one isn't.`,
      }
    : undefined;
}

/** Married couples who met as adults, with the years between their births. */
const FAMOUS_GAPS = [
  { names: 'Tom Hanks and Rita Wilson', gap: 0 },
  { names: 'Victoria and David Beckham', gap: 1 },
  { names: 'Priyanka Chopra and Nick Jonas', gap: 10 },
  { names: 'Ellen DeGeneres and Portia de Rossi', gap: 15 },
  { names: 'George and Amal Clooney', gap: 17 },
  { names: 'Jason Statham and Rosie Huntington-Whiteley', gap: 20 },
  { names: 'Harrison Ford and Calista Flockhart', gap: 22 },
  { names: 'Michael Douglas and Catherine Zeta-Jones', gap: 25 },
  { names: 'Dick Van Dyke and Arlene Silver', gap: 46 },
];
const WIDEST_FAMOUS_GAP = Math.max(...FAMOUS_GAPS.map(({ gap }) => gap));
/** Born in 2931 and 241 of the Third Age. */
const ARAGORN_AND_ARWEN = 2690;

function famousGap({ gap }: Verdict): Note {
  const note = (text: string) => ({ emoji: '⭐', title: 'Closest famous gap', text });
  if (gap > WIDEST_FAMOUS_GAP) {
    const short = (ARAGORN_AND_ARWEN - gap).toLocaleString('en-US');
    return note(`Still ${short} years short of Aragorn and Arwen.`);
  }
  // Only a smaller distance replaces the best so far, so a tie goes to the smaller gap.
  const closest = FAMOUS_GAPS.reduce((best, couple) =>
    Math.abs(couple.gap - gap) < Math.abs(best.gap - gap) ? couple : best,
  );
  return note(
    closest.gap === 0
      ? `${closest.names}, born the same year.`
      : `${closest.names}, about ${years(closest.gap)}.`,
  );
}
