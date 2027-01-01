import { httpResource } from '@angular/common/http';
import { Component, computed, inject, output } from '@angular/core';
import { form } from '@angular/forms/signals';
import { type DatingRange, MIN_AGE, datingRange } from '@shared/dating-range';
import { ADULT_AGE } from '../adult-age';
import { AgeField } from '../age-field/age-field';
import { ageError, ageRules } from '../age-field/age-rules';
import { NoteList } from '../note-list/note-list';
import { PageState } from '../page-state';
import { RangeCard } from '../range-card/range-card';
import { ShareButton } from '../share-button/share-button';
import { RangeChart } from './range-chart/range-chart';
import { secondOpinions } from './second-opinions';

type Result =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'too-young' }
  | { kind: 'range'; age: number; range: DatingRange };

/** The "Me" mode: one age in, the range and what the internet thinks of it out. */
@Component({
  selector: 'app-my-range',
  imports: [AgeField, NoteList, RangeCard, RangeChart, ShareButton],
  templateUrl: './my-range.html',
  styleUrl: './my-range.scss',
})
export class MyRange {
  /** The visitor follows the link to the couples. */
  readonly checkCouple = output();

  protected readonly minAge = MIN_AGE;
  private readonly page = inject(PageState);

  protected readonly ageForm = form(this.page.me, path => ageRules(path.age));

  protected readonly result = computed<Result>(() => {
    const field = this.ageForm.age();
    const message = ageError(field);
    if (message !== undefined) {
      return { kind: 'invalid', message };
    }
    const age = field.value();
    if (age === null) {
      return { kind: 'empty' };
    }
    const range = datingRange(age);
    return range ? { kind: 'range', age, range } : { kind: 'too-young' };
  });

  /** The chart and the jokes are for adults; a teenager gets the range alone. */
  protected readonly adult = computed(() => {
    const result = this.result();
    return result.kind === 'range' && result.age >= ADULT_AGE
      ? { age: result.age, opinions: secondOpinions(result.age, result.range) }
      : undefined;
  });

  /** Whether the range includes minors, or the visitor is one. */
  protected readonly needsReminder = computed(() => {
    const result = this.result();
    return result.kind === 'range' && result.range.min < ADULT_AGE;
  });

  /**
   * The story image, drawn by the API. It is loaded as soon as the range is on screen,
   * not on click, because the share sheet only opens if nothing is awaited before it.
   */
  protected readonly image = httpResource.blob(() => {
    const result = this.result();
    return result.kind === 'range' ? `/api/story/${result.age}` : undefined;
  });
}
