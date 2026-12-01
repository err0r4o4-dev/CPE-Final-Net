import { Bookmark, CircleCheck, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
// Review lists cover both sets: answers/bookmarks made in the extra set must be reviewable too.
import { allQuestions as questions } from '@/data/questions';
import { useBookmarks, useProgress } from '@/hooks/useAppData';
import { DEFAULT_CONFIG, buildSessionItems, type QuizConfig } from '@/lib/quiz';
import { STORAGE_KEYS, newId, writeJSON } from '@/lib/storage';
import type { Question } from '@/data/schema';
import { QuestionRow } from '../question-bank/QuestionRow';

function useStartPractice() {
  const navigate = useNavigate();
  return (qs: Question[], filter: QuizConfig['filter']) => {
    const config: QuizConfig = { ...DEFAULT_CONFIG, count: 'all', filter };
    writeJSON(STORAGE_KEYS.practice, {
      id: newId(),
      config,
      items: buildSessionItems(qs, config, Date.now() >>> 0),
      index: 0,
      answers: {},
      startedAt: Date.now(),
    });
    navigate('/practice/session');
  };
}

export function ReviewPage() {
  const { progress } = useProgress();
  const { bookmarks, toggle } = useBookmarks();
  const start = useStartPractice();
  const wrong = questions.filter((q) => progress[q.id] && !progress[q.id]!.lastCorrect);
  const unanswered = questions.filter((q) => !progress[q.id]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="page-title">ทบทวนข้อผิด</h1>
          <p className="mt-2 text-muted">
            ข้อที่คำตอบล่าสุดยังไม่ถูกต้อง ({wrong.length} ข้อ) · ยังไม่เคยทำ {unanswered.length} ข้อ
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => start(wrong, 'incorrect')} disabled={!wrong.length}>
            <Play className="h-5 w-5" aria-hidden /> ฝึกซ้ำข้อที่ผิด
          </Button>
          <Button variant="secondary" onClick={() => start(unanswered, 'unanswered')} disabled={!unanswered.length}>
            ทำข้อที่ยังไม่ตอบ
          </Button>
        </div>
      </div>
      {wrong.length ? (
        <ul className="flex flex-col gap-3">
          {wrong.map((q) => (
            <QuestionRow
              key={q.id}
              q={q}
              attempt={progress[q.id]}
              bookmarked={bookmarks.has(q.id)}
              onToggleBookmark={() => toggle(q.id)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState icon={CircleCheck} title="ไม่มีข้อที่ต้องทบทวน">
          <p>ข้อที่ตอบผิดจากการฝึกหรือการสอบจะแสดงที่นี่</p>
        </EmptyState>
      )}
    </div>
  );
}

export function BookmarksPage() {
  const { progress } = useProgress();
  const { bookmarks, toggle } = useBookmarks();
  const start = useStartPractice();
  const list = questions.filter((q) => bookmarks.has(q.id));
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="page-title">ข้อที่บันทึกไว้</h1>
          <p className="mt-2 text-muted">{list.length} ข้อ</p>
        </div>
        <Button onClick={() => start(list, 'bookmarked')} disabled={!list.length}>
          <Play className="h-5 w-5" aria-hidden /> ฝึกเฉพาะข้อที่บันทึก
        </Button>
      </div>
      {list.length ? (
        <ul className="flex flex-col gap-3">
          {list.map((q) => (
            <QuestionRow key={q.id} q={q} attempt={progress[q.id]} bookmarked onToggleBookmark={() => toggle(q.id)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={Bookmark} title="ยังไม่มีข้อที่บันทึกไว้">
          <p>กดไอคอน Bookmark ที่คำถามเพื่อเก็บไว้ทบทวน</p>
        </EmptyState>
      )}
    </div>
  );
}
