import { type DatingRange, MAX_AGE } from '@shared/dating-range';
import { ADULT_AGE } from '../adult-age';
import type { Note } from '../note-list/note-list';
import { years } from '../years';

/** The oldest age "Leo's law" allows, and the age the meme says a brain is finished at. */
export const LEO_LIMIT = 25;
const BRAIN_AGE = 25;

/** What the internet's other rules make of an adult `age` whose range is `range`. */
export function secondOpinions(age: number, range: DatingRange): Note[] {
  return [
    { emoji: '🎬', title: "Leo's law: nobody over 25", text: leo(age) },
    { emoji: '🧠', title: 'The frontal lobe rule', text: frontalLobe(age) },
    { emoji: '👪', title: 'Old enough to be your parent', text: parent(age, range) },
    // Left out where the range still reaches below 18: nothing to celebrate there.
    ...(range.min >= ADULT_AGE
      ? [{ emoji: '🌱', title: 'The optimist', text: optimist(range) }]
      : []),
  ];
}

function leo(age: number): string {
  const left = LEO_LIMIT + 1 - age;
  if (left === 1) {
    return 'Expires on your next birthday.';
  }
  if (left === 0) {
    return 'Retired this year. Thank you for your service.';
  }
  return left > 0 ? `Eligible for ${left} more years.` : `Retired ${years(-left)} ago.`;
}

function frontalLobe(age: number): string {
  return age < BRAIN_AGE
    ? `Installing… ${Math.floor((age / BRAIN_AGE) * 100)}%. Do not turn off.`
    : "Fully installed. Scientists say that's not how brains work.";
}

function parent(age: number, range: DatingRange): string {
  const parentAge = age + ADULT_AGE;
  if (parentAge > MAX_AGE) {
    return 'Nobody left is old enough to be your parent. Young enough to be your child: almost everyone.';
  }
  if (parentAge > range.max) {
    return 'The rule keeps out anyone old enough to be your parent. Good rule.';
  }
  return age - ADULT_AGE >= range.min
    ? 'The rule still lets in people old enough to be your parent, and people young enough to be your child.'
    : 'The rule still lets in people old enough to be your parent.';
}

function optimist({ min, max }: DatingRange): string {
  return max === MAX_AGE
    ? `You've hit the ceiling: the rule stops at ${MAX_AGE}.`
    : `Your range is ${years(max - min)} wide and grows by about 1.5 a year.`;
}
