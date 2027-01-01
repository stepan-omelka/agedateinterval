import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { CopyButton } from './copy-button';

describe('CopyButton', () => {
  let fixture: ComponentFixture<CopyButton>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(CopyButton);
    fixture.componentRef.setInput('label', 'Copy link');
    fixture.componentRef.setInput('done', 'Link copied!');
    fixture.componentRef.setInput('text', 'https://example.com/?a=34&b=27');
    await fixture.whenStable();
  });

  afterEach(() => stubClipboard(undefined));

  /** jsdom has no clipboard, so give its navigator one. */
  function stubClipboard(writeText: ((text: string) => Promise<void>) | undefined): void {
    const value = writeText && { writeText };
    Object.defineProperty(navigator, 'clipboard', { value, configurable: true });
  }

  async function click(): Promise<string | undefined> {
    fixture.nativeElement.querySelector('button').click();
    // The copy itself is a promise Angular doesn't know about.
    await Promise.resolve();
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('[role=status]').textContent;
  }

  it('copies the text and says so, until the text changes', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);

    expect(await click()).toBe('Link copied!');
    expect(writeText).toHaveBeenCalledWith('https://example.com/?a=34&b=27');

    fixture.componentRef.setInput('text', 'https://example.com/');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role=status]').textContent).toBe('');
  });

  it.each([
    ['refuses', () => Promise.reject(new DOMException('No', 'NotAllowedError'))],
    ['has no clipboard', undefined],
  ])('shows the text when the browser %s', async (_case, writeText) => {
    stubClipboard(writeText);

    expect(await click()).toBe('Copy this: https://example.com/?a=34&b=27');
  });
});
