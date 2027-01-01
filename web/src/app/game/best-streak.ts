import { DOCUMENT, Service, inject, signal } from '@angular/core';

const KEY = 'agedate.best-streak';

/** The visitor's best streak, kept in the browser where it allows that. */
@Service()
export class BestStreak {
  private readonly document = inject(DOCUMENT);
  private readonly best = signal(this.read());

  readonly value = this.best.asReadonly();

  /** Keeps `streak` if it beats the best one. */
  record(streak: number): void {
    if (streak <= this.best()) {
      return;
    }
    this.best.set(streak);
    try {
      this.document.defaultView?.localStorage.setItem(KEY, String(streak));
    } catch {
      // Storage is blocked or full: the best streak lasts until the page is closed.
    }
  }

  private read(): number {
    try {
      const stored = Number(this.document.defaultView?.localStorage.getItem(KEY));
      return Number.isInteger(stored) && stored > 0 ? stored : 0;
    } catch {
      return 0;
    }
  }
}
