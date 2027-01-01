import { Component, DOCUMENT, inject, input, linkedSignal } from '@angular/core';

/** Copies `text` and says so; where the browser refuses, it shows the text to copy by hand. */
@Component({
  selector: 'app-copy-button',
  template: `
    <button type="button" class="button secondary" (click)="copy()">{{ label() }}</button>
    <p class="status" role="status">{{ status() }}</p>
  `,
  styleUrl: './copy-button.scss',
})
export class CopyButton {
  readonly label = input.required<string>();
  readonly text = input.required<string>();
  /** What to say once the text is copied. */
  readonly done = input.required<string>();

  private readonly document = inject(DOCUMENT);

  protected readonly status = linkedSignal({ source: this.text, computation: () => '' });

  protected async copy(): Promise<void> {
    const text = this.text();
    this.status.set((await this.write(text)) ? this.done() : `Copy this: ${text}`);
  }

  private async write(text: string): Promise<boolean> {
    // Missing without HTTPS and in some in-app browsers, whatever its type says.
    const clipboard: Clipboard | undefined = this.document.defaultView?.navigator.clipboard;
    try {
      await clipboard?.writeText(text);
      return clipboard !== undefined;
    } catch {
      return false;
    }
  }
}
