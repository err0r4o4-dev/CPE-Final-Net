import { z } from 'zod';
import { ChoiceIdSchema } from '@/data/schema';

/**
 * All persisted state lives in localStorage under versioned keys.
 * Every read is validated; corrupt or missing data falls back to defaults.
 */
export const STORAGE_KEYS = {
  progress: 'cpe330.progress.v1',
  bookmarks: 'cpe330.bookmarks.v1',
  practice: 'cpe330.session.practice.v1',
  exam: 'cpe330.session.exam.v1',
  history: 'cpe330.history.v1',
  settings: 'cpe330.settings.v1',
} as const;

export const AttemptSchema = z.object({
  /** First answer ever given in Practice mode — used for accuracy. */
  firstChoice: ChoiceIdSchema,
  firstCorrect: z.boolean(),
  /** Most recent answer in any mode — used for "incorrect" review lists. */
  lastChoice: ChoiceIdSchema,
  lastCorrect: z.boolean(),
  attempts: z.number().int().nonnegative(),
  updatedAt: z.number(),
});
export type Attempt = z.infer<typeof AttemptSchema>;
export const ProgressSchema = z.record(z.string(), AttemptSchema);
export type Progress = z.infer<typeof ProgressSchema>;

export const BookmarksSchema = z.array(z.string());

const SessionItemSchema = z.object({ questionId: z.string(), choiceOrder: z.array(ChoiceIdSchema) });

const ConfigSchema = z.object({
  mode: z.enum(['practice', 'exam']),
  count: z.union([z.literal(10), z.literal(20), z.literal(40), z.literal('all')]),
  chapterIds: z.array(z.string()),
  shuffleQuestions: z.boolean(),
  shuffleChoices: z.boolean(),
  timerEnabled: z.boolean(),
  timerMinutes: z.number().int().positive(),
  filter: z.enum(['all', 'incorrect', 'bookmarked', 'unanswered']),
});

export const PracticeSessionSchema = z.object({
  id: z.string(),
  config: ConfigSchema,
  items: z.array(SessionItemSchema).min(1),
  index: z.number().int().nonnegative(),
  /** Submitted answers in this session. */
  answers: z.record(z.string(), ChoiceIdSchema),
  draftAnswers: z.record(z.string(), ChoiceIdSchema).optional(),
  startedAt: z.number(),
});
export type PracticeSession = z.infer<typeof PracticeSessionSchema>;

export const ExamSessionSchema = z.object({
  id: z.string(),
  config: ConfigSchema,
  items: z.array(SessionItemSchema).min(1),
  index: z.number().int().nonnegative(),
  answers: z.record(z.string(), ChoiceIdSchema),
  flagged: z.array(z.string()),
  startedAt: z.number(),
  /** Absolute deadline (ms epoch) when timer is enabled. Survives refresh. */
  deadline: z.number().nullable(),
  submitted: z.boolean(),
});
export type ExamSession = z.infer<typeof ExamSessionSchema>;

export const ExamResultSchema = z.object({
  id: z.string(),
  startedAt: z.number(),
  finishedAt: z.number(),
  autoSubmitted: z.boolean(),
  config: ConfigSchema,
  items: z.array(SessionItemSchema),
  answers: z.record(z.string(), ChoiceIdSchema),
  total: z.number(),
  correct: z.number(),
  incorrect: z.number(),
  unanswered: z.number(),
  percent: z.number(),
  byChapter: z.record(z.string(), z.object({ total: z.number(), correct: z.number() })),
});
export type ExamResult = z.infer<typeof ExamResultSchema>;
export const HistorySchema = z.array(ExamResultSchema);

export const SettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
});
export type Settings = z.infer<typeof SettingsSchema>;
export const DEFAULT_SETTINGS: Settings = { theme: 'light' };

export function readJSON<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('cpe330:storage', { detail: key }));
  } catch {
    /* storage full or blocked — app continues without persistence */
  }
}

export function clearAllProgress() {
  for (const k of [STORAGE_KEYS.progress, STORAGE_KEYS.bookmarks, STORAGE_KEYS.practice, STORAGE_KEYS.exam, STORAGE_KEYS.history])
    writeJSON(k, null);
}

export const newId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`).slice(0, 12);
