import { verdictOn } from './verdict';

describe('verdictOn', () => {
  it.each([
    [18, 18, 'Same age'],
    [90, 90, 'Same age'],
    [34, 27, 'Comfortably fine'],
    // Barely passes, but the rule lets any adult through at 20.
    [20, 18, 'Comfortably fine'],
    [22, 18, 'Fine, by a hair'],
    [30, 23, 'Fine, by a hair'],
    // The exact limit, 30 / 2 + 7
    [30, 22, 'Fine, by a hair'],
    // Half a year short of 18.5
    [23, 18, 'Raised eyebrows'],
    [30, 21, 'Raised eyebrows'],
    [30, 18, 'The group chat knows'],
    [48, 21, 'Different eras'],
    [120, 18, 'Different eras'],
  ])('%i and %i: %s', (older, younger, title) => {
    expect(verdictOn(older, younger).title).toBe(title);
  });

  it('judges the same pair the same way, whoever comes first', () => {
    expect(verdictOn(27, 34)).toEqual({ ...verdictOn(34, 27), a: 27, b: 34 });
  });

  it.each([
    [34, 20, 'At 34, the rule asks for 24 or older.'],
    [23, 20, 'At 23, the rule asks for 18.5 or older.'],
    // The rule says 17, which is not for adults to hear.
    [20, 18, 'At 20, the rule lets any adult through.'],
  ])('works the rule out for the older one (%i and %i)', (older, younger, math) => {
    expect(verdictOn(older, younger).math).toBe(math);
  });
});
