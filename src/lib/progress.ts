import type { ChoiceId, Question } from '@/data/schema';
import { isCorrect } from './quiz';
import type { Progress } from './storage';

/**
 * Metric definitions — used everywhere in the app:
 * - Completion  = questions with at least one recorded answer / total questions.
 * - Accuracy    = questions whose FIRST practice answer was correct / questions answered.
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
  answered: number;
  firstCorrect: number;
  /** % of all questions answered at least once. */
  completion: number;
  /** % of answered questions whose first answer was correct. */
  accuracy: number;
  needsReview: number;
}

export function computeStats(qs: Question[], progress: Progress): Stats {
  let answered = 0;
  let firstCorrect = 0;
  let needsReview = 0;
  for (const q of qs) {
    const p = progress[q.id];
    if (!p) continue;
    answered++;
    if (p.firstCorrect) firstCorrect++;
    if (!p.lastCorrect) needsReview++;
  }
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  return {
    total: qs.length,
    answered,
    firstCorrect,
    completion: pct(answered, qs.length),
    accuracy: pct(firstCorrect, answered),
    needsReview,
  };
}

export const incorrectIds = (progress: Progress) =>
  new Set(
    Object.entries(progress)
      .filter(([, p]) => !p.lastCorrect)
      .map(([id]) => id),
  );
export const answeredIds = (progress: Progress) => new Set(Object.keys(progress));
