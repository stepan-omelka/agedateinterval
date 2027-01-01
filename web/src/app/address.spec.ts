import { type Address, formatAddress, parseAddress } from './address';

const blank: Address = {
  mode: 'me',
  age: null,
  pair: { a: null, b: null },
  beat: undefined,
};

describe('the address', () => {
  it.each<[string, Partial<Address>]>([
    ['', {}],
    ['?age=27', { age: 27 }],
    ['?a=34&b=27', { mode: 'couple', pair: { a: 34, b: 27 } }],
    ['?pair', { mode: 'couple' }],
    ['?game', { mode: 'game' }],
    ['?game&beat=12', { mode: 'game', beat: 12 }],
  ])('reads %s and writes it back', (search, address) => {
    expect(parseAddress(search)).toEqual({ ...blank, ...address });
    expect(formatAddress({ ...blank, ...address })).toBe(search);
  });

  it.each(['?age=0', '?age=121', '?age=025', '?age=25.5', '?age=-5', '?age=abc', '?age=', '?x=1'])(
    'takes %s for a blank page',
    search => expect(parseAddress(search)).toEqual(blank),
  );

  it('leaves out a minor in a couple, and a streak nobody could have', () => {
    expect(parseAddress('?a=17&b=30').pair).toEqual({ a: null, b: 30 });
    expect(parseAddress('?game&beat=1000').beat).toBeUndefined();
  });

  it('never writes an age that is not valid', () => {
    expect(formatAddress({ ...blank, age: 150 })).toBe('');
    expect(formatAddress({ ...blank, mode: 'couple', pair: { a: 34, b: 12 } })).toBe('?pair');
  });
});
