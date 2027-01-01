import {
  Component,
  type ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CopyButton } from '../copy-button/copy-button';
import { PageState } from '../page-state';
import { BestStreak } from './best-streak';
import { type Round, explain, nextRound, secondsFor } from './round';

type GameState =
  | { kind: 'ready' }
  | { kind: 'playing'; round: Round; streak: number }
  | { kind: 'over'; round: Round; streak: number; late: boolean; timed: boolean };

/** How long a finger still tapping answers can't start another game, in milliseconds. */
const RESTART_DELAY = 600;

/** The "Game" mode: judge pairs of ages by the rule, against the clock, until the first mistake. */
@Component({
  selector: 'app-game',
  imports: [CopyButton],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game {
  protected readonly page = inject(PageState);
  private readonly bestStreak = inject(BestStreak);
  protected readonly best = this.bestStreak.value;
  private readonly injector = inject(Injector);

  protected readonly state = signal<GameState>({ kind: 'ready' });
  protected readonly timed = signal(true);

  /** The part of the time that is left, from 1 to 0. */
  protected readonly timeLeft = signal(1);
  protected readonly secondsLeft = computed(() => {
    const state = this.state();
    return state.kind === 'playing' ? Math.ceil(this.timeLeft() * secondsFor(state.streak)) : 0;
  });

  protected readonly explanation = computed(() => {
    const state = this.state();
    return state.kind === 'over' ? explain(state.round) : '';
  });

  protected readonly challenge = computed(() => {
    const state = this.state();
    if (state.kind !== 'over' || !state.timed || state.streak === 0) {
      return undefined;
    }
    const link = this.page.linkTo({ mode: 'game', beat: state.streak });
    return `I got ${state.streak} in a row in Pass or yikes? Beat that: ${link}`;
  });

  private readonly question = viewChild<ElementRef<HTMLElement>>('question');
  private readonly outcome = viewChild<ElementRef<HTMLElement>>('outcome');

  private endedAt = 0;

  constructor() {
    // The countdown of one round; the cleanup stops it with the round, and with the component.
    effect(onCleanup => {
      const state = this.state();
      if (state.kind !== 'playing' || !this.timed()) {
        return;
      }
      const length = secondsFor(state.streak) * 1000;
      const end = Date.now() + length;
      this.timeLeft.set(1);
      const timer = setInterval(() => {
        // An answer stops this timer only once the effect runs again, and a tick may come first.
        if (this.state() !== state) {
          return;
        }
        const left = Math.max(0, end - Date.now());
        this.timeLeft.set(left / length);
        if (left === 0) {
          this.finish(state, true);
        }
      }, 100);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected start(): void {
    if (Date.now() - this.endedAt < RESTART_DELAY) {
      return;
    }
    this.state.set({ kind: 'playing', round: nextRound(0), streak: 0 });
    this.focus(() => this.question());
  }

  protected answer(passes: boolean): void {
    const state = this.state();
    if (state.kind !== 'playing') {
      return;
    }
    if (state.round.passes !== passes) {
      this.finish(state, false);
      return;
    }
    const streak = state.streak + 1;
    this.state.set({ kind: 'playing', round: nextRound(streak), streak });
  }

  protected onKey(event: KeyboardEvent): void {
    // A key held down repeats, and would answer pairs nobody has read; with a modifier it is the
    // browser's own shortcut, such as Alt+← for "back".
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      this.answer(event.key === 'ArrowLeft');
    }
  }

  private finish({ round, streak }: { round: Round; streak: number }, late: boolean): void {
    const timed = this.timed();
    if (timed) {
      this.bestStreak.record(streak);
    }
    this.endedAt = Date.now();
    this.state.set({ kind: 'over', round, streak, late, timed });
    this.focus(() => this.outcome());
  }

  /** The pressed button leaves the page with its screen, so focus goes to what replaces it. */
  private focus(target: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => target()?.nativeElement.focus(), { injector: this.injector });
  }
}
