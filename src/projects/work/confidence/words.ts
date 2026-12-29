/** Where this page's pictures lie. */
export const PICTURES = '/images/work/confidence/';

export type ScoredWord = { word: string; sure: number };

/** 'Hi_97 Tom,_96' as a list of words with their scores. */
export const scored = (line: string): ScoredWord[] =>
  line.split(' ').map((part) => {
    const at = part.lastIndexOf('_');
    return { word: part.slice(0, at), sure: Number(part.slice(at + 1)) };
  });

/** Below this the machine very likely misheard: the word is marked red. */
export const VERY_DOUBTFUL = 70;
