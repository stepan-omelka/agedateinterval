import { type DatingRange, datingRange } from '@shared/dating-range';
import { secondOpinions } from './second-opinions';

const opinion = (title: string, age: number) =>
  secondOpinions(age, datingRange(age) as DatingRange).find(note => note.title.startsWith(title))
    ?.text;

describe('secondOpinions', () => {
  it.each([
    [18, 'Eligible for 8 more years.'],
    [24, 'Eligible for 2 more years.'],
    [25, 'Expires on your next birthday.'],
    [26, 'Retired this year. Thank you for your service.'],
    [27, 'Retired 1 year ago.'],
    [34, 'Retired 8 years ago.'],
  ])("Leo's law at %i", (age, text) => expect(opinion("Leo's law", age)).toBe(text));

  it('installs the frontal lobe until 25', () => {
    expect(opinion('The frontal lobe', 22)).toBe('Installing… 88%. Do not turn off.');
    expect(opinion('The frontal lobe', 25)).toContain('Fully installed.');
  });

  it.each([
    [31, 'The rule keeps out anyone old enough to be your parent.'],
    [32, 'The rule still lets in people old enough to be your parent.'],
    [50, 'and people young enough to be your child.'],
    [103, 'Nobody left is old enough to be your parent.'],
  ])('the parent test at %i', (age, text) => expect(opinion('Old enough', age)).toContain(text));

  it.each([
    // The range starts below 18.
    [21, undefined],
    [22, 'Your range is 12 years wide and grows by about 1.5 a year.'],
    [66, 'Your range is 78 years wide and grows by about 1.5 a year.'],
    [67, "You've hit the ceiling: the rule stops at 120."],
  ])('the optimist at %i', (age, text) => expect(opinion('The optimist', age)).toBe(text));
});
