import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { Game } from './game';

describe('Game', () => {
  let fixture: ComponentFixture<Game>;
  let screen: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    // Every pair is 24 and 19, which passes.
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
    history.replaceState(null, '', '/');
  });

  function open(search = '?game'): void {
    history.replaceState(null, '', `/${search}`);
    fixture = TestBed.createComponent(Game);
    screen = fixture.nativeElement;
    document.body.append(screen);
    TestBed.tick();
  }

  function press(label: string): void {
    const button = [...screen.querySelectorAll('button')].find(
      ({ textContent }) => textContent?.trim() === label,
    );
    button?.click();
    TestBed.tick();
  }

  function pass(seconds: number): void {
    vi.advanceTimersByTime(seconds * 1000);
    TestBed.tick();
  }

  it('counts right answers and explains the wrong one', () => {
    open();
    press('Start');
    expect(screen.querySelector('[aria-live]')?.textContent).toMatch(/24\s+and\s+19/);

    press('Pass');
    press('Pass');
    expect(screen.textContent).toContain('Streak 2');

    press('Yikes');
    expect(screen.textContent).toContain('Wrong!');
    expect(screen.textContent).toContain('Half of 24 plus 7 is 19. 19 is a pass.');
    expect(screen.textContent).toContain('Best 2');
  });

  it('ends when the time runs out, sooner with a longer streak', () => {
    open();
    press('Start');
    pass(7.9);
    press('Pass');
    press('Pass');

    pass(6.8);
    expect(screen.textContent).toContain('Streak 2');
    pass(0.3);
    expect(screen.textContent).toContain('Out of time!');
  });

  it('can be played without the timer, for no best streak', () => {
    open('?game&beat=1');
    screen.querySelector<HTMLInputElement>('input[type=checkbox]')?.click();
    TestBed.tick();
    press('Start');
    pass(60);
    press('Pass');
    press('Yikes');

    expect(screen.textContent).toContain('Wrong!');
    expect(screen.textContent).toContain('Best 0');
    expect(screen.textContent).not.toContain('your friend');
    expect(screen.textContent).not.toContain('Challenge a friend');
  });

  it('takes the arrow keys, because the question gets focus', () => {
    open();
    press('Start');
    expect(document.activeElement).toBe(screen.querySelector('[role=group]'));

    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    TestBed.tick();
    expect(screen.textContent).toContain('Streak 1');

    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    TestBed.tick();
    expect(screen.textContent).toContain('Wrong!');
    expect(document.activeElement?.textContent).toContain('Wrong!');
  });

  it.each([{ repeat: true }, { altKey: true }])('ignores an arrow key with %o', modifier => {
    open();
    press('Start');

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', ...modifier }),
    );
    TestBed.tick();
    expect(screen.textContent).toContain('Streak 0');
  });

  it('keeps an answer given just before the last tick of the clock', () => {
    open();
    press('Start');
    pass(7.95);
    // Clicked, but the page has not caught up when the time runs out.
    [...screen.querySelectorAll('button')]
      .find(({ textContent }) => textContent === 'Pass')
      ?.click();
    vi.advanceTimersByTime(100);
    TestBed.tick();

    expect(screen.textContent).toContain('Streak 1');
    expect(screen.textContent).not.toContain('Out of time!');
  });

  it('does not start again under a finger that is still tapping', () => {
    open();
    press('Start');
    press('Yikes');

    press('Play again');
    expect(screen.textContent).toContain('Wrong!');

    pass(1);
    press('Play again');
    expect(screen.textContent).not.toContain('Wrong!');
  });

  it('works where the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    open();
    press('Start');
    press('Pass');
    press('Yikes');

    expect(screen.textContent).toContain('Best 1');
  });

  it('remembers the best streak', () => {
    open();
    press('Start');
    press('Pass');
    press('Yikes');

    TestBed.resetTestingModule();
    open();
    press('Start');
    press('Yikes');
    expect(screen.textContent).toContain('Best 1');
  });

  it("holds the streak against a friend's", () => {
    open('?game&beat=1');
    expect(screen.textContent).toContain('Your friend got 1. Beat that.');

    press('Start');
    press('Pass');
    press('Yikes');
    expect(screen.textContent).toContain("You tied with your friend's 1.");

    pass(1);
    press('Play again');
    press('Pass');
    press('Pass');
    press('Yikes');
    expect(screen.textContent).toContain("You beat your friend's 1.");
  });
});
