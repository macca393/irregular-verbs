import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { InputModeService } from '../../core/input-mode.service';
import { MistakesService } from '../../core/mistakes.service';
import { SpeechService } from '../../core/speech.service';
import { AUTO_NEXT_MS, buildOptions, shuffle } from '../../data/options';
import { FIELD_LABELS, isCorrect, Verb, VerbField, VERBS } from '../../data/verbs';

interface Question {
  verb: Verb;
  hidden: VerbField;
  options: string[];
}
interface Answer {
  question: Question;
  given: string;
  correct: boolean;
}

const FIELDS: VerbField[] = ['base', 'past', 'participle', 'ru'];
function buildQuestion(verb: Verb): Question {
  const hidden = FIELDS[Math.floor(Math.random() * FIELDS.length)];
  return { verb, hidden, options: buildOptions(verb, hidden) };
}

@Component({
  selector: 'app-quiz',
  imports: [FormsModule, RouterLink],
  templateUrl: './quiz.html',
  styleUrl: './quiz.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.enter)': 'onEnter($event)' },
})
export class Quiz implements OnInit {
  /** Route param: 'all' | 'mistakes' */
  readonly mode = input<'all' | 'mistakes'>('all');

  protected readonly mistakes = inject(MistakesService);
  protected readonly speech = inject(SpeechService);
  protected readonly fields = FIELDS;
  protected readonly labels = FIELD_LABELS;

  protected readonly inputMode = inject(InputModeService);
  protected readonly questions = signal<Question[]>([]);
  protected readonly index = signal(0);
  protected readonly answers = signal<Answer[]>([]);
  protected readonly lastAnswer = signal<Answer | null>(null);
  protected value = '';
  private autoNext?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.autoNext));
  }

  protected readonly current = computed(() => this.questions()[this.index()]);
  protected readonly total = computed(() => this.questions().length);
  protected readonly finished = computed(() => this.total() > 0 && this.index() >= this.total());
  protected readonly progress = computed(() => (this.total() ? (this.answers().length / this.total()) * 100 : 0));
  protected readonly correctCount = computed(() => this.answers().filter((a) => a.correct).length);
  protected readonly wrong = computed(() => this.answers().filter((a) => !a.correct));

  ngOnInit(): void {
    this.start();
  }

  protected start(): void {
    const pool = this.mode() === 'mistakes' ? this.mistakes.verbs() : VERBS;
    this.questions.set(shuffle(pool).map(buildQuestion));
    this.index.set(0);
    this.answers.set([]);
    this.lastAnswer.set(null);
    this.value = '';
  }

  protected submit(given = this.value): void {
    const q = this.current();
    if (!q || this.lastAnswer() || !given.trim()) return;
    const answer: Answer = { question: q, given, correct: isCorrect(q.verb, q.hidden, given) };
    this.mistakes.register(q.verb, answer.correct);
    this.answers.update((a) => [...a, answer]);
    this.lastAnswer.set(answer);
    if (answer.correct && this.inputMode.mode() === 'choice') this.autoNext = setTimeout(() => this.next(), AUTO_NEXT_MS);
  }

  protected skip(): void {
    this.submit(this.value.trim() || '—');
  }

  protected next(): void {
    clearTimeout(this.autoNext);
    if (!this.lastAnswer()) return;
    this.lastAnswer.set(null);
    this.value = '';
    this.index.update((i) => i + 1);
  }

  protected onEnter(e: Event): void {
    if (!this.lastAnswer() || (e.target as HTMLElement).tagName === 'BUTTON') return;
    e.preventDefault();
    this.next();
  }

  protected async listen(): Promise<void> {
    const q = this.current();
    if (!q) return;
    const heard = await this.speech.listen();
    if (!heard.length) return;
    const match = heard.map((h) => h.trim().split(' ').pop() ?? h).find((h) => isCorrect(q.verb, q.hidden, h));
    this.value = match ?? heard[0];
    this.submit();
  }

  protected speakVerb(v: Verb): void {
    this.speech.speak(`${v.base}, ${v.past}, ${v.participle}`);
  }
}
