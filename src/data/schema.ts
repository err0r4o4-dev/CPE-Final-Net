import { z } from 'zod';

export const CHOICE_IDS = ['a', 'b', 'c', 'd', 'e'] as const;
export const ChoiceIdSchema = z.enum(CHOICE_IDS);
export type ChoiceId = z.infer<typeof ChoiceIdSchema>;

/** Thai labels used in the original exam (ก ข ค ง จ). */
export const CHOICE_LABELS: Record<ChoiceId, string> = {
  a: 'ก',
  b: 'ข',
  c: 'ค',
  d: 'ง',
  e: 'จ',
};

export const DocumentSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Chapter title verified from the document's own title slide. */
  title: z.string().min(1),
  chapterLabel: z.string().min(1),
  /** Original file name in the workspace (used only by scripts/sync-materials.mjs). */
  sourceFile: z.string().min(1),
  /** Total number of PDF pages (1-based max). */
  pageCount: z.number().int().positive(),
  sizeBytes: z.number().int().positive(),
  kind: z.enum(['exam', 'lecture']),
  textLayer: z.enum(['text', 'partial', 'image-only']),
  note: z.string().optional(),
});
export type StudyDocument = z.infer<typeof DocumentSchema>;

export const ChapterSchema = z.object({
  id: z.string().regex(/^ch\d+$/),
  number: z.number().int(),
  title: z.string(),
  titleTh: z.string(),
  documentId: z.string(),
  summary: z.string(),
});
export type Chapter = z.infer<typeof ChapterSchema>;

export const ReferenceSchema = z.object({
  documentId: z.string(),
  /** 1-based PDF page of the lecture slide file. */
  page: z.number().int().positive(),
  /** What the slide shows that supports the answer. */
  evidence: z.string().min(1),
});
export type Reference = z.infer<typeof ReferenceSchema>;

export const VerificationStatusSchema = z.enum([
  /** Marked answer agrees with slide evidence. */
  'verified',
  /** Agrees, but marking/wording has a caveat recorded in auditNote. */
  'verified_with_note',
  /** Could not be confirmed from the slides; the original key is shown with a warning. */
  'needs_review',
]);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const QuestionSchema = z
  .object({
    id: z.string().regex(/^q\d{2,3}$/),
    /** 1–80 = original final exam; 81+ = supplementary practice questions (not in the exam PDF). */
    number: z.number().int().min(1).max(999),
    /** main = original 80 + supplementary 81–100; extra = separate practice set 101+. */
    bank: z.enum(['main', 'extra']),
    chapterId: z.string(),
    topic: z.string().min(1),
    text: z.string().min(1),
    choices: z.array(z.object({ id: ChoiceIdSchema, text: z.string().min(1) })).length(5),
    /** Answer marked in Final-Net ตรวจแล้ว.pdf (null = no readable mark). */
    originalAnswer: ChoiceIdSchema.nullable(),
    /** Answer after checking against the slides (null = could not verify). */
    verifiedAnswer: ChoiceIdSchema.nullable(),
    status: VerificationStatusSchema,
    explanation: z.string().min(1),
    choiceExplanations: z.record(ChoiceIdSchema, z.string().min(1)),
    keyConcept: z.string().min(1),
    /** 1-based page of the exam PDF (null for supplementary questions not in the exam). */
    examPage: z.number().int().min(1).max(9).nullable(),
    /** Textbook page handwritten next to the question in the original ("Page 384"). Not a PDF page. */
    textbookPage: z.number().int().positive().nullable(),
    references: z.array(ReferenceSchema),
    referenceStatus: z.enum(['found', 'partial', 'reference_not_found']),
    /** Explanation content that comes from general knowledge, not the slides. */
    supplementary: z.string().optional(),
    auditNote: z.string().optional(),
  })
  .superRefine((q, ctx) => {
    const ids = q.choices.map((c) => c.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', message: 'duplicate choice id' });
    for (const k of ['originalAnswer', 'verifiedAnswer'] as const) {
      const v = q[k];
      if (v && !ids.includes(v)) ctx.addIssue({ code: 'custom', message: `${k} not in choices` });
    }
    if (q.status !== 'needs_review' && !q.verifiedAnswer)
      ctx.addIssue({ code: 'custom', message: 'verified status requires verifiedAnswer' });
    if (q.status === 'needs_review' && !q.auditNote) ctx.addIssue({ code: 'custom', message: 'needs_review requires auditNote' });
    if (q.referenceStatus === 'reference_not_found' && q.references.length > 0)
      ctx.addIssue({ code: 'custom', message: 'reference_not_found must have no references' });
    if (q.referenceStatus !== 'reference_not_found' && q.references.length === 0)
      ctx.addIssue({ code: 'custom', message: 'missing references' });
    for (const id of ids)
      if (!q.choiceExplanations[id]) ctx.addIssue({ code: 'custom', message: `missing explanation for ${id}` });
  });
export type Question = z.infer<typeof QuestionSchema>;

/** The answer used for scoring: verified if available, else the original key. */
export function answerKey(q: Pick<Question, 'verifiedAnswer' | 'originalAnswer'>): ChoiceId | null {
  return q.verifiedAnswer ?? q.originalAnswer;
}
