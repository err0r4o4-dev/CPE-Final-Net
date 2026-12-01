import { ArrowRight, Bookmark, CheckCircle2, ListChecks, PencilLine, RotateCcw, Target, Timer, Trophy, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress';
import { chapters } from '@/data/documents';
import { questions } from '@/data/questions';
import { useBookmarks, useHistory, useProgress } from '@/hooks/useAppData';
import { useStoredState } from '@/hooks/useStoredState';
import { computeStats } from '@/lib/progress';
import { ExamSessionSchema, PracticeSessionSchema, STORAGE_KEYS, type ExamSession, type PracticeSession } from '@/lib/storage';
import { formatDate } from '@/lib/utils';

const NP = null as PracticeSession | null;
const NE = null as ExamSession | null;

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Target; label: string; value: string; hint?: string }) {
  return (
    <div className="card min-w-0 p-3 sm:p-5">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Icon className="h-4 w-4 shrink-0" aria-hidden /> {label}
      </div>
      <div className="mt-2 text-3xl font-bold tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-sm text-muted">{hint}</div>}
    </div>
  );
}

export function Dashboard() {
  const { progress } = useProgress();
  const { bookmarks } = useBookmarks();
  const { history } = useHistory();
  const [practice] = useStoredState(STORAGE_KEYS.practice, PracticeSessionSchema.nullable(), NP);
  const [exam] = useStoredState(STORAGE_KEYS.exam, ExamSessionSchema.nullable(), NE);
  const stats = useMemo(() => computeStats(questions, progress), [progress]);
  const latest = history[0];

  const perChapter = chapters
    .map((c) => {
      const qs = questions.filter((q) => q.chapterId === c.id);
      return { c, s: computeStats(qs, progress) };
    })
    .filter((x) => x.s.total > 0);

  const review = questions.filter((q) => progress[q.id] && !progress[q.id]!.lastCorrect).slice(0, 5);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">ภาพรวมการเตรียมสอบ</h1>
          <p className="mt-2 text-muted">ข้อสอบปลายภาค CPE330 ต้นฉบับ {questions.length} ข้อ พร้อมเฉลยและแหล่งอ้างอิง</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto [&>*]:flex-auto sm:[&>*]:flex-none">
          <Button asChild variant="secondary">
            <Link to={practice ? '/practice/session' : '/practice/setup'}>
              <PencilLine className="h-5 w-5" aria-hidden /> {practice ? 'ฝึกต่อจากเดิม' : 'เริ่มฝึก'}
            </Link>
          </Button>
          <Button asChild>
            <Link to={exam ? '/exam/session' : '/exam/setup'}>
              <Timer className="h-5 w-5" aria-hidden /> {exam ? 'กลับไปทำข้อสอบ' : 'เริ่มจำลองสอบ'}
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        <Stat icon={ListChecks} label="ข้อสอบทั้งหมด" value={String(stats.total)} />
        <Stat
          icon={CheckCircle2}
          label="ทำแล้ว"
          value={`${stats.answered}`}
          hint={`ถูก ${stats.correct} + ผิด ${stats.incorrect} · ${stats.completion}%`}
        />
        <Stat icon={Target} label="ตอบถูก" value={`${stats.correct}`} hint="จากคำตอบล่าสุด" />
        <Stat icon={XCircle} label="ตอบผิด" value={`${stats.incorrect}`} hint="จากคำตอบล่าสุด" />
        <Stat icon={Trophy} label="Accuracy" value={stats.answered ? `${stats.accuracy}%` : '—'} hint="จากคำตอบล่าสุด" />
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_clamp(19rem,26vw,28rem)]">
        <section className="card min-w-0 p-4 sm:p-6">
          <h2 className="text-xl font-bold">ความคืบหน้ารายบท</h2>
          <ul className="mt-5 flex flex-col gap-5">
            {perChapter.map(({ c, s }) => (
              <li key={c.id}>
                <Link to={`/chapters/${c.id}`} className="block rounded-xl">
                  <div className="flex items-baseline justify-between gap-3 text-[15px]">
                    <span>
                      <span className="font-semibold">Ch {c.number}</span> · {c.title}
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">
                      {s.answered}/{s.total} · {s.answered ? `${s.accuracy}%` : '—'}
                    </span>
                  </div>
                  <ProgressBar className="mt-2" value={s.completion} label={`ความคืบหน้าบท ${c.number}`} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-5">
          <section className="card p-4 sm:p-6">
            <h2 className="text-xl font-bold">ผลการสอบล่าสุด</h2>
            {latest ? (
              <Link to={`/exam/results/${latest.id}`} className="mt-4 block rounded-xl bg-surface-2 p-4 hover:bg-primary-soft">
                <div className="text-3xl font-bold tabular-nums">
                  {latest.correct}/{latest.total} <span className="text-lg text-primary">({latest.percent}%)</span>
                </div>
                <div className="mt-1 text-sm text-muted">{formatDate(latest.finishedAt)}</div>
              </Link>
            ) : (
              <p className="mt-3 text-muted">ยังไม่มีประวัติการสอบ</p>
            )}
          </section>

          <section className="card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">ข้อที่ควรทบทวน</h2>
              <span className="text-sm text-muted">{stats.needsReview} ข้อ</span>
            </div>
            {review.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {review.map((q) => (
                  <li key={q.id}>
                    <Link
                      to={`/questions/${q.id}`}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-[15px] hover:bg-surface-2"
                    >
                      <RotateCcw className="h-4 w-4 shrink-0 text-error" aria-hidden />
                      <span className="[overflow-wrap:anywhere]">
                        ข้อ {q.number}: {q.text}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted">ยังไม่มีข้อที่ตอบผิด</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="soft">
                <Link to="/review">
                  ทบทวนทั้งหมด <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/bookmarks">
                  <Bookmark className="h-4 w-4" aria-hidden /> {bookmarks.size} ข้อที่บันทึก
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
