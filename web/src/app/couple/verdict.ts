import { datingRange, halfPlusSeven } from '@shared/dating-range';
import { ADULT_AGE } from '../adult-age';

type Remark = { readonly emoji: string; readonly title: string; readonly line: string };

/** What the rule says about two adults. No wording addresses either of them: the link gets sent. */
export type Verdict = Remark & {
  /** The ages in the order they were entered. */
  readonly a: number;
  readonly b: number;
  readonly older: number;
  readonly younger: number;
  readonly gap: number;
  /** How many years the younger one is above the rule's exact minimum; below zero, it fails. */
  readonly margin: number;
  /** The rule worked out for the older one. */
  readonly math: string;
};

export function verdictOn(a: number, b: number): Verdict {
  const [younger, older] = a < b ? [a, b] : [b, a];
  const gap = older - younger;
  const margin = younger - halfPlusSeven(older);
  return {
    a,
    b,
    older,
    younger,
    gap,
    margin,
    math: math(older),
    ...(gap === 0 ? SAME_AGE : letsAnyAdult(older) ? COMFORTABLE : remarkOn(margin)),
  };
}

const SAME_AGE: Remark = {
  emoji: '🤝',
  title: 'Same age',
  line: 'Zero math required. Suspiciously sensible.',
};

const COMFORTABLE: Remark = {
  emoji: '✅',
  title: 'Comfortably fine',
  line: 'Nobody at dinner will reach for a calculator.',
};

function remarkOn(margin: number): Remark {
  if (margin > 1) {
    return COMFORTABLE;
  }
  if (margin >= 0) {
    return { emoji: '😅', title: 'Fine, by a hair', line: 'Legal tender. Keep the receipt.' };
  }
  if (margin > -4) {
    return { emoji: '🤨', title: 'Raised eyebrows', line: 'One aunt has questions.' };
  }
  if (margin > -10) {
    return {
      emoji: '📱',
      title: 'The group chat knows',
      line: 'It has been renamed. Twice.',
    };
  }
  return {
    emoji: '📻',
    title: 'Different eras',
    line: 'One brought a playlist. The other brought vinyl, the first time around.',
  };
}

/** Whether the rule's minimum for `older` is below 18, so that no adult is too young. */
function letsAnyAdult(older: number): boolean {
  return halfPlusSeven(older) < ADULT_AGE;
}

function math(older: number): string {
  return letsAnyAdult(older)
    ? `At ${older}, the rule lets any adult through.`
    : `At ${older}, the rule asks for ${datingRange(older)?.min} or older.`;
}
