import { AlertTriangle, BookOpen, CheckCircle2, ExternalLink, FileText, Lightbulb, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { documentById } from '@/data/documents';
import { CHOICE_IDS, answerKey, type ChoiceId, type Question } from '@/data/schema';
import { cn } from '@/lib/utils';
import { displayLabel } from './ChoiceList';
import { VerificationBadge } from './StatusBadge';

function Section({ title, icon: Icon, children }: { title: string; icon: typeof BookOpen; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 text-[15px] font-bold">
        <Icon className="h-4 w-4 text-primary" aria-hidden /> {title}
      </h3>
      {children}
    </section>
  );
}

export function ExplanationPanel({
  question,
  order = [...CHOICE_IDS],
  selected,
  showResult = true,
}: {
  question: Question;
  order?: ChoiceId[];
  selected?: ChoiceId | null;
  showResult?: boolean;
}) {
  const key = answerKey(question);
  const correct = selected != null && selected === key;
  const keyText = question.choices.find((c) => c.id === key)?.text;
  const origDiffers = question.originalAnswer && question.verifiedAnswer && question.originalAnswer !== question.verifiedAnswer;

  return (
    <div className="flex flex-col gap-6" aria-live="polite">
      {showResult && selected != null && (
        <div
          className={cn(
            'answer-reveal flex items-center gap-3 rounded-2xl px-4 py-3 text-lg font-bold',
            correct ? 'bg-success-soft text-success' : 'bg-error-soft text-error',
          )}
        >
          {correct ? <CheckCircle2 className="h-6 w-6" aria-hidden /> : <XCircle className="h-6 w-6" aria-hidden />}
          {correct ? 'ตอบถูกต้อง' : 'ตอบไม่ถูกต้อง'}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="text-sm text-muted">คำตอบที่ถูกต้อง</div>
        <div className="text-xl font-bold">
          {displayLabel(order, key)}. {keyText}
        </div>
        <div>
          <VerificationBadge status={question.status} />
        </div>
      </div>

      {question.status === 'needs_review' && (
        <div className="flex gap-3 rounded-2xl border border-warning/40 bg-warning-soft p-4 text-[15px]">
          <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-warning" aria-hidden />
          <div>
            <div className="font-bold text-warning">เฉลยข้อนี้ยังตรวจสอบไม่ได้</div>
            <p className="mt-1">{question.auditNote}</p>
            <p className="mt-1 text-sm text-muted">
              ระบบใช้เฉลยต้นฉบับ ({displayLabel(order, question.originalAnswer)}) ในการให้คะแนน
            </p>
          </div>
        </div>
      )}
      {origDiffers && (
        <p className="rounded-xl bg-surface-2 p-3 text-sm">
          เฉลยต้นฉบับ: {displayLabel(order, question.originalAnswer)} · เฉลยที่ตรวจสอบแล้ว:{' '}
          {displayLabel(order, question.verifiedAnswer)}
        </p>
      )}

      <Section title="คำอธิบาย" icon={BookOpen}>
        <p className="leading-[1.75]">{question.explanation}</p>
      </Section>

      <Section title="หลักการสำคัญ" icon={Lightbulb}>
        <p className="rounded-xl bg-primary-soft px-4 py-3 font-medium text-primary">{question.keyConcept}</p>
      </Section>

      <Section title="ตัวเลือกอื่น" icon={FileText}>
        <ul className="flex flex-col gap-2">
          {order.map((id) => (
            <li
              key={id}
              className={cn(
                'rounded-xl border px-3 py-2 text-[15px]',
                id === key ? 'border-success/40 bg-success-soft' : 'border-border',
              )}
            >
              <span className="font-semibold">{displayLabel(order, id)}.</span> {question.choiceExplanations[id]}
            </li>
          ))}
        </ul>
      </Section>

      {question.supplementary && (
        <Section title="ความรู้เพิ่มเติม (นอกสไลด์)" icon={Lightbulb}>
          <p className="rounded-xl border border-dashed border-border px-4 py-3 text-[15px] text-muted">
            {question.supplementary}
          </p>
        </Section>
      )}

      {question.auditNote && question.status !== 'needs_review' && (
        <p className="text-sm text-muted">
          <span className="font-semibold">หมายเหตุการตรวจสอบ:</span> {question.auditNote}
        </p>
      )}

      <ReferenceList question={question} />
    </div>
  );
}

export function ReferenceList({ question }: { question: Question }) {
  return (
    <Section title="แหล่งอ้างอิง" icon={FileText}>
      <dl className="grid gap-x-4 gap-y-1 rounded-xl border border-border p-3 text-[15px] sm:grid-cols-[minmax(0,auto)_minmax(0,1fr)]">
        <dt className="text-muted">ข้อสอบต้นฉบับ</dt>
        <dd>
          {question.examPage === null ? (
            'ข้อสอบเพิ่มเติม (ไม่อยู่ในไฟล์ข้อสอบ)'
          ) : (
            <Link
              className="inline-flex min-h-[44px] items-center text-primary underline-offset-2 hover:underline"
              to={`/materials/final-exam?page=${question.examPage}`}
            >
              หน้า PDF {question.examPage}
            </Link>
          )}
        </dd>
        {question.examPage !== null && (
          <>
            <dt className="text-muted">หน้าหนังสือ (ลายมือ)</dt>
            <dd>{question.textbookPage ? `Page ${question.textbookPage}` : 'ไม่ได้ระบุในต้นฉบับ'}</dd>
          </>
        )}
      </dl>
      {question.references.length === 0 ? (
        <p className="rounded-xl bg-warning-soft px-3 py-2 text-[15px] text-warning">
          reference_not_found — ไม่พบเนื้อหานี้ในสไลด์ที่ได้รับ
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {question.references.map((ref, i) => {
            const doc = documentById(ref.documentId);
            return (
              <li key={i} className="rounded-xl border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">
                    {doc?.chapterLabel} · หน้า PDF {ref.page}
                  </span>
                  <Link
                    to={`/materials/${ref.documentId}?page=${ref.page}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-[15px] font-semibold text-primary hover:bg-primary-soft"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden /> เปิดเอกสาร
                  </Link>
                </div>
                <p className="mt-1 text-sm text-muted">{ref.evidence}</p>
              </li>
            );
          })}
          {question.referenceStatus === 'partial' && (
            <li className="text-sm text-warning">อ้างอิงได้บางส่วน — บางรายละเอียดไม่ได้ปรากฏเป็นข้อความในสไลด์</li>
          )}
        </ul>
      )}
    </Section>
  );
}
