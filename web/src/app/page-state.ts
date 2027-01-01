import { DOCUMENT, Service, effect, inject, signal } from '@angular/core';
import { type Address, type Mode, formatAddress, parseAddress } from './address';
import { isAdultAge } from './adult-age';

/**
 * What the visitor has entered, kept while they switch between the modes (each mode's component is
 * created anew) and mirrored in the address, so the page can be reloaded and linked to.
 */
@Service()
export class PageState {
  private readonly document = inject(DOCUMENT);
  private readonly opened = parseAddress(this.document.location.search);

  readonly mode = signal<Mode>(this.opened.mode);
  /** The models of the two forms. Their fields debounce, so these hold settled values only. */
  readonly me = signal<{ age: number | null }>({ age: this.opened.age });
  readonly pair = signal<{ a: number | null; b: number | null }>(this.opened.pair);
  /** The streak a friend's link asks to beat. */
  readonly beat = this.opened.beat;

  constructor() {
    effect(() => {
      const search = formatAddress({
        mode: this.mode(),
        age: this.me().age,
        pair: this.pair(),
        beat: this.beat,
      });
      const { location, defaultView } = this.document;
      if (search !== location.search) {
        defaultView?.history.replaceState(null, '', location.pathname + search);
      }
    });
  }

  /** Switches the mode. A couple starts with the age already entered under "Me". */
  open(mode: Mode): void {
    const { age } = this.me();
    if (mode === 'couple' && this.pair().a === null && isAdultAge(age)) {
      this.pair.update(pair => ({ ...pair, a: age }));
    }
    this.mode.set(mode);
  }

  /** The full address of another state of the page, to send to a friend. */
  linkTo(address: Pick<Address, 'mode'> & Partial<Address>): string {
    const { origin, pathname } = this.document.location;
    const blank = { age: null, pair: { a: null, b: null }, beat: undefined };
    return origin + pathname + formatAddress({ ...blank, ...address });
  }
}
