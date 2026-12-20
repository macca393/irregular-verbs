import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MistakesService } from '../../core/mistakes.service';
import { VERBS } from '../../data/verbs';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Irregular Verbs</h1>
    <p class="sub">{{ total }} verbs · 3 forms + translation</p>

    <nav class="modes">
      <a routerLink="/quiz/all" class="mode">
        <span class="mode__icon">🧩</span>
        <span><b>Fill the gap</b><small>One form is hidden — type, choose or say it</small></span>
      </a>
      <a routerLink="/forms/all" class="mode">
        <span class="mode__icon">📝</span>
        <span><b>All three forms</b><small>See the translation — pick all 3 forms one by one</small></span>
      </a>
      <div class="mode" [class.mode--disabled]="!mistakes.count()">
        <span class="mode__icon">🔁</span>
        <span class="grow">
          <b>Review mistakes</b>
          <small>{{ mistakes.count() ? mistakes.count() + ' to review' : 'No mistakes yet' }}</small>
          <span class="review">
            <a routerLink="/quiz/mistakes" class="btn">Fill the gap</a>
            <a routerLink="/forms/mistakes" class="btn">Three forms</a>
          </span>
        </span>
      </div>
      <a routerLink="/verbs" class="mode">
        <span class="mode__icon">📖</span>
        <span><b>Verb table</b><small>Browse and listen</small></span>
      </a>
      <a routerLink="/rules" class="mode">
        <span class="mode__icon">❓</span>
        <span><b>How it works</b><small>Modes, answers and the mistakes list</small></span>
      </a>
    </nav>
  `,
  styles: `
    h1 { margin: 8px 0 0; font-size: 28px; }
    .sub { margin: 4px 0 20px; color: var(--muted); }
    .modes { display: grid; gap: 12px; }
    .mode {
      display: flex; gap: 14px; align-items: center; padding: 16px; border-radius: 18px;
      background: var(--card); box-shadow: var(--shadow); text-decoration: none;
      b, small { display: block; }
      small { color: var(--muted); margin-top: 2px; }
      &__icon { font-size: 28px; }
      &--disabled { opacity: .5; pointer-events: none; }
    }
    .grow { flex: 1; }
    .review { display: flex; gap: 8px; margin-top: 10px; }
    .review .btn { flex: 1; padding: 10px 8px; font-size: 14px; }
  `,
})
export class Home {
  protected readonly mistakes = inject(MistakesService);
  protected readonly total = VERBS.length;
}
