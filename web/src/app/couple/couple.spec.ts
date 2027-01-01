import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { Couple } from './couple';
import { StoryPainter } from './story-painter';

describe('Couple', () => {
  let fixture: ComponentFixture<Couple>;
  let page: HTMLElement;
  const paint = vi.fn<StoryPainter['paint']>();

  beforeEach(async () => {
    paint.mockReset().mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    // jsdom has no canvas.
    TestBed.configureTestingModule({
      providers: [{ provide: StoryPainter, useValue: { paint } }],
    });
    await open('?pair');
  });

  afterEach(() => history.replaceState(null, '', '/'));

  async function open(search: string): Promise<void> {
    history.replaceState(null, '', `/${search}`);
    fixture = TestBed.createComponent(Couple);
    page = fixture.nativeElement;
    await fixture.whenStable();
  }

  const results = () => page.querySelector('[aria-live]')?.textContent?.trim();

  function field(label: string): HTMLInputElement {
    return [...page.querySelectorAll('label')].find(({ textContent }) => textContent === label)
      ?.control as HTMLInputElement;
  }

  async function enter(label: string, value: string): Promise<void> {
    field(label).value = value;
    field(label).dispatchEvent(new Event('input'));
    field(label).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function enterBoth(one: string, other: string): Promise<void> {
    await enter('One of you', one);
    await enter('The other one', other);
  }

  it('waits for both ages', async () => {
    await enter('One of you', '34');

    expect(results()).toBe('Enter both ages. The internet will judge.');
    expect(page.querySelector('button')).toBeNull();
  });

  it('gives a verdict, the facts and an image to share', async () => {
    await enterBoth('34', '20');

    expect(results()).toContain('The verdict on 34 and 20');
    expect(results()).toContain('The group chat knows');
    expect(page.textContent).toContain('Wait 8 years.');
    expect(page.textContent).toContain('Share on your story');
    expect(paint).toHaveBeenCalledWith(expect.objectContaining({ a: 34, b: 20 }));
  });

  it.each([
    ['34', '17'],
    ['12', ''],
    ['16', '16'],
  ])('has nothing to say about a minor (%s and %s)', async (one, other) => {
    await enterBoth(one, other);

    expect(results()).toBe('This one is for two adults.');
    expect(page.querySelector('button')).toBeNull();
    expect(paint).not.toHaveBeenCalled();
  });

  it('explains each invalid age to its own field', async () => {
    await enterBoth('150', '25.5');

    const description = (label: string) =>
      page.querySelector(`#${field(label).getAttribute('aria-describedby')}`)?.textContent;
    expect(description('One of you')).toBe('Max age is 120! 🧛');
    expect(description('The other one')).toBe('Use whole years, like 25.');
  });

  it('opens the verdict a link carries', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: StoryPainter, useValue: { paint } }],
    });
    await open('?a=30&b=27');

    expect(field('One of you').value).toBe('30');
    expect(results()).toContain('Comfortably fine');
  });
});
