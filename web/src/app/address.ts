import { isAge } from '@shared/dating-range';
import { isAdultAge } from './adult-age';

export type Mode = 'me' | 'couple' | 'game';

/** What the page's query string carries, so that a link opens the same thing. */
export type Address = {
  readonly mode: Mode;
  readonly age: number | null;
  readonly pair: { readonly a: number | null; readonly b: number | null };
  /** The streak a friend's challenge asks to beat. */
  readonly beat: number | undefined;
};

/** Reads a query string. Anything that isn't a canonical number in range counts as left out. */
export function parseAddress(search: string): Address {
  const params = new URLSearchParams(search);
  const age = wholeNumber(params.get('age'));
  const beat = wholeNumber(params.get('beat'));
  return {
    mode: params.has('game')
      ? 'game'
      : ['pair', 'a', 'b'].some(name => params.has(name))
        ? 'couple'
        : 'me',
    age: isAge(age) ? age : null,
    pair: { a: adultAge(params.get('a')), b: adultAge(params.get('b')) },
    beat: beat ?? undefined,
  };
}

/** The query string of `address`: empty for a blank page, otherwise starting with "?". */
export function formatAddress({ mode, age, pair: { a, b }, beat }: Address): string {
  switch (mode) {
    case 'me':
      return isAge(age) ? `?age=${age}` : '';
    case 'couple':
      return isAdultAge(a) && isAdultAge(b) ? `?a=${a}&b=${b}` : '?pair';
    case 'game':
      return beat === undefined ? '?game' : `?game&beat=${beat}`;
  }
}

function adultAge(value: string | null): number | null {
  const age = wholeNumber(value);
  return isAdultAge(age) ? age : null;
}

function wholeNumber(value: string | null): number | null {
  return value !== null && /^[1-9]\d{0,2}$/.test(value) ? Number(value) : null;
}
