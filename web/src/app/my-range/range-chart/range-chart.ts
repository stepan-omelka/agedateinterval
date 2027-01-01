import { Component, computed, input, linkedSignal } from '@angular/core';
import { MAX_AGE, datingRange } from '@shared/dating-range';
import { ADULT_AGE } from '../../adult-age';
import { LEO_LIMIT } from '../second-opinions';

/** The drawing area inside the 264×212 view box; the rest holds the axis labels. */
const PLOT = { left: 24, right: 258, top: 20, bottom: 176 };
const CHART_END = 80;

/** The rule as a chart: your age across, theirs up, with a slider that fast-forwards your age. */
@Component({
  selector: 'app-range-chart',
  templateUrl: './range-chart.html',
  styleUrl: './range-chart.scss',
})
export class RangeChart {
  readonly age = input.required<number>();

  protected readonly start = ADULT_AGE;
  protected readonly plot = PLOT;
  protected readonly end = computed(() => Math.max(CHART_END, this.age()));

  /** The age the slider shows; back to the visitor's own whenever that changes. */
  protected readonly shownAge = linkedSignal(() => this.age());

  protected readonly shown = computed(() => adultRange(this.shownAge()));

  private readonly ages = computed(() =>
    Array.from({ length: this.end() - ADULT_AGE + 1 }, (_, index) => ADULT_AGE + index),
  );

  /** The cone: along its lower edge and back along the upper one. */
  protected readonly cone = computed(() => {
    const corners = this.ages().map(age => ({ age, ...adultRange(age) }));
    return [
      ...corners.map(({ age, min }) => `${this.x(age)},${y(min)}`),
      ...[...corners].reverse().map(({ age, max }) => `${this.x(age)},${y(max)}`),
    ].join(' ');
  });

  protected readonly marker = computed(() => ({
    x: this.x(this.shownAge()),
    min: y(this.shown().min),
    max: y(this.shown().max),
  }));

  protected readonly leo = y(LEO_LIMIT);
  protected readonly rows = [20, 40, 60, 80, 100, MAX_AGE].map(age => ({ age, y: y(age) }));
  protected readonly columns = computed(() =>
    [20, 40, 60, 80, 100, MAX_AGE]
      .filter(age => age <= this.end())
      .map(age => ({ age, x: this.x(age), anchor: age === this.end() ? 'end' : 'middle' })),
  );

  private x(age: number): number {
    return scale(age, this.end(), PLOT.left, PLOT.right);
  }
}

/** The range of an adult `age`, without the part below 18 the rule gives up to age 21. */
function adultRange(age: number): { min: number; max: number } {
  const range = datingRange(age) ?? { min: age, max: age };
  return { min: Math.max(range.min, ADULT_AGE), max: range.max };
}

function y(age: number): number {
  return scale(age, MAX_AGE, PLOT.bottom, PLOT.top);
}

function scale(age: number, last: number, from: number, to: number): number {
  return Math.round((from + ((age - ADULT_AGE) / (last - ADULT_AGE)) * (to - from)) * 10) / 10;
}
