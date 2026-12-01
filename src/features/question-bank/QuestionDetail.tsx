import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Eye, FileQuestion } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { chapterById } from '@/data/documents';
import { questionById, questionsOf } from '@/data/questions';
import { CHOICE_IDS, answerKey, type ChoiceId } from '@/data/schema';
import { useBookmarks, useProgress } from '@/hooks/useAppData';
import { ChoiceList } from '../quiz/ChoiceList';
import { ExplanationPanel } from '../quiz/ExplanationPanel';

export function QuestionDetail() {
  const { id } = useParams();
  const found = id ? questionById(id) : undefined;
  const questions = questionsOf(found?.bank ?? 'main');
  const idx = questions.findIndex((q) => q.id === id);
  const q = questions[idx];
  const { bookmarks, toggle } = useBookmarks();
  const { progress, record } = useProgress();
  const [selected, setSelected] = useState<ChoiceId | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [checkedFor, setCheckedFor] = useState<string | null>(null);

  if (!q) {
    return (
      <EmptyState icon={FileQuestion} title="ไม่พบคำถามนี้">
        <Button asChild className="mt-4">
          <Link to="/questions">กลับไปยังคลังข้อสอบ</Link>
        </Button>
      </EmptyState>
    );
  }
  if (checkedFor && checkedFor !== q.id) {
    setCheckedFor(null);
    setSelected(null);
    setRevealed(false);
  }

  const ch = chapterById(q.chapterId);
  const order = [...CHOICE_IDS];
  const prev = questions[idx - 1];
  const next = questions[idx + 1];
  const attempt = progress[q.id];

  const check = () => {
    if (!selected) return;
    record(q, selected);
    setCheckedFor(q.id);
    setRevealed(true);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        to={q.bank === 'extra' ? '/questions?bank=extra' : '/questions'}
        className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl text-[15px] font-medium text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> คลังข้อสอบ
      </Link>
      <article className="card p-5 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">
            Ch {ch?.number} · {ch?.title}
          </Badge>
          <Badge>{q.topic}</Badge>
          {attempt && (
            <Badge tone={attempt.lastCorrect ? 'success' : 'error'}>
              {attempt.lastCorrect ? 'ตอบถูกล่าสุด' : 'ตอบผิดล่าสุด'}
            </Badge>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <h2 className="text-2xl font-bold">
            {q.bank === 'extra' ? 'ชุดเพิ่มเติม' : q.number <= 80 ? 'ข้อสอบต้นฉบับ' : 'ข้อเพิ่มเติม'}ข้อ {q.number}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => toggle(q.id)}
            aria-pressed={bookmarks.has(q.id)}
            aria-label={bookmarks.has(q.id) ? 'เลิกบันทึกข้อนี้' : 'บันทึกข้อนี้'}
          >
            {bookmarks.has(q.id) ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
          </Button>
        </div>
        <h1 className="mt-4 text-[22px] font-bold leading-[1.6] md:text-2xl">{q.text}</h1>
        <div className="mt-6">
          <ChoiceList
            question={q}
            order={order}
            selected={selected}
            onSelect={(c) => !revealed && setSelected(c)}
            reveal={revealed}
            correctId={answerKey(q)}
            disabled={revealed}
          />
        </div>
        {!revealed && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={check} disabled={!selected}>
              ตรวจคำตอบ
            </Button>
            <Button variant="secondary" onClick={() => setRevealed(true)}>
              <Eye className="h-5 w-5" aria-hidden /> ดูเฉลยทันที
            </Button>
          </div>
        )}
        {revealed && (
          <div className="mt-8 border-t border-border pt-6">
            <ExplanationPanel question={q} order={order} selected={checkedFor ? selected : null} />
          </div>
        )}
      </article>
      <nav className="flex justify-between gap-3" aria-label="นำทางระหว่างข้อ">
        {prev ? (
          <Button asChild variant="secondary">
            <Link to={`/questions/${prev.id}`}>
              <ArrowLeft className="h-5 w-5" aria-hidden /> ข้อ {prev.number}
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button asChild variant="secondary">
            <Link to={`/questions/${next.id}`}>
              ข้อ {next.number} <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
