import { z } from 'zod';
import { QuestionSchema, type Question } from '../schema';
import { extra } from './extra';
export { extraSet } from './extra';
import { part1 } from './part1';
import { part2 } from './part2';
import { part3 } from './part3';
import { part4 } from './part4';
import { part5 } from './part5';

const validate = (qs: Question[]) =>
  z
    .array(QuestionSchema)
    .parse(qs)
    .sort((a, b) => a.number - b.number);

/** Main bank (1–100): original exam 1–80 + supplementary 81–100. Used by dashboard and statistics. */
export const questions: Question[] = validate([...part1, ...part2, ...part3, ...part4, ...part5]);

/** Separate practice set 101–205. Kept out of `questions` so the main 100 and its statistics are unchanged. */
export const extraQuestions: Question[] = validate(extra);

export const allQuestions: Question[] = [...questions, ...extraQuestions];

export type QuestionBankId = Question['bank'];
export const BANKS: { id: QuestionBankId; label: string }[] = [
  { id: 'main', label: 'ชุดหลัก 100 ข้อ' },
  { id: 'extra', label: `ชุดเพิ่มเติม ${extraQuestions.length} ข้อ` },
];
export const questionsOf = (bank: QuestionBankId) => (bank === 'extra' ? extraQuestions : questions);

export const questionById = (id: string) => allQuestions.find((q) => q.id === id);
