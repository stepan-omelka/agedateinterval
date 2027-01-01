import {
  type FieldState,
  type SchemaPath,
  debounce,
  max,
  min,
  validate,
} from '@angular/forms/signals';
import { MAX_AGE } from '@shared/dating-range';

/** The rules of every age field, with their messages. */
export function ageRules(path: SchemaPath<number | null>): void {
  // Wait for typing to pause (or the field to lose focus): while "25" is typed, the "2" alone
  // would flash "Too young to date!" and a screen reader would announce it.
  debounce(path, 300);
  min(path, 1, { message: `Enter an age from 1 to ${MAX_AGE}.` });
  max(path, MAX_AGE, { message: `Max age is ${MAX_AGE}! 🧛` });
  validate(path, ({ value }) => {
    const age = value();
    return age === null || Number.isInteger(age)
      ? undefined
      : { kind: 'wholeYears', message: 'Use whole years, like 25.' };
  });
}

/** Why `field` is invalid, or `undefined` when it isn't. */
export function ageError(field: FieldState<number | null>): string | undefined {
  // A parse error (such as "1e") comes from the browser and has no message.
  return field.invalid() ? (field.errors()[0]?.message ?? 'Enter your age in years.') : undefined;
}
