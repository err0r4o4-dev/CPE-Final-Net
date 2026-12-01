import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { chapterById } from '@/data/documents';
import type { Question } from '@/data/schema';
import type { Attempt } from '@/lib/storage';
import { VerificationBadge } from '../quiz/StatusBadge';

export function QuestionRow({
  q,
  attempt,
  bookmarked,
  onToggleBookmark,
}: {
  q: Question;
  attempt?: Attempt;
  bookmarked: boolean;
  onToggleBookmark: () => void;
}) {
  const ch = chapterById(q.chapterId);
  return (
    <li className="card flex items-start gap-3 p-4">
      <Link to={`/questions/${q.id}`} className="min-w-0 flex-1 rounded-xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold">ข้อ {q.number}</span>
          <Badge tone="primary">Ch {ch?.number}</Badge>
          <span className="text-sm text-muted">{q.topic}</span>
        </div>
        <p className="mt-1.5">{q.text}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <VerificationBadge status={q.status} />
          {attempt ? (
            attempt.lastCorrect ? (
              <Badge tone="success">ตอบถูกล่าสุด</Badge>
            ) : (
              <Badge tone="error">ตอบผิดล่าสุด</Badge>
            )
          ) : (
            <Badge>ยังไม่เคยทำ</Badge>
          )}
        </div>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleBookmark}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? `เลิกบันทึกข้อ ${q.number}` : `บันทึกข้อ ${q.number}`}
      >
        {bookmarked ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
      </Button>
    </li>
  );
}
