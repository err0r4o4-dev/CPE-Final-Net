import { describe, expect, it } from 'vitest';
import { questions } from '@/data/questions';
import { answerKey } from '@/data/schema';
import {
  DEFAULT_CONFIG,
  buildSessionItems,
  eligibleQuestions,
  formatDuration,
  isCorrect,
  mulberry32,
  resolveCount,
  scoreAnswers,
  shuffle,
} from '@/lib/quiz';
import { computeStats, incorrectIds, recordAnswer } from '@/lib/progress';

const emptyCtx = { incorrectIds: new Set<string>(), bookmarkedIds: new Set<string>(), answeredIds: new Set<string>() };

describe('quiz selection', () => {
  it('filters by chapter', () => {
    const e = eligibleQuestions(questions, { chapterIds: ['ch25'], filter: 'all' }, emptyCtx);
    expect(e.length).toBeGreaterThan(0);
    expect(e.every((q) => q.chapterId === 'ch25')).toBe(true);
  });

  it('filters by bookmarks and incorrect', () => {
    const ctx = { ...emptyCtx, bookmarkedIds: new Set(['q01', 'q05']), incorrectIds: new Set(['q10']) };
    expect(eligibleQuestions(questions, { chapterIds: [], filter: 'bookmarked' }, ctx).map((q) => q.id)).toEqual(['q01', 'q05']);
    expect(eligibleQuestions(questions, { chapterIds: [], filter: 'incorrect' }, ctx).map((q) => q.id)).toEqual(['q10']);
  });

  it('never selects more questions than are eligible', () => {
    expect(resolveCount(40, 12)).toBe(12);
    expect(resolveCount('all', 80)).toBe(80);
    const few = questions.slice(0, 5);
    expect(buildSessionItems(few, { ...DEFAULT_CONFIG, count: 40 }, 1)).toHaveLength(5);
  });

  it('keeps original order when not shuffled', () => {
    const items = buildSessionItems(questions, { ...DEFAULT_CONFIG, count: 10 }, 1);
    expect(items.map((i) => i.questionId)).toEqual(questions.slice(0, 10).map((q) => q.id));
    expect(items[0]!.choiceOrder).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('shuffle is deterministic per seed and a permutation', () => {
    const a = shuffle([1, 2, 3, 4, 5, 6], mulberry32(42));
    const b = shuffle([1, 2, 3, 4, 5, 6], mulberry32(42));
    expect(a).toEqual(b);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('shuffled choices keep choice identity so the correct answer still scores', () => {
    const items = buildSessionItems(
      questions,
      { ...DEFAULT_CONFIG, count: 'all', shuffleChoices: true, shuffleQuestions: true },
      7,
    );
    expect(items).toHaveLength(questions.length);
    expect(new Set(items.map((i) => i.questionId)).size).toBe(questions.length);
    const orders = new Set(items.map((i) => i.choiceOrder.join('')));
    expect(orders.size).toBeGreaterThan(1);
    for (const it of items) {
      const q = questions.find((x) => x.id === it.questionId)!;
      expect([...it.choiceOrder].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
      expect(isCorrect(q, answerKey(q))).toBe(true);
    }
  });
});

describe('scoring', () => {
  it('counts correct, incorrect and unanswered and per-chapter totals', () => {
    const qs = questions.slice(0, 4);
    const wrong = (id: string) =>
      (['a', 'b', 'c', 'd', 'e'] as const).find((c) => c !== answerKey(qs.find((q) => q.id === id)!))!;
    const s = scoreAnswers(qs, {
      [qs[0]!.id]: answerKey(qs[0]!)!,
      [qs[1]!.id]: answerKey(qs[1]!)!,
      [qs[2]!.id]: wrong(qs[2]!.id),
    });
    expect(s).toMatchObject({ total: 4, correct: 2, incorrect: 1, unanswered: 1, percent: 50 });
    expect(s.byChapter.ch20).toEqual({ total: 4, correct: 2 });
  });

  it('formats durations', () => {
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(-3)).toBe('00:00');
  });
});

describe('progress metrics', () => {
  it('correct/incorrect/accuracy use the latest answer and sum to answered', () => {
    const q = questions[0]!;
    const q2 = questions[1]!;
    const wrong = q.choices.find((c) => c.id !== answerKey(q))!.id;
    const wrong2 = q2.choices.find((c) => c.id !== answerKey(q2))!.id;
    let p = recordAnswer({}, q, wrong, 1);
    p = recordAnswer(p, q, answerKey(q)!, 2);
    p = recordAnswer(p, q2, answerKey(q2)!, 3);
    p = recordAnswer(p, q2, wrong2, 4);
    expect(p[q.id]).toMatchObject({ firstCorrect: false, lastCorrect: true, attempts: 2 });
    const s = computeStats(questions, p);
    expect(s).toMatchObject({ answered: 2, correct: 1, incorrect: 1, firstCorrect: 1, accuracy: 50, needsReview: 1 });
    expect(s.correct + s.incorrect).toBe(s.answered);
  });

  it('a single question fixed on retry counts as correct', () => {
    const q = questions[0]!;
    const wrong = q.choices.find((c) => c.id !== answerKey(q))!.id;
    let p = recordAnswer({}, q, wrong, 1);
    p = recordAnswer(p, q, answerKey(q)!, 2);
    const s = computeStats(questions, p);
    expect(s).toMatchObject({ answered: 1, correct: 1, incorrect: 0, accuracy: 100, needsReview: 0 });
    expect(s.completion).toBeCloseTo(100 / questions.length, 1);
    expect(incorrectIds(p).size).toBe(0);
  });
});
