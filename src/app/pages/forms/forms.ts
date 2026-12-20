import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { InputModeService } from '../../core/input-mode.service';
import { MistakesService } from '../../core/mistakes.service';
import { SpeechService } from '../../core/speech.service';
import { AUTO_NEXT_MS, buildOptions, shuffle } from '../../data/options';
import { FIELD_LABELS, isCorrect, Verb, VerbField, VERBS } from '../../data/verbs';

type FormField = Exclude<VerbField, 'ru'>;
interface FormResult {
  given: string;
  correct: boolean;
}
interface VerbResult {
  verb: Verb;
  results: Partial<Record<FormField, FormResult>>;
  correct: boolean;
}

const STEPS: FormField[] = ['base', 'past', 'participle'];

/** Russian translation is shown; the user fills in base → past → participle one by one. */
@Component({
  selector: 'app-forms',
  imports: [FormsModule, RouterLink],
  templateUrl: './forms.html',
  styleUrls: ['../quiz/quiz.scss', './forms.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.enter)': 'onEnter($event)' },
})
export class FormsQuiz implements OnInit {
  readonly mode = input<'all' | 'mistakes'>('all');

  protected readonly mistakes = inject(MistakesService);
  protected readonly speech = inject(SpeechService);
  protected readonly inputMode = inject(InputModeService);
  protected readonly steps = STEPS;
  protected readonly labels = FIELD_LABELS;

  protected readonly verbs = signal<Verb[]>([]);
  protected readonly index = signal(0);
  protected readonly step = signal(0);
  protected readonly results = signal<Partial<Record<FormField, FormResult>>>({});
  protected readonly done = signal<VerbResult[]>([]);
  protected value = '';
  private autoNext?: ReturnType<typeof setTimeout>;

  protected readonly verb = computed(() => this.verbs()[this.index()]);
  protected readonly field = computed(() => STEPS[this.step()]);
  protected readonly verbDone = computed(() => this.step() >= STEPS.length);
  protected readonly options = computed(() => {
    const v = this.verb();
    const f = this.field();
    return v && f ? buildOptions(v, f) : [];
  });
  protected readonly total = computed(() => this.verbs().length);
  protected readonly finished = computed(() => this.total() > 0 && this.index() >= this.total());
  protected readonly progress = computed(() => (this.total() ? (this.done().length / this.total()) * 100 : 0));
  protected readonly correctCount = computed(() => this.done().filter((r) => r.correct).length);
  protected readonly wrong = computed(() => this.done().filter((r) => !r.correct));

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.autoNext));
  }

  ngOnInit(): void {
    this.start();
  }

  protected start(): void {
    clearTimeout(this.autoNext);
    const pool = this.mode() === 'mistakes' ? this.mistakes.verbs() : VERBS;
    this.verbs.set(shuffle(pool));
    this.index.set(0);
    this.done.set([]);
    this.resetVerb();
  }

  protected submit(given = this.value): void {
    const v = this.verb();
    const f = this.field();
    if (!v || !f || !given.trim()) return;
    const correct = isCorrect(v, f, given);
    this.results.update((r) => ({ ...r, [f]: { given, correct } }));
    this.value = '';
    this.step.update((s) => s + 1);
    if (!this.verbDone()) return;

    const results = this.results();
    const allCorrect = STEPS.every((s) => results[s]?.correct);
    this.mistakes.register(v, allCorrect);
    this.done.update((d) => [...d, { verb: v, results, correct: allCorrect }]);
    if (allCorrect && this.inputMode.mode() === 'choice') this.autoNext = setTimeout(() => this.next(), AUTO_NEXT_MS);
  }

  protected skip(): void {
    this.submit(this.value.trim() || '—');
  }

  protected next(): void {
    clearTimeout(this.autoNext);
    if (!this.verbDone()) return;
    this.index.update((i) => i + 1);
    this.resetVerb();
  }

  protected onEnter(e: Event): void {
    if (!this.verbDone() || (e.target as HTMLElement).tagName === 'BUTTON') return;
    e.preventDefault();
    this.next();
  }

  protected async listen(): Promise<void> {
    const v = this.verb();
    const f = this.field();
    if (!v || !f) return;
    const heard = await this.speech.listen();
    if (!heard.length) return;
    const match = heard.map((h) => h.trim().split(' ').pop() ?? h).find((h) => isCorrect(v, f, h));
    this.submit(match ?? heard[0]);
  }

  protected speakVerb(v: Verb): void {
    this.speech.speak(`${v.base}, ${v.past}, ${v.participle}`);
  }

  private resetVerb(): void {
    this.step.set(0);
    this.results.set({});
    this.value = '';
  }
}
