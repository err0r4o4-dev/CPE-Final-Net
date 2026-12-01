import type { ChoiceId, Question } from '@/data/schema';
import { isCorrect } from './quiz';
import type { Progress } from './storage';

/**
 * Metric definitions — used everywhere in the app:
 * - Completion  = questions with at least one recorded answer / total questions.
 * - Correct / Incorrect = questions whose MOST RECENT answer was right / wrong (sum = answered).
 * - Accuracy    = questions whose MOST RECENT answer was correct / questions answered.
 * - Chapter performance = Accuracy restricted to a chapter (plus completion).
 * - "Needs review" (incorrect) = questions whose MOST RECENT answer was wrong.
 */
export function recordAnswer(progress: Progress, q: Question, choice: ChoiceId, now = Date.now()): Progress {
  const correct = isCorrect(q, choice);
  const prev = progress[q.id];
  return {
    ...progress,
    [q.id]: prev
      ? { ...prev, lastChoice: choice, lastCorrect: correct, attempts: prev.attempts + 1, updatedAt: now }
      : { firstChoice: choice, firstCorrect: correct, lastChoice: choice, lastCorrect: correct, attempts: 1, updatedAt: now },
  };
}

export interface Stats {
  total: number;
  /** Questions answered at least once (= correct + incorrect). */
  answered: number;
  /** Questions whose MOST RECENT answer was correct. */
  correct: number;
  /** Questions whose MOST RECENT answer was wrong. */
  incorrect: number;
  firstCorrect: number;
  /** % of all questions answered at least once. */
  completion: number;
  /** % of answered questions whose most recent answer was correct. */
  accuracy: number;
  needsReview: number;
}

export function computeStats(qs: Question[], progress: Progress): Stats {
  let answered = 0;
  let correct = 0;
  let firstCorrect = 0;
  for (const q of qs) {
    const p = progress[q.id];
    if (!p) continue;
    answered++;
    if (p.firstCorrect) firstCorrect++;
    if (p.lastCorrect) correct++;
  }
  const incorrect = answered - correct;
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  return {
    total: qs.length,
    answered,
    correct,
    incorrect,
    firstCorrect,
    completion: pct(answered, qs.length),
    accuracy: pct(correct, answered),
    needsReview: incorrect,
  };
}

export const incorrectIds = (progress: Progress) =>
  new Set(
    Object.entries(progress)
      .filter(([, p]) => !p.lastCorrect)
      .map(([id]) => id),
  );
export const answeredIds = (progress: Progress) => new Set(Object.keys(progress));
