import { isAge } from '@shared/dating-range';

/** Couples, the game and the jokes are for adults only. */
export const ADULT_AGE = 18;

/** Whether `age` is one the app accepts and an adult's. */
export function isAdultAge(age: number | null): age is number {
  return isAge(age) && age >= ADULT_AGE;
}
