import { Search, SearchX } from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/ui/empty-state';
import { chapters } from '@/data/documents';
import { questions } from '@/data/questions';
import { useBookmarks, useProgress } from '@/hooks/useAppData';
import { QuestionRow } from './QuestionRow';

const selectCls = 'h-11 w-full min-w-0 rounded-xl border border-border bg-surface px-3 text-[15px]';

export function QuestionBank() {
  const [params, setParams] = useSearchParams();
  const { progress } = useProgress();
  const { bookmarks, toggle } = useBookmarks();
  const qText = params.get('q') ?? '';
  const chapter = params.get('chapter') ?? '';
  const state = params.get('state') ?? '';
  const verification = params.get('verify') ?? '';

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = qText.trim().toLowerCase();
    return questions.filter((q) => {
      if (chapter && q.chapterId !== chapter) return false;
      if (verification && q.status !== verification) return false;
      const p = progress[q.id];
      if (state === 'unanswered' && p) return false;
      if (state === 'correct' && !(p && p.lastCorrect)) return false;
      if (state === 'incorrect' && !(p && !p.lastCorrect)) return false;
      if (state === 'bookmarked' && !bookmarks.has(q.id)) return false;
      if (!needle) return true;
      const hay = [String(q.number), q.text, q.topic, q.keyConcept, ...q.choices.map((c) => c.text)].join(' ').toLowerCase();
      return hay.includes(needle);
    });
  }, [qText, chapter, state, verification, progress, bookmarks]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">คลังข้อสอบ</h1>
        <p className="mt-2 text-muted">ข้อสอบต้นฉบับทั้ง {questions.length} ข้อ เรียงตามหมายเลขเดิม</p>
      </div>
      <div className="card grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <label className="relative">
          <span className="sr-only">ค้นหาคำถาม</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={qText}
            onChange={(e) => setParam('q', e.target.value)}
            placeholder="ค้นหาคำถาม คำสำคัญ หรือหมายเลขข้อ"
            className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3"
          />
        </label>
        <select
          aria-label="กรองตามบท"
          value={chapter}
          onChange={(e) => setParam('chapter', e.target.value)}
          className={selectCls}
        >
          <option value="">ทุกบท</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              Ch {c.number} · {c.title}
            </option>
          ))}
        </select>
        <select
          aria-label="กรองตามสถานะการทำ"
          value={state}
          onChange={(e) => setParam('state', e.target.value)}
          className={selectCls}
        >
          <option value="">ทุกสถานะ</option>
          <option value="unanswered">ยังไม่เคยทำ</option>
          <option value="correct">ตอบถูกล่าสุด</option>
          <option value="incorrect">ตอบผิดล่าสุด</option>
          <option value="bookmarked">บันทึกไว้</option>
        </select>
        <select
          aria-label="กรองตามสถานะการตรวจสอบ"
          value={verification}
          onChange={(e) => setParam('verify', e.target.value)}
          className={selectCls}
        >
          <option value="">ทุกการตรวจสอบ</option>
          <option value="verified">ตรวจสอบแล้ว</option>
          <option value="verified_with_note">มีหมายเหตุ</option>
          <option value="needs_review">ต้องตรวจสอบเพิ่ม</option>
        </select>
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        พบ {filtered.length} ข้อ
      </p>
      {filtered.length ? (
        <ul className="flex flex-col gap-3">
          {filtered.map((q) => (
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
        <EmptyState icon={SearchX} title="ไม่พบคำถามที่ตรงเงื่อนไข" />
      )}
    </div>
  );
}
