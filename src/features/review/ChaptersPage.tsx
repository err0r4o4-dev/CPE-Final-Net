import { ArrowLeft, FileText, Layers, Play } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress';
import { chapterById, chapters, documentById } from '@/data/documents';
import { questions } from '@/data/questions';
import { useBookmarks, useProgress } from '@/hooks/useAppData';
import { computeStats } from '@/lib/progress';
import { QuestionRow } from '../question-bank/QuestionRow';

export function ChaptersPage() {
  const { progress } = useProgress();
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="page-title">สรุปเนื้อหารายบท</h1>
        <p className="mt-2 text-muted">ชื่อบทตรวจสอบจากสไลด์ชื่อเรื่องภายในเอกสาร</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {chapters.map((c) => {
          const qs = questions.filter((q) => q.chapterId === c.id);
          const s = computeStats(qs, progress);
          return (
            <li key={c.id}>
              <Link to={`/chapters/${c.id}`} className="card flex h-full flex-col gap-3 p-5 hover:border-primary/50">
                <div className="text-sm font-semibold text-primary">Chapter {c.number}</div>
                <div className="text-lg font-bold">{c.title}</div>
                <p className="text-[15px] text-muted">{c.summary}</p>
                <div className="mt-auto">
                  {qs.length ? (
                    <>
                      <div className="flex justify-between text-sm text-muted">
                        <span>{qs.length} ข้อในข้อสอบ</span>
                        <span>
                          ทำแล้ว {s.answered} · {s.answered ? `${s.accuracy}%` : '—'}
                        </span>
                      </div>
                      <ProgressBar className="mt-2" value={s.completion} label={`ความคืบหน้าบท ${c.number}`} />
                    </>
                  ) : (
                    <span className="text-sm text-muted">ไม่มีข้อสอบจากบทนี้ในข้อสอบปลายภาค (มีเอกสารประกอบ)</span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ChapterDetail() {
  const { id = '' } = useParams();
  const c = chapterById(id);
  const { progress } = useProgress();
  const { bookmarks, toggle } = useBookmarks();
  if (!c) return <EmptyState icon={Layers} title="ไม่พบบทเรียนนี้" />;
  const doc = documentById(c.documentId);
  const qs = questions.filter((q) => q.chapterId === c.id);
  const s = computeStats(qs, progress);
  const topics = [...new Set(qs.map((q) => q.topic))];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        to="/chapters"
        className="inline-flex min-h-[44px] items-center gap-2 self-start text-[15px] font-medium text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> ทุกบท
      </Link>
      <div>
        <div className="text-sm font-semibold text-primary">Chapter {c.number}</div>
        <h1 className="page-title">{c.title}</h1>
        <p className="mt-1 text-muted">{c.titleTh}</p>
      </div>
      <section className="card flex flex-col gap-4 p-6">
        <p className="leading-[1.75]">{c.summary}</p>
        {topics.length > 0 && (
          <div>
            <h2 className="mb-2 font-bold">หัวข้อที่ออกสอบ</h2>
            <ul className="flex flex-wrap gap-2">
              {topics.map((t) => (
                <li key={t} className="rounded-lg bg-surface-2 px-2.5 py-1 text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}
        {qs.length > 0 && (
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-surface-2 p-3">
              <div className="text-2xl font-bold">{qs.length}</div>
              <div className="text-sm text-muted">ข้อสอบ</div>
            </div>
            <div className="rounded-xl bg-surface-2 p-3">
              <div className="text-2xl font-bold">{s.completion}%</div>
              <div className="text-sm text-muted">Completion</div>
            </div>
            <div className="rounded-xl bg-surface-2 p-3">
              <div className="text-2xl font-bold">{s.answered ? `${s.accuracy}%` : '—'}</div>
              <div className="text-sm text-muted">Accuracy</div>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {doc && (
            <Button asChild variant="secondary">
              <Link to={`/materials/${doc.id}?page=1`}>
                <FileText className="h-5 w-5" aria-hidden /> เปิดสไลด์ ({doc.pageCount} หน้า)
              </Link>
            </Button>
          )}
          {qs.length > 0 && (
            <Button asChild>
              <Link to={`/practice/setup?chapter=${c.id}`}>
                <Play className="h-5 w-5" aria-hidden /> ฝึกเฉพาะบทนี้
              </Link>
            </Button>
          )}
        </div>
      </section>
      {qs.length > 0 && (
        <ul className="flex flex-col gap-3">
          {qs.map((q) => (
            <QuestionRow
              key={q.id}
              q={q}
              attempt={progress[q.id]}
              bookmarked={bookmarks.has(q.id)}
              onToggleBookmark={() => toggle(q.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
