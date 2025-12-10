// shared/types/word.ts

export interface Word {
  id: number;
  term: string;
  definition?: string | null;
  synonyms?: Word[];
  antonyms?: Word[];
}
