import { datingRange } from '@shared/dating-range';
import { explain, nextRound, secondsFor } from './round';

/** A random source that gives `values` in turn. */
function sequence(...values: number[]): () => number {
  const rest = values.values();
  return () => rest.next().value ?? 0;
}

const SAMPLES = [0, 0.25, 0.5, 0.75, 0.999];

/** Every combination of the samples: for the coin, the older age and the younger one. */
const draws = SAMPLES.flatMap(coin =>
  SAMPLES.flatMap(older => SAMPLES.map(younger => [coin, older, younger])),
);

describe('nextRound', () => {
  it.each([0, 9, 100])('pairs two adults and judges them by the rule (streak %i)', streak => {
    const rounds = draws.map(values => nextRound(streak, sequence(...values)));

    expect(rounds.filter(({ younger, older }) => younger < 18 || younger > older)).toEqual([]);
    expect(
      rounds.filter(
        ({ younger, older, passes }) => passes !== younger >= (datingRange(older)?.min ?? 0),
      ),
    ).toEqual([]);
  });

  it('passes half of the time, whatever the ages', () => {
    expect(nextRound(0, sequence(0.49)).passes).toBe(true);
    expect(nextRound(0, sequence(0.5)).passes).toBe(false);
  });

  it('comes closer to the limit as the streak grows', () => {
    // 50 is halfway from 24 to 80 or so, and its limit is 32.
    const farthest = (streak: number) => nextRound(streak, sequence(0, 0.46, 0.999)).younger;

    expect(farthest(0)).toBe(38);
    expect(farthest(15)).toBe(33);
  });
});

it.each([
  [0, 8],
  [4, 6],
  [10, 3],
  [50, 3],
])('at streak %i there are %i seconds', (streak, seconds) => {
  expect(secondsFor(streak)).toBe(seconds);
});

it('explains the answer, half years included', () => {
  expect(explain({ older: 47, younger: 30, passes: false })).toBe(
    'Half of 47 plus 7 is 30.5. 30 is yikes.',
  );
  expect(explain({ older: 50, younger: 32, passes: true })).toBe(
    'Half of 50 plus 7 is 32. 32 is a pass.',
  );
});
