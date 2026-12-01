import type { ChoiceId, Question } from '@/data/schema';
import { answerKey } from '@/data/schema';

export type QuizMode = 'practice' | 'exam';
export type QuestionCount = 10 | 20 | 40 | 'all';
export type QuestionFilter = 'all' | 'incorrect' | 'bookmarked' | 'unanswered';

export interface QuizConfig {
  mode: QuizMode;
  /** Which question set to draw from (main 100 or the separate extra set). Older saved sessions omit it = main. */
  bank?: 'main' | 'extra';
  count: QuestionCount;
  chapterIds: string[]; // empty = all chapters
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
  timerEnabled: boolean;
  timerMinutes: number;
  filter: QuestionFilter;
}

export const DEFAULT_CONFIG: QuizConfig = {
  mode: 'practice',
  bank: 'main',
  count: 20,
  chapterIds: [],
  shuffleQuestions: false,
  shuffleChoices: false,
  timerEnabled: false,
  timerMinutes: 30,
  filter: 'all',
};

/** Deterministic PRNG (mulberry32) so a saved session can be reproduced. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: readonly T[], rand: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export interface FilterContext {
  incorrectIds: Set<string>;
  bookmarkedIds: Set<string>;
  answeredIds: Set<string>;
}

/** Questions matching chapter + filter, in original order. */
export function eligibleQuestions(all: Question[], cfg: Pick<QuizConfig, 'chapterIds' | 'filter'>, ctx: FilterContext) {
  return all.filter((q) => {
    if (cfg.chapterIds.length && !cfg.chapterIds.includes(q.chapterId)) return false;
    switch (cfg.filter) {
      case 'incorrect':
        return ctx.incorrectIds.has(q.id);
      case 'bookmarked':
        return ctx.bookmarkedIds.has(q.id);
      case 'unanswered':
        return !ctx.answeredIds.has(q.id);
      default:
        return true;
    }
  });
}

export function resolveCount(count: QuestionCount, available: number) {
  return count === 'all' ? available : Math.min(count, available);
}

export interface SessionItem {
  questionId: string;
  /** Display order of the original choice ids. Choice identity is never changed, only order. */
  choiceOrder: ChoiceId[];
}

export function buildSessionItems(eligible: Question[], cfg: QuizConfig, seed: number): SessionItem[] {
  const rand = mulberry32(seed);
  const ordered = cfg.shuffleQuestions ? shuffle(eligible, rand) : eligible;
  const picked = ordered.slice(0, resolveCount(cfg.count, eligible.length));
  return picked.map((q) => {
    const ids = q.choices.map((c) => c.id);
    return { questionId: q.id, choiceOrder: cfg.shuffleChoices ? shuffle(ids, rand) : ids };
  });
}

export function isCorrect(q: Question, choice: ChoiceId | null | undefined): boolean {
  return choice != null && choice === answerKey(q);
}

export interface ScoreBreakdown {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  /** correct / total * 100 (unanswered count as not correct). */
  percent: number;
  byChapter: Record<string, { total: number; correct: number }>;
}

export function scoreAnswers(qs: Question[], answers: Record<string, ChoiceId | undefined>): ScoreBreakdown {
  const res: ScoreBreakdown = { total: qs.length, correct: 0, incorrect: 0, unanswered: 0, percent: 0, byChapter: {} };
  for (const q of qs) {
    const a = answers[q.id];
    const ch = (res.byChapter[q.chapterId] ??= { total: 0, correct: 0 });
    ch.total++;
    if (a == null) res.unanswered++;
    else if (isCorrect(q, a)) {
      res.correct++;
      ch.correct++;
    } else res.incorrect++;
  }
  res.percent = res.total ? Math.round((res.correct / res.total) * 1000) / 10 : 0;
  return res;
}

export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
