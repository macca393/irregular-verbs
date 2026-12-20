import { computed, effect, Injectable, signal } from '@angular/core';

import { Verb, VERBS } from '../data/verbs';

const STORAGE_KEY = 'iv.mistakes.v1';
/** Correct answers in a row needed to remove a verb from the repeat list. */
export const STREAK_TO_LEARN = 2;

/** verb.base -> current correct streak */
type MistakeMap = Record<string, number>;

@Injectable({ providedIn: 'root' })
export class MistakesService {
  private readonly map = signal<MistakeMap>(this.load());

  readonly verbs = computed<Verb[]>(() => VERBS.filter((v) => v.base in this.map()));
  readonly count = computed(() => this.verbs().length);

  constructor() {
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this.map())));
  }

  has(verb: Verb): boolean {
    return verb.base in this.map();
  }

  streak(verb: Verb): number {
    return this.map()[verb.base] ?? 0;
  }

  register(verb: Verb, correct: boolean): void {
    this.map.update((m) => {
      if (!correct) return { ...m, [verb.base]: 0 };
      if (!(verb.base in m)) return m;
      const streak = m[verb.base] + 1;
      if (streak < STREAK_TO_LEARN) return { ...m, [verb.base]: streak };
      const { [verb.base]: _, ...rest } = m;
      return rest;
    });
  }

  clear(): void {
    this.map.set({});
  }

  private load(): MistakeMap {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}
