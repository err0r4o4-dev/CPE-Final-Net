import { z } from 'zod';
import { QuestionSchema, type Question } from '../schema';
import { part1 } from './part1';
import { part2 } from './part2';
import { part3 } from './part3';
import { part4 } from './part4';
import { part5 } from './part5';

/** Validated question bank, sorted by original question number. */
export const questions: Question[] = z
  .array(QuestionSchema)
  .parse([...part1, ...part2, ...part3, ...part4, ...part5])
  .sort((a, b) => a.number - b.number);

export const questionById = (id: string) => questions.find((q) => q.id === id);
