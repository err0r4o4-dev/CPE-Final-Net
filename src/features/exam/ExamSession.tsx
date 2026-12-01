import { AlertTriangle, ArrowLeft, ArrowRight, Clock, Flag, Send, Timer } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress';
import { questionById } from '@/data/questions';
import { useStoredState } from '@/hooks/useStoredState';
import { formatDuration } from '@/lib/quiz';
import { ExamSessionSchema, STORAGE_KEYS, type ExamSession as ES } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { ChoiceList } from '../quiz/ChoiceList';
import { NavigatorLegend, QuestionNavigator } from '../quiz/QuestionNavigator';
import { finalizeExam } from './finalize';

const NULL_SESSION = null as ES | null;
const WARN_SECONDS = 5 * 60;

export function ExamSession() {
  const [session, setSession] = useStoredState(STORAGE_KEYS.exam, ExamSessionSchema.nullable(), NULL_SESSION);
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const submittingRef = useRef(false);

  const submit = useCallback(
    (auto: boolean) => {
      if (!session || submittingRef.current || session.submitted) return;
      submittingRef.current = true;
      const result = finalizeExam(session, auto);
      navigate(`/exam/results/${result.id}`, { replace: true });
    },
    [session, navigate],
  );

  // Timer tick + auto-submit (deadline is absolute, so it survives refresh).
  useEffect(() => {
    if (!session?.deadline) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [session?.deadline]);

  const remaining = session?.deadline ? Math.max(0, Math.round((session.deadline - now) / 1000)) : null;

  useEffect(() => {
    if (remaining === 0) submit(true);
  }, [remaining, submit]);

  if (!session) {
    return (
      <EmptyState icon={Timer} title="ยังไม่มีการสอบที่กำลังดำเนินอยู่">
        <p>เริ่มการจำลองสอบใหม่ได้จากหน้าตั้งค่า</p>
        <Button asChild className="mt-4">
          <Link to="/exam/setup">ตั้งค่าการสอบ</Link>
        </Button>
      </EmptyState>
    );
  }

  const total = session.items.length;
  const item = session.items[session.index]!;
  const question = questionById(item.questionId)!;
  const answered = Object.keys(session.answers).length;
  const unanswered = total - answered;
  const flagged = new Set(session.flagged);
  const isFlagged = flagged.has(question.id);
  const lowTime = remaining !== null && remaining <= WARN_SECONDS;

  const go = (i: number) => i >= 0 && i < total && setSession({ ...session, index: i });
  const choose = (id: (typeof item.choiceOrder)[number]) =>
    setSession({ ...session, answers: { ...session.answers, [question.id]: id } });
  const clear = () => {
    const { [question.id]: _removed, ...rest } = session.answers;
    void _removed;
    setSession({ ...session, answers: rest });
  };
  const toggleFlag = () =>
    setSession({
      ...session,
      flagged: isFlagged ? session.flagged.filter((x) => x !== question.id) : [...session.flagged, question.id],
    });

  const stateOf = (i: number) =>
    session.answers[session.items[i]!.questionId] ? ('answered' as const) : ('unanswered' as const);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] xl:gap-6">
      <section className="card flex min-w-0 flex-col self-start p-4 [overflow-wrap:anywhere] sm:p-6" aria-labelledby="q-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">โหมดจำลองสอบ</Badge>
            <h2 className="text-2xl font-bold">
              ข้อที่ {session.index + 1} จาก {total}
            </h2>
          </div>
          {remaining !== null && (
            <div
              role="timer"
              aria-live={lowTime ? 'assertive' : 'off'}
              aria-label={`เวลาคงเหลือ ${formatDuration(remaining)}`}
              className={cn(
                'flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-lg font-bold tabular-nums',
                lowTime ? 'bg-error-soft text-error' : 'bg-surface-2',
              )}
            >
              <Clock className="h-5 w-5" aria-hidden /> {formatDuration(remaining)}
            </div>
          )}
        </div>

        {lowTime && remaining! > 0 && (
          <p role="alert" className="mt-4 flex items-center gap-2 rounded-xl bg-error-soft px-4 py-3 text-error">
            <AlertTriangle className="h-5 w-5" aria-hidden /> เหลือเวลาไม่ถึง 5 นาที ระบบจะส่งข้อสอบอัตโนมัติเมื่อหมดเวลา
          </p>
        )}

        <h1 id="q-title" className="mt-6 text-[22px] font-bold leading-[1.6] md:text-2xl">
          {question.text}
        </h1>

        <div className="mt-6">
          <ChoiceList
            question={question}
            order={item.choiceOrder}
            selected={session.answers[question.id] ?? null}
            onSelect={choose}
            reveal={false}
            correctId={null}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant={isFlagged ? 'soft' : 'secondary'} onClick={toggleFlag} aria-pressed={isFlagged}>
            <Flag className={cn('h-4 w-4', isFlagged && 'fill-warning text-warning')} aria-hidden />
            {isFlagged ? 'เลิกปักธง' : 'ปักธงไว้ทบทวน'}
          </Button>
          {session.answers[question.id] && (
            <Button variant="ghost" onClick={clear}>
              ล้างคำตอบ
            </Button>
          )}
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 mt-8 flex flex-wrap items-center gap-2 border-t border-border bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:px-0 sm:pb-0 sm:pt-6">
          <Button
            variant="secondary"
            onClick={() => go(session.index - 1)}
            disabled={session.index === 0}
            className="flex-1 md:flex-none"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden /> ก่อนหน้า
          </Button>
          <div className="hidden flex-1 md:block" />
          {session.index < total - 1 ? (
            <Button onClick={() => go(session.index + 1)} className="flex-1 md:flex-none">
              ถัดไป <ArrowRight className="h-5 w-5" aria-hidden />
            </Button>
          ) : (
            <Button onClick={() => setConfirmOpen(true)} className="flex-1 md:flex-none">
              <Send className="h-5 w-5" aria-hidden /> ส่งข้อสอบ
            </Button>
          )}
        </div>
      </section>

      <aside aria-label="สถานะการสอบ">
        <div className="card p-4 lg:sticky lg:top-[calc(var(--app-header-height)+1rem)] lg:max-h-[calc(100dvh-var(--app-header-height)-2rem)] lg:overflow-y-auto">
          <div className="text-[15px] font-bold">
            ตอบแล้ว {answered} / {total}
          </div>
          <ProgressBar className="mt-3" value={(answered / total) * 100} label="จำนวนข้อที่ตอบแล้ว" />
          <hr className="my-4 border-border" />
          <QuestionNavigator
            count={total}
            current={session.index}
            stateOf={stateOf}
            flagged={(i) => flagged.has(session.items[i]!.questionId)}
            onJump={go}
            labelOf={(i) => (stateOf(i) === 'answered' ? 'ตอบแล้ว' : 'ยังไม่ตอบ')}
          />
          <NavigatorLegend mode="exam" />
          <Button className="mt-4 w-full" onClick={() => setConfirmOpen(true)}>
            <Send className="h-5 w-5" aria-hidden /> ส่งข้อสอบ
          </Button>
        </div>
      </aside>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent
          title="ยืนยันการส่งข้อสอบ"
          description={
            unanswered > 0
              ? `ยังมี ${unanswered} ข้อที่ยังไม่ได้ตอบ${flagged.size ? ` และ ${flagged.size} ข้อที่ปักธงไว้` : ''} ข้อที่ไม่ตอบจะนับเป็นไม่ได้คะแนน`
              : `ตอบครบ ${total} ข้อแล้ว${flagged.size ? ` (ปักธงไว้ ${flagged.size} ข้อ)` : ''} เมื่อส่งแล้วจะแก้ไขคำตอบไม่ได้`
          }
        >
          {unanswered > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {session.items.map((it, i) =>
                session.answers[it.questionId] ? null : (
                  <DialogClose asChild key={it.questionId}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      className="h-11 min-w-[44px] rounded-xl border border-border px-2 font-semibold hover:bg-surface-2"
                      aria-label={`ไปยังข้อ ${i + 1} ที่ยังไม่ตอบ`}
                    >
                      {i + 1}
                    </button>
                  </DialogClose>
                ),
              )}
            </div>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button variant="secondary">กลับไปทำต่อ</Button>
            </DialogClose>
            <Button onClick={() => submit(false)}>ยืนยันส่งข้อสอบ</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
