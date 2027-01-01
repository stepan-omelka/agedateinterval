import {
  Component,
  type ElementRef,
  Injector,
  afterNextRender,
  inject,
  viewChildren,
} from '@angular/core';
import type { Mode } from './address';
import { Couple } from './couple/couple';
import { Game } from './game/game';
import { MyRange } from './my-range/my-range';
import { PageState } from './page-state';

@Component({
  selector: 'app-root',
  imports: [Couple, Game, MyRange],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly page = inject(PageState);
  private readonly injector = inject(Injector);

  protected readonly modes: readonly { mode: Mode; label: string }[] = [
    { mode: 'me', label: 'Me' },
    { mode: 'couple', label: 'Us two' },
    { mode: 'game', label: 'Game' },
  ];

  private readonly switches = viewChildren<ElementRef<HTMLButtonElement>>('switch');

  /**
   * Opens `mode` from a link at the end of another one. The link leaves the page with its mode, so
   * focus moves to the switch, which also scrolls back to the top.
   */
  protected follow(mode: Mode): void {
    this.page.open(mode);
    const index = this.modes.findIndex(option => option.mode === mode);
    afterNextRender(() => this.switches()[index]?.nativeElement.focus(), {
      injector: this.injector,
    });
  }
}
