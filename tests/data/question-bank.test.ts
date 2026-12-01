import { describe, expect, it } from 'vitest';
import { allQuestions, extraQuestions, questionById, questions } from '@/data/questions';
import { extraRaw } from '@/data/questions/extra';
import { chapters, documents, documentById, chapterById } from '@/data/documents';
import { answerKey } from '@/data/schema';

describe('question bank integrity', () => {
  it('contains the 80 original questions plus 20 supplementary ones, numbered 1..100', () => {
    expect(questions).toHaveLength(100);
    expect(questions.map((q) => q.number)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('has unique ids', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(100);
  });

  it('original exam questions have an exam page; supplementary 81..100 do not', () => {
    for (const q of questions) {
      if (q.number <= 80) expect(q.examPage, q.id).not.toBeNull();
      else {
        expect(q.examPage, q.id).toBeNull();
        expect(q.originalAnswer, q.id).toBeNull();
        expect(q.verifiedAnswer, q.id).not.toBeNull();
      }
    }
  });

  it('supplementary questions cover Cryptography (81-90) and Cyber Attack Lifecycle (91-100)', () => {
    const byNum = (n: number) => questions.find((q) => q.number === n)!;
    for (let n = 81; n <= 90; n++) expect(byNum(n).chapterId).toBe('ch30');
    for (let n = 91; n <= 100; n++) expect(byNum(n).chapterId).toBe('ch29');
    expect(byNum(89).choices.find((c) => c.id === answerKey(byNum(89)))!.text).toBe('KHOOR');
  });

  it('every question has the 5 original choices a..e with non-empty text', () => {
    for (const q of questions) {
      expect(q.choices.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
      for (const c of q.choices) expect(c.text.trim()).not.toBe('');
    }
  });

  it('answer keys reference existing choices', () => {
    for (const q of questions) {
      const ids = q.choices.map((c) => c.id);
      if (q.originalAnswer) expect(ids).toContain(q.originalAnswer);
      if (q.verifiedAnswer) expect(ids).toContain(q.verifiedAnswer);
      expect(answerKey(q)).not.toBeNull();
    }
  });

  it('every reference points to a known lecture document and an in-range 1-based page', () => {
    for (const q of allQuestions) {
      for (const ref of q.references) {
        const doc = documentById(ref.documentId);
        expect(doc, `${q.id} -> ${ref.documentId}`).toBeDefined();
        expect(doc!.kind).toBe('lecture');
        expect(ref.page).toBeGreaterThanOrEqual(1);
        expect(ref.page, `${q.id} page ${ref.page}`).toBeLessThanOrEqual(doc!.pageCount);
      }
    }
  });

  it('extra set 101-205 is separate from the main 100 and keeps the source answer keys', () => {
    expect(questions.every((q) => q.bank === 'main')).toBe(true);
    expect(extraQuestions).toHaveLength(105);
    expect(extraQuestions.map((q) => q.number)).toEqual(Array.from({ length: 105 }, (_, i) => i + 101));
    expect(new Set(allQuestions.map((q) => q.id)).size).toBe(205);
    const thai = { ก: 'a', ข: 'b', ค: 'c', ง: 'd', จ: 'e' } as Record<string, string>;
    for (const src of extraRaw) {
      const q = extraQuestions.find((x) => x.number === src.id)!;
      expect(q.bank).toBe('extra');
      expect(q.text).toBe(src.question);
      expect(q.choices.map((c) => c.text)).toEqual(src.options.map((o) => o.text));
      expect(answerKey(q)).toBe(thai[src.correctOptionId]);
      expect(q.choices.find((c) => c.id === answerKey(q))!.text).toBe(src.answer);
    }
  });

  it('extra references use lecture pages only (the exam PDF is not cited as a lecture)', () => {
    for (const q of extraQuestions) {
      for (const ref of q.references) expect(documentById(ref.documentId)!.kind).toBe('lecture');
      expect(chapterById(q.chapterId), q.id).toBeDefined();
    }
    expect(extraQuestions.find((q) => q.number === 171)!.chapterId).toBe('ch30');
    expect(extraQuestions.find((q) => q.number === 166)!.referenceStatus).toBe('reference_not_found');
  });

  it('gives each verified supplementary choice its own reason instead of repeating the choice text', () => {
    const examples = [
      { id: 'q101', choice: 'b', reason: /MAC/ },
      { id: 'q101', choice: 'd', reason: /LAN/ },
      { id: 'q128', choice: 'a', reason: /2301/ },
      { id: 'q166', choice: 'c', reason: /11000000/ },
    ] as const;
    for (const { id, choice, reason } of examples) {
      expect(questionById(id)?.choiceExplanations[choice], `${id}/${choice}`).toMatch(reason);
    }
  });

  it('extra questions are found by id for practice/exam sessions', () => {
    expect(questionById('q205')?.bank).toBe('extra');
    expect(questionById('q01')?.bank).toBe('main');
  });

  it('exam pages are within the 9-page exam PDF', () => {
    const exam = documentById('final-exam')!;
    for (const q of questions) if (q.examPage !== null) expect(q.examPage).toBeLessThanOrEqual(exam.pageCount);
  });

  it('every question belongs to a known chapter', () => {
    for (const q of questions) expect(chapterById(q.chapterId), q.id).toBeDefined();
  });

  it('needs_review items carry an audit note and no silent verified answer', () => {
    for (const q of questions.filter((x) => x.status === 'needs_review')) {
      expect(q.auditNote).toBeTruthy();
      expect(q.verifiedAnswer).toBeNull();
    }
  });

  it('Q4 keeps the original mark (ข) and scores by the instructor-confirmed answer (ก)', () => {
    const q4 = questions.find((q) => q.id === 'q04')!;
    expect(q4.originalAnswer).toBe('b');
    expect(q4.verifiedAnswer).toBe('a');
    expect(answerKey(q4)).toBe('a');
    expect(q4.auditNote).toContain('ผู้สอนยืนยัน');
  });

  it('reference_not_found items have no fabricated references', () => {
    for (const q of questions.filter((x) => x.referenceStatus === 'reference_not_found')) expect(q.references).toHaveLength(0);
  });

  it('document ids and chapter document links are consistent', () => {
    expect(new Set(documents.map((d) => d.id)).size).toBe(documents.length);
    for (const c of chapters) expect(documentById(c.documentId)).toBeDefined();
  });
});
