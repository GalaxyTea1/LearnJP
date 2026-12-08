// Turns a compact Minna lesson into the shapes the shared study tabs already render.
import type { GrammarPattern, VocabularyItem } from '../../screens/study/types';
import { kanaText, kanaToRomaji, plainText } from './text';
import type { MinnaLesson, MinnaWordType } from './types';

const wordTypes: Record<MinnaWordType, string> = {
  n: 'NOUN',
  v: 'VERB',
  a: 'ADJECTIVE',
  adv: 'ADVERB',
  exp: 'EXPRESSION',
  pron: 'PRONOUN',
  p: 'PARTICLE',
};

/** Stable across releases as long as a lesson's word order does not change. */
export const minnaWordId = (lesson: number, index: number) => lesson * 1000 + index + 1;

export function minnaVocabulary(lesson: MinnaLesson): VocabularyItem[] {
  return lesson.vocab.map(([form, kana, meaning, type], index) => {
    const reading = kana || form;
    return {
      id: minnaWordId(lesson.n, index),
      moduleId: 0,
      japanese: form,
      hiragana: reading,
      romaji: kanaToRomaji(reading.replace(/[［\[][^］\]]*[］\]]/g, '').replace(/[～〜]/g, '~')),
      english: meaning,
      type: wordTypes[type],
    };
  });
}

export function minnaGrammar(lesson: MinnaLesson): GrammarPattern[] {
  return lesson.grammar.map((point, index) => ({
    id: lesson.n * 100 + index + 1,
    moduleId: 0,
    pattern: point.pattern,
    meaning: point.meaning,
    explanation: point.explain,
    lesson: `Mẫu ${index + 1}`,
    examples: point.examples.map(([japanese, vietnamese], exampleIndex) => ({
      id: lesson.n * 10000 + index * 100 + exampleIndex + 1,
      japanese: plainText(japanese),
      // The shared tab shows this line under the sentence; for these lessons it is the kana reading.
      romaji: kanaText(japanese) === plainText(japanese) ? null : kanaText(japanese),
      english: vietnamese,
    })),
  }));
}
