import { Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';

/** An age input with its label. Whoever uses it shows the error, in an element with `errorId`. */
@Component({
  selector: 'app-age-field',
  imports: [FormField],
  template: `
    <label class="label" [for]="inputId()">{{ label() }}</label>
    <input
      class="input"
      type="number"
      inputmode="numeric"
      autocomplete="off"
      [id]="inputId()"
      [placeholder]="example()"
      [formField]="field()"
      [attr.aria-invalid]="invalid()"
      [attr.aria-describedby]="invalid() ? errorId() : null"
    />
  `,
  styleUrl: './age-field.scss',
})
export class AgeField {
  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly errorId = input.required<string>();
  readonly field = input.required<FieldTree<number | null>>();
  /** Shown while the field is empty. */
  readonly example = input('25');

  protected readonly invalid = computed(() => this.field()().invalid());
}
