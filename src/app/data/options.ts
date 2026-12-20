import { normalize, Verb, VerbField, VERBS } from './verbs';

/** Delay before auto-advancing after a correct choice. */
export const AUTO_NEXT_MS = 800;

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const first = (s: string): string => s.split('/')[0];

/** Regular (wrong) form: forgive → forgived, cry → cried, stop → stoped (learner-style). */
function regular(base: string): string {
  if (base.endsWith('e')) return base + 'd';
  if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + 'ied';
  return base + 'ed';
}

/** Typical vowel changes of irregular verbs, used to build fake forms (sing → sang/sung/song). */
const VOWEL_SWAPS: [RegExp, string[]][] = [
  [/ee/, ['e', 'ea', 'o']],
  [/ea/, ['e', 'o', 'ee']],
  [/oo/, ['o', 'ee']],
  [/ow/, ['ew', 'own']],
  [/i/, ['a', 'o', 'u', 'e']],
  [/a/, ['u', 'o', 'e']],
  [/o/, ['e', 'a', 'oo']],
  [/u/, ['a', 'o']],
  [/e/, ['o', 'a']],
];

function vowelVariants(word: string): string[] {
  const swap = VOWEL_SWAPS.find(([re]) => re.test(word));
  if (!swap) return [];
  return swap[1].map((v) => word.replace(swap[0], v));
}

/** Plausible wrong answers built from the verb itself. Base form and translation use other verbs instead. */
function traps(verb: Verb, field: VerbField): string[] {
  const base = first(verb.base);
  const past = first(verb.past);
  const part = first(verb.participle);
  switch (field) {
    case 'past':
      return [regular(base), part, base, ...vowelVariants(base), ...vowelVariants(past)];
    case 'participle':
      return [regular(base), past, past + 'en', base + 'en', base, ...vowelVariants(part), ...vowelVariants(base)];
    default:
      return [];
  }
}

/** 4 shuffled options: the correct one + 3 distractors (plausible traps first, then random other verbs). */
export function buildOptions(verb: Verb, field: VerbField): string[] {
  const correct = verb[field];
  const taken = new Set(correct.split(/[\/,]/).map(normalize).concat(normalize(correct)));
  const result: string[] = [];
  const add = (c: string): void => {
    const n = normalize(c);
    if (result.length >= 3 || !n || taken.has(n)) return;
    taken.add(n);
    result.push(c);
  };
  shuffle(traps(verb, field)).forEach(add);
  shuffle(VERBS.filter((v) => v !== verb)).forEach((v) => add(v[field]));
  return shuffle([correct, ...result]);
}
