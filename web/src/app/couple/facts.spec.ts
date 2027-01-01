import { factsAbout } from './facts';
import { verdictOn } from './verdict';

const fact = (title: string, a: number, b: number, year = 2027) =>
  factsAbout(verdictOn(a, b), year).find(note => note.title === title)?.text;

describe('factsAbout', () => {
  it.each([
    [34, 20, "Wait 8 years. At 42 and 28 it's fine."],
    [23, 18, "Wait 1 year. At 24 and 19 it's fine."],
    [120, 18, 'Wait 98 years. At 218 and 116 this is totally fine. Stay hydrated.'],
    [34, 27, 'Fine since 28 and 21.'],
    [30, 22, "This is the very first year it's fine."],
    // They would have passed before the younger one was an adult.
    [30, 27, undefined],
    [30, 30, undefined],
  ])('the waiting game of %i and %i', (older, younger, text) => {
    expect(fact('The waiting game', older, younger)).toBe(text);
  });

  it.each([
    // Born 1992–1993 and 2006–2007: Shrek and YouTube fit too, but Google is older.
    [34, 20, 'Google'],
    [28, 19, 'Shrek'],
    [55, 40, 'Star Wars'],
    [120, 18, 'the Moon landing'],
  ])('the culture gap of %i and %i is %s', (older, younger, landmark) => {
    expect(fact('Culture gap', older, younger)).toBe(
      `One of you is older than ${landmark}. The other one isn't.`,
    );
  });

  it('has no culture gap when a birthday could make it wrong', () => {
    // The younger one was born in 1998 or 1999, so maybe in Google's own year.
    expect(fact('Culture gap', 29, 28)).toBeUndefined();
    expect(fact('Culture gap', 30, 30)).toBeUndefined();
  });

  it.each([
    [30, 30, 'Tom Hanks and Rita Wilson, born the same year.'],
    [31, 30, 'Victoria and David Beckham, about 1 year.'],
    [47, 30, 'George and Amal Clooney, about 17 years.'],
    // 16 years is as far from 15 as from 17: the smaller gap wins.
    [46, 30, 'Ellen DeGeneres and Portia de Rossi, about 15 years.'],
    [76, 30, 'Dick Van Dyke and Arlene Silver, about 46 years.'],
    [120, 18, 'Still 2,588 years short of Aragorn and Arwen.'],
  ])('the closest famous gap of %i and %i', (older, younger, text) => {
    expect(fact('Closest famous gap', older, younger)).toBe(text);
  });
});
