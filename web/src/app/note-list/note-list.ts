import { Component, input } from '@angular/core';

/** A short remark with a heading, such as one of the second opinions. */
export type Note = { readonly emoji: string; readonly title: string; readonly text: string };

@Component({
  selector: 'app-note-list',
  template: `
    <ul class="notes">
      @for (note of notes(); track note.title) {
        <li class="note">
          <span class="emoji" aria-hidden="true">{{ note.emoji }}</span>
          <div>
            <h3 class="title">{{ note.title }}</h3>
            <p>{{ note.text }}</p>
          </div>
        </li>
      }
    </ul>
  `,
  styleUrl: './note-list.scss',
})
export class NoteList {
  readonly notes = input.required<readonly Note[]>();
}
