import { useCallback, useEffect, useState } from 'react';
import type { z } from 'zod';
import { readJSON, writeJSON } from '@/lib/storage';

/**
 * React state mirrored to localStorage with schema validation.
 * Syncs across components (custom event) and tabs (storage event).
 */
export function useStoredState<T>(key: string, schema: z.ZodType<T>, fallback: T) {
  const [value, setValue] = useState<T>(() => readJSON(key, schema, fallback));

  useEffect(() => {
    const sync = (e: Event) => {
      const k = e instanceof StorageEvent ? e.key : (e as CustomEvent<string>).detail;
      if (k === key || k === null) setValue(readJSON(key, schema, fallback));
    };
    window.addEventListener('cpe330:storage', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('cpe330:storage', sync);
      window.removeEventListener('storage', sync);
    };
    // fallback/schema are stable module-level values at call sites
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(readJSON(key, schema, fallback)) : next;
      writeJSON(key, resolved);
      setValue(resolved ?? fallback);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, update] as const;
}
