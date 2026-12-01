import { useCallback, useMemo } from 'react';
import { z } from 'zod';
import type { ChoiceId, Question } from '@/data/schema';
import { recordAnswer } from '@/lib/progress';
import {
  BookmarksSchema,
  DEFAULT_SETTINGS,
  HistorySchema,
  ProgressSchema,
  STORAGE_KEYS,
  SettingsSchema,
  type ExamResult,
  type Progress,
} from '@/lib/storage';
import { useStoredState } from './useStoredState';

const EMPTY_PROGRESS: Progress = {};
const EMPTY_LIST: string[] = [];
const EMPTY_HISTORY: ExamResult[] = [];
const HistorySorted = HistorySchema.transform((h) => [...h].sort((a, b) => b.finishedAt - a.finishedAt));

export function useProgress() {
  const [progress, setProgress] = useStoredState(STORAGE_KEYS.progress, ProgressSchema, EMPTY_PROGRESS);
  const record = useCallback((q: Question, choice: ChoiceId) => setProgress((p) => recordAnswer(p, q, choice)), [setProgress]);
  return { progress, record, setProgress };
}

export function useBookmarks() {
  const [list, setList] = useStoredState(STORAGE_KEYS.bookmarks, BookmarksSchema, EMPTY_LIST);
  const set = useMemo(() => new Set(list), [list]);
  const toggle = useCallback(
    (id: string) => setList((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])),
    [setList],
  );
  return { bookmarks: set, toggle };
}

export function useHistory() {
  const [history, setHistory] = useStoredState(
    STORAGE_KEYS.history,
    HistorySorted as unknown as z.ZodType<ExamResult[]>,
    EMPTY_HISTORY,
  );
  const add = useCallback((r: ExamResult) => setHistory((h) => (h.some((x) => x.id === r.id) ? h : [r, ...h])), [setHistory]);
  return { history, add };
}

export function useSettings() {
  return useStoredState(STORAGE_KEYS.settings, SettingsSchema, DEFAULT_SETTINGS);
}
