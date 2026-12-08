// Lessons that follow the grammar scope of Minna no Nihongo Shokyu I (lessons 1–25, about JLPT N5).
// Vocabulary picks, explanations, dialogues, listening scripts and exercises are written for LearnJP;
// nothing here is copied from the textbook.
//
// Japanese text may carry readings as {漢字|かんじ}: the page shows them as furigana and speaks the
// plain text.

/** n noun · v verb · a adjective · adv adverb · exp expression · pron pronoun/question word · p particle */
export type MinnaWordType = 'n' | 'v' | 'a' | 'adv' | 'exp' | 'pron' | 'p';

/** [written form, kana reading ('' when the form is already kana), Vietnamese meaning, word type] */
export type MinnaWord = [form: string, kana: string, meaning: string, type: MinnaWordType];

export interface MinnaGrammar {
  pattern: string;
  meaning: string;
  explain: string;
  /** [Japanese with {kanji|reading}, Vietnamese] */
  examples: [string, string][];
}

/** [speaker, Japanese with {kanji|reading}, Vietnamese] */
export type MinnaLine = [speaker: string, japanese: string, vietnamese: string];

export interface MinnaQuestion {
  q: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
  explain: string;
}

export interface MinnaOrder {
  /** Vietnamese meaning of the sentence to build. */
  vi: string;
  /** Pieces in the right order; the page shuffles them. */
  tokens: string[];
}

export interface MinnaLesson {
  n: number;
  vocab: MinnaWord[];
  grammar: MinnaGrammar[];
  kaiwa: { title: string; context: string; lines: MinnaLine[] };
  listening: { title: string; lines: MinnaLine[]; questions: MinnaQuestion[] };
  practice: MinnaQuestion[];
  order: MinnaOrder[];
}

export interface MinnaLessonMeta {
  n: number;
  title: string;
  titleJp: string;
  /** Grammar points shown on the lesson card. */
  focus: string[];
}
