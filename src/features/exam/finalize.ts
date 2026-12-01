import { questionById } from '@/data/questions';
import { scoreAnswers } from '@/lib/quiz';
import { recordAnswer } from '@/lib/progress';
import {
  HistorySchema,
  ProgressSchema,
  STORAGE_KEYS,
  readJSON,
  writeJSON,
  type ExamResult,
  type ExamSession,
} from '@/lib/storage';

/**
 * Finalizes an exam exactly once. Idempotent: if the result id already exists
 * in history (double click, timer + click race, two tabs) nothing is recorded twice.
 */
export function finalizeExam(session: ExamSession, autoSubmitted: boolean, now = Date.now()): ExamResult {
  const history = readJSON(STORAGE_KEYS.history, HistorySchema, []);
  const existing = history.find((h) => h.id === session.id);
  if (existing) {
    writeJSON(STORAGE_KEYS.exam, null);
    return existing;
  }
  const qs = session.items.map((i) => questionById(i.questionId)!).filter(Boolean);
  const s = scoreAnswers(qs, session.answers);
  const result: ExamResult = {
    id: session.id,
    startedAt: session.startedAt,
    finishedAt: now,
    autoSubmitted,
    config: session.config,
    items: session.items,
    answers: session.answers,
    ...s,
  };
  let progress = readJSON(STORAGE_KEYS.progress, ProgressSchema, {});
  for (const q of qs) {
    const a = session.answers[q.id];
    if (a) progress = recordAnswer(progress, q, a, now);
  }
  writeJSON(STORAGE_KEYS.progress, progress);
  writeJSON(STORAGE_KEYS.history, [result, ...history]);
  writeJSON(STORAGE_KEYS.exam, null);
  return result;
}
