// src/utils/sm2.ts
export type Grade = 0 | 1 | 2 | 3 | 4 | 5; // Anki: 0=blackout, 1=wrong, 2=hard, 3=ok, 4=good, 5=perfect -> Wait, prompt says: Again, Hard, Good, Easy.

// Based on the prompt's exact rules:
// Again → interval = 1
// Hard → interval = interval * 1.2
// Good → interval = interval * easeFactor
// Easy → interval = interval * easeFactor * 1.3
// easeFactor: starts 2.5, min 1.3

export type ReviewGrade = 'Again' | 'Hard' | 'Good' | 'Easy';

export interface CardState {
  id: string;
  word: string;
  translation: string;
  definition?: string;
  example?: string;
  easeFactor: number;
  interval: number;
  reviewDate: number; // timestamp
  reviewCount: number;
  learnedAt: number;
}

export const createCard = (word: string, translation: string, definition?: string, example?: string): CardState => ({
  id: crypto.randomUUID(),
  word,
  translation,
  definition,
  example,
  easeFactor: 2.5,
  interval: 0,
  reviewDate: Date.now(),
  reviewCount: 0,
  learnedAt: Date.now(),
});

export const calculateNextReview = (state: CardState, grade: ReviewGrade): Pick<CardState, 'easeFactor' | 'interval' | 'reviewDate' | 'reviewCount'> => {
  let { easeFactor, interval, reviewCount } = state;

  if (interval === 0) {
      if (grade === 'Again') interval = 1;
      else if (grade === 'Hard') interval = 2;
      else if (grade === 'Good') interval = 3;
      else if (grade === 'Easy') interval = 4;
  } else {
      switch (grade) {
          case 'Again':
              interval = 1;
              easeFactor = Math.max(1.3, easeFactor - 0.2);
              break;
          case 'Hard':
              interval = Math.round(interval * 1.2);
              easeFactor = Math.max(1.3, easeFactor - 0.15);
              break;
          case 'Good':
              interval = Math.round(interval * easeFactor);
              break;
          case 'Easy':
              interval = Math.round(interval * easeFactor * 1.3);
              easeFactor += 0.15;
              break;
      }
  }

  // Next review date based on new interval
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
      easeFactor,
      interval,
      reviewDate: nextReviewDate.getTime(),
      reviewCount: reviewCount + 1,
  };
};