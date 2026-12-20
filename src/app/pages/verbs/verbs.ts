import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MistakesService } from '../../core/mistakes.service';
import { SpeechService } from '../../core/speech.service';
import { normalize, Verb, VERBS } from '../../data/verbs';

@Component({
  selector: 'app-verbs',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bar">
      <a routerLink="/" class="icon-btn" aria-label="Back">←</a>
      <span class="title">Verb table</span>
    </header>
    <input class="search" type="search" placeholder="Search…" [value]="query()" (input)="query.set($any($event.target).value)" />
    <ul class="list">
      @for (v of filtered(); track v.base) {
        <li [class.mistake]="mistakes.has(v)">
          <div class="forms">
            <b>{{ v.base }}</b><span>{{ v.past }}</span><span>{{ v.participle }}</span>
            <small>{{ v.ru }}</small>
          </div>
          @if (speech.canSpeak) {
            <button class="icon-btn" (click)="speak(v)" aria-label="Pronounce">🔊</button>
          }
        </li>
      } @empty {
        <li class="none">Nothing found</li>
      }
    </ul>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 12px; }
    .search { font: inherit; padding: 12px 14px; border-radius: 12px; border: 2px solid var(--line); background: var(--card); color: var(--text); }
    .list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
    li { display: flex; align-items: center; gap: 8px; background: var(--card); padding: 10px 12px; border-radius: 14px; border-left: 4px solid transparent; }
    li.mistake { border-left-color: var(--bad); }
    .forms { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px 8px; }
    small { grid-column: 1 / -1; color: var(--muted); }
    .none { justify-content: center; color: var(--muted); }
  `,
})
export class Verbs {
  protected readonly mistakes = inject(MistakesService);
  protected readonly speech = inject(SpeechService);
  protected readonly query = signal('');
  protected readonly filtered = computed(() => {
    const q = normalize(this.query());
    if (!q) return VERBS;
    return VERBS.filter((v: Verb) => Object.values(v).some((f) => f.toLowerCase().includes(q)));
  });

  protected speak(v: Verb): void {
    this.speech.speak(`${v.base}, ${v.past}, ${v.participle}`);
  }
}
