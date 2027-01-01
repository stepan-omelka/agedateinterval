import {
  Component,
  type ResourceRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { StoryShare } from './story-share';

@Component({
  selector: 'app-share-button',
  templateUrl: './share-button.html',
  styleUrl: './share-button.scss',
})
export class ShareButton {
  /**
   * The story image. Load it as soon as there is something to share, not on click: the share
   * sheet only opens if nothing is awaited before it.
   */
  readonly image = input.required<ResourceRef<Blob | undefined>>();
  readonly fileName = input.required<string>();
  /** The message that goes with the image. */
  readonly text = input.required<string>();

  private readonly storyShare = inject(StoryShare);

  /** Feedback after a click, cleared whenever there is another image to share. */
  protected readonly status = linkedSignal({ source: this.fileName, computation: () => '' });

  /** While the share sheet is open, a second tap must not try to open another one. */
  private readonly sharing = signal(false);

  /** What the one button does. It stays the same element, so it keeps keyboard focus. */
  protected readonly state = computed(() =>
    this.image().isLoading() ? 'loading' : this.image().error() ? 'failed' : 'ready',
  );

  protected readonly busy = computed(() => this.state() === 'loading' || this.sharing());

  protected onClick(): void {
    if (this.busy()) {
      return;
    }
    if (this.state() === 'failed') {
      this.image().reload();
      return;
    }
    const image = this.image().value();
    if (image) {
      void this.share(image);
    }
  }

  private async share(image: Blob): Promise<void> {
    this.sharing.set(true);
    try {
      // Nothing may be awaited before this call: it opens the share sheet (see StoryShare).
      const outcome = await this.storyShare.share(image, this.fileName(), this.text());
      this.status.set(outcome === 'downloaded' ? 'Image downloaded!' : '');
    } catch (error) {
      console.error(error);
      this.status.set("Couldn't share the image. Try again.");
    } finally {
      this.sharing.set(false);
    }
  }
}
