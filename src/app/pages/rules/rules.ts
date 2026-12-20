import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { STREAK_TO_LEARN } from '../../core/mistakes.service';

@Component({
  selector: 'app-rules',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bar">
      <a routerLink="/" class="icon-btn" aria-label="Back">←</a>
      <span class="title">How it works</span>
    </header>

    <section>
      <h2>Modes</h2>
      <p><b>🧩 Fill the gap</b> — you see a verb card with one of four items hidden (base form, past simple, past participle or translation). Fill in the missing one.</p>
      <p><b>📝 All three forms</b> — you see only the Russian translation. Pick the base form, past simple and past participle one by one. A wrong form shows the right answer and you move on to the next form.</p>
      <p><b>📖 Verb table</b> — browse all verbs, search and listen to them.</p>
    </section>

    <section>
      <h2>Answering</h2>
      <ul>
        <li><b>☑️ Choose</b> (default) — tap one of 4 options. Wrong options are tricky on purpose: e.g. <i>geted</i>, <i>gat</i> for <i>got</i>.</li>
        <li><b>⌨️ Type</b> — type the answer yourself.</li>
        <li><b>🎤 Microphone</b> — in Type mode, tap 🎤 and say the word in English (works in browsers that support speech recognition).</li>
      </ul>
      <p>After a correct choice the next card opens automatically. After a mistake, tap <b>Next</b>.</p>
      <p>Alternatives are all accepted: <i>burned</i> or <i>burnt</i>, any synonym of the translation (<i>пахнуть</i> or <i>нюхать</i>).</p>
    </section>

    <section>
      <h2>Mistakes list</h2>
      <ul>
        <li>Any wrong answer in any mode puts the verb into <b>Review mistakes</b> and resets its streak to 0.</li>
        <li>A verb leaves the list after <b>{{ streak }} correct answers in a row</b>. They count in every mode — full runs too, not only Review mistakes.</li>
        <li>A correct answer for a verb that is not in the list changes nothing.</li>
        <li>In All three forms a verb counts as correct only if all three forms are right.</li>
      </ul>
      <p class="example">
        <b>Example:</b> you go through all verbs and make 10 mistakes. These 10 verbs are in the list.
        @for (n of runs; track n) {
          After run #{{ n + 1 }} without mistakes their streak is {{ n }}{{ n < streak ? ' — still in the list.' : ' — they leave the list.' }}
        }
        Or just open Review mistakes and answer them correctly — that is faster.
      </p>
      <p>The list is saved in this browser.</p>
    </section>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 8px; line-height: 1.5; }
    section { background: var(--card); border-radius: 18px; padding: 4px 16px 12px; box-shadow: var(--shadow); }
    h2 { font-size: 18px; margin: 12px 0 4px; }
    ul { padding-left: 18px; margin: 8px 0; }
    li { margin: 4px 0; }
    p { margin: 8px 0; }
    .example { color: var(--muted); }
  `,
})
export class Rules {
  protected readonly streak = STREAK_TO_LEARN;
  /** Clean runs after the run with mistakes: 1..STREAK_TO_LEARN */
  protected readonly runs = Array.from({ length: STREAK_TO_LEARN }, (_, i) => i + 1);
}
