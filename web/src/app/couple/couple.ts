import { Component, computed, inject, output, resource } from '@angular/core';
import { form } from '@angular/forms/signals';
import { isAdultAge } from '../adult-age';
import { AgeField } from '../age-field/age-field';
import { ageError, ageRules } from '../age-field/age-rules';
import { CopyButton } from '../copy-button/copy-button';
import { NoteList } from '../note-list/note-list';
import { PageState } from '../page-state';
import { ShareButton } from '../share-button/share-button';
import { factsAbout } from './facts';
import { StoryPainter } from './story-painter';
import { type Verdict, verdictOn } from './verdict';

type Result =
  | { kind: 'empty' }
  | { kind: 'invalid'; errors: { id: string; message: string }[] }
  | { kind: 'minor' }
  | { kind: 'verdict'; verdict: Verdict };

/** The "Us two" mode: two ages in, a verdict out. */
@Component({
  selector: 'app-couple',
  imports: [AgeField, CopyButton, NoteList, ShareButton],
  templateUrl: './couple.html',
  styleUrl: './couple.scss',
})
export class Couple {
  /** The visitor follows the link to the game. */
  readonly tryGame = output();

  private readonly page = inject(PageState);
  private readonly painter = inject(StoryPainter);

  protected readonly pairForm = form(this.page.pair, path => {
    ageRules(path.a);
    ageRules(path.b);
  });

  protected readonly result = computed<Result>(() => {
    const [a, b] = [this.pairForm.a(), this.pairForm.b()];
    const errors = [
      { id: 'a-error', message: ageError(a) },
      { id: 'b-error', message: ageError(b) },
    ].flatMap(({ id, message }) => (message === undefined ? [] : [{ id, message }]));
    if (errors.length > 0) {
      return { kind: 'invalid', errors };
    }
    const [ageA, ageB] = [a.value(), b.value()];
    if ([ageA, ageB].some(age => age !== null && !isAdultAge(age))) {
      return { kind: 'minor' };
    }
    return isAdultAge(ageA) && isAdultAge(ageB)
      ? { kind: 'verdict', verdict: verdictOn(ageA, ageB) }
      : { kind: 'empty' };
  });

  protected readonly verdict = computed(() => {
    const result = this.result();
    return result.kind === 'verdict' ? result.verdict : undefined;
  });

  protected readonly facts = computed(() => {
    const verdict = this.verdict();
    return verdict ? factsAbout(verdict, new Date().getFullYear()) : [];
  });

  protected readonly link = computed(() =>
    this.page.linkTo({ mode: 'couple', pair: this.page.pair() }),
  );

  /** Painted with the verdict, not on click: see ShareButton. */
  protected readonly image = resource({
    params: () => this.verdict(),
    loader: ({ params }) => this.painter.paint(params),
  });
}
