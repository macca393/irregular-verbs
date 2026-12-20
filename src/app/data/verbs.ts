export interface Verb {
  base: string;
  past: string;
  participle: string;
  ru: string;
}

export type VerbField = keyof Verb;

export const FIELD_LABELS: Record<VerbField, string> = {
  base: 'Verb',
  past: 'Past simple',
  participle: 'Past participle',
  ru: 'Translation',
};

// Format: base | past | participle | ru. Alternatives separated by "/".
const RAW = `
be|was/were|been|быть
beat|beat|beaten|бить
become|became|become|становиться
begin|began|begun|начинать
bite|bit|bitten|кусать
blow|blew|blown|дуть
break|broke|broken|ломать
bring|brought|brought|приносить
build|built|built|строить
burn|burned/burnt|burned/burnt|гореть, жечь
buy|bought|bought|покупать
catch|caught|caught|ловить
choose|chose|chosen|выбирать
come|came|come|приходить
cost|cost|cost|стоить
cut|cut|cut|резать
deal|dealt|dealt|иметь дело
do|did|done|делать
draw|drew|drawn|рисовать
dream|dreamed/dreamt|dreamed/dreamt|мечтать, видеть сон
drink|drank|drunk|пить
drive|drove|driven|водить (машину)
eat|ate|eaten|есть
fall|fell|fallen|падать
feel|felt|felt|чувствовать
fight|fought|fought|драться, бороться
find|found|found|находить
fly|flew|flown|летать
forget|forgot|forgotten|забывать
forgive|forgave|forgiven|прощать
freeze|froze|frozen|замерзать
get|got|got|получать
give|gave|given|давать
go|went|gone|идти
grow|grew|grown|расти
hang|hung|hung|вешать, висеть
have|had|had|иметь
hear|heard|heard|слышать
hide|hid|hidden|прятать
hit|hit|hit|ударять
hold|held|held|держать
hurt|hurt|hurt|ранить, болеть
keep|kept|kept|хранить, держать
know|knew|known|знать
learn|learned/learnt|learned/learnt|учить
leave|left|left|оставлять, уходить
lend|lent|lent|давать взаймы
let|let|let|позволять
lie|lay|lain|лежать
lose|lost|lost|терять
make|made|made|делать, создавать
mean|meant|meant|значить
meet|met|met|встречать
pay|paid|paid|платить
put|put|put|класть
read|read|read|читать
ride|rode|ridden|ездить верхом
ring|rang|rung|звонить
run|ran|run|бегать
say|said|said|сказать
see|saw|seen|видеть
sell|sold|sold|продавать
send|sent|sent|отправлять
set|set|set|устанавливать
shake|shook|shaken|трясти
shine|shone|shone|сиять
show|showed|shown|показывать
shut|shut|shut|закрывать
sing|sang|sung|петь
sit|sat|sat|сидеть
sleep|slept|slept|спать
smell|smelled/smelt|smelled/smelt|пахнуть, нюхать
speak|spoke|spoken|говорить
spend|spent|spent|тратить
spell|spelt|spelt|писать по буквам
spill|spilled/spilt|spilled/spilt|проливать
stand|stood|stood|стоять
steal|stole|stolen|красть
swim|swam|swum|плавать
take|took|taken|брать
teach|taught|taught|учить, обучать
tear|tore|torn|рвать
tell|told|told|рассказывать
think|thought|thought|думать
throw|threw|thrown|бросать
understand|understood|understood|понимать
wake|woke|woken|просыпаться
wear|wore|worn|носить (одежду)
win|won|won|выигрывать
write|wrote|written|писать
`;

export const VERBS: Verb[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [base, past, participle, ru] = line.split('|');
    return { base, past, participle, ru };
  });

export const normalize = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ');

/** Accepts any "/"-separated alternative (for ru — any ","-separated one too). */
export function isCorrect(verb: Verb, field: VerbField, answer: string): boolean {
  const a = normalize(answer);
  if (!a) return false;
  if (a === normalize(verb[field])) return true;
  const sep = field === 'ru' ? /[\/,]/ : /\//;
  return verb[field].split(sep).map(normalize).some((v) => v.replace(/\s*\(.*\)/, '') === a.replace(/\s*\(.*\)/, '') || v === a);
}
