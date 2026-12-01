import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  PanelRightClose,
  PanelRightOpen,
  PencilLine,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress';
import { chapterById } from '@/data/documents';
import { questionById } from '@/data/questions';
import { answerKey, type ChoiceId } from '@/data/schema';
import { useBookmarks, useProgress } from '@/hooks/useAppData';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useStoredState } from '@/hooks/useStoredState';
import { isCorrect } from '@/lib/quiz';
import { PracticeSessionSchema, STORAGE_KEYS, writeJSON, type PracticeSession as PS } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { ChoiceList } from '../quiz/ChoiceList';
import { ExplanationPanel } from '../quiz/ExplanationPanel';
import { NavigatorLegend, QuestionNavigator } from '../quiz/QuestionNavigator';

const NULL_SESSION = null as PS | null;
const PANEL_KEY = 'cpe330.ui.contextPanel';

export function PracticeSession() {
  const [session, setSession] = useStoredState(STORAGE_KEYS.practice, PracticeSessionSchema.nullable(), NULL_SESSION);
  const { record } = useProgress();
  const { bookmarks, toggle } = useBookmarks();
  const navigate = useNavigate();
  const wide = useMediaQuery('(min-width: 1280px)');
  const [navOpen, setNavOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(() => {
    try {
      return localStorage.getItem(PANEL_KEY) !== 'closed';
    } catch {
      return true;
    }
  });

  const item = session?.items[session.index];
  const question = item ? questionById(item.questionId) : undefined;
  const submitted = question && session ? session.answers[question.id] : undefined;
  const selected = submitted ?? (question ? session?.draftAnswers?.[question.id] : undefined) ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(PANEL_KEY, panelOpen ? 'open' : 'closed');
    } catch {
      /* ignore */
    }
  }, [panelOpen]);

  const answeredCount = useMemo(() => (session ? Object.keys(session.answers).length : 0), [session]);

  if (!session || !question || !item) {
    return (
      <EmptyState icon={PencilLine} title="ยังไม่มีชุดฝึกที่กำลังทำ">
        <p>เริ่มชุดฝึกใหม่เพื่อทำข้อสอบทีละข้อพร้อมเฉลย</p>
        <Button asChild className="mt-4">
          <Link to="/practice/setup">ตั้งค่าการฝึก</Link>
        </Button>
      </EmptyState>
    );
  }

  const total = session.items.length;
  const chapter = chapterById(question.chapterId);
  const isBookmarked = bookmarks.has(question.id);

  const go = (i: number) => {
    if (i < 0 || i >= total) return;
    setSession({ ...session, index: i });
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  };

  const choose = (id: ChoiceId) => {
    if (submitted) return;
    setSession({ ...session, draftAnswers: { ...session.draftAnswers, [question.id]: id } });
  };

  const submit = () => {
    if (!selected || submitted) return;
    const draftAnswers = { ...session.draftAnswers };
    delete draftAnswers[question.id];
    record(question, selected);
    setSession({ ...session, draftAnswers, answers: { ...session.answers, [question.id]: selected } });
  };

  const finish = () => {
    writeJSON(STORAGE_KEYS.practice, null);
    navigate('/history');
  };

  const stateOf = (i: number) => {
    const qid = session.items[i]!.questionId;
    const a = session.answers[qid];
    if (!a) return 'unanswered' as const;
    return isCorrect(questionById(qid)!, a) ? ('correct' as const) : ('incorrect' as const);
  };

  const navigator = (
    <>
      <QuestionNavigator
        count={total}
        current={session.index}
        stateOf={stateOf}
        onJump={go}
        labelOf={(i) => ({ correct: 'ตอบถูก', incorrect: 'ตอบผิด', answered: 'ตอบแล้ว', unanswered: 'ยังไม่ตอบ' })[stateOf(i)]}
      />
      <NavigatorLegend mode="practice" />
    </>
  );

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 xl:gap-5',
        panelOpen ? 'xl:grid-cols-[18rem_minmax(0,1fr)_clamp(18rem,21vw,26rem)]' : 'xl:grid-cols-[18rem_minmax(0,1fr)]',
      )}
    >
      {/* Left: progress + navigator */}
      <aside className="hidden xl:block">
        <div className="card sticky top-[calc(var(--app-header-height)+1rem)] max-h-[calc(100dvh-var(--app-header-height)-2rem)] overflow-y-auto p-4">
          <div className="text-[15px] font-bold">
            ความคืบหน้า <span className="font-normal text-muted">(ทั้งหมด {total} ข้อ)</span>
          </div>
          <ProgressBar className="mt-3" value={(answeredCount / total) * 100} label="ความคืบหน้าชุดฝึก" tone="success" />
          <div className="mt-2 text-sm text-muted">
            {answeredCount} / {total} ข้อ ({Math.round((answeredCount / total) * 100)}%)
          </div>
          <hr className="my-4 border-border" />
          <div className="mb-3 text-[15px] font-bold">ไปยังข้อที่</div>
          {navigator}
        </div>
      </aside>

      {/* Main question */}
      <section className="card flex min-w-0 flex-col self-start p-4 [overflow-wrap:anywhere] sm:p-6" aria-labelledby="q-title">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">
            CHAPTER {chapter?.number} · {chapter?.title.toUpperCase()}
          </Badge>
          <Badge>{question.topic}</Badge>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <h2 className="text-2xl font-bold">
            ข้อที่ {session.index + 1} จาก {total}
          </h2>
          <div className="flex items-center gap-1">
            <Badge>ข้อสอบต้นฉบับข้อ {question.number}</Badge>
            <Button
              variant="ghost"
              size="icon"
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'เลิกบันทึกข้อนี้' : 'บันทึกข้อนี้'}
              onClick={() => toggle(question.id)}
            >
              {isBookmarked ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hidden xl:inline-flex"
              aria-label={panelOpen ? 'ซ่อนแผงเฉลย' : 'แสดงแผงเฉลย'}
              onClick={() => setPanelOpen((v) => !v)}
            >
              {panelOpen ? <PanelRightClose className="h-5 w-5" /> : <PanelRightOpen className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile/tablet collapsible navigator */}
        <div className="mt-4 xl:hidden">
          <button
            type="button"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-border px-3 text-[15px] font-semibold"
          >
            <span>
              ไปยังข้อที่ · ตอบแล้ว {answeredCount}/{total}
            </span>
            <ChevronDown className={cn('h-5 w-5 transition-transform', navOpen && 'rotate-180')} aria-hidden />
          </button>
          {navOpen && <div className="mt-3">{navigator}</div>}
        </div>

        <h1 id="q-title" className="mt-6 text-[22px] font-bold leading-[1.6] md:text-2xl">
          {question.text}
        </h1>

        <div className="mt-6">
          <ChoiceList
            question={question}
            order={item.choiceOrder}
            selected={selected}
            onSelect={choose}
            reveal={!!submitted}
            correctId={answerKey(question)}
            disabled={!!submitted}
          />
        </div>

        {!submitted && (
          <Button size="lg" className="mt-6 self-start" onClick={submit} disabled={!selected}>
            ตรวจคำตอบ
          </Button>
        )}

        {submitted && !(wide && panelOpen) && (
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="mb-4 text-xl font-bold">เฉลยและหลักการ</h2>
            <ExplanationPanel question={question} order={item.choiceOrder} selected={submitted} />
          </div>
        )}

        <div className="sticky bottom-0 z-20 -mx-4 mt-8 flex flex-wrap items-center gap-2 border-t border-border bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:px-0 sm:pb-0 sm:pt-6">
          <Button
            variant="secondary"
            onClick={() => go(session.index - 1)}
            disabled={session.index === 0}
            className="flex-1 px-2 sm:flex-none sm:px-4"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden /> ข้อก่อนหน้า
          </Button>
          <div className="hidden flex-1 sm:block" />
          {session.index < total - 1 ? (
            <Button onClick={() => go(session.index + 1)} className="flex-1 px-2 sm:flex-none sm:px-4">
              ข้อถัดไป <ArrowRight className="h-5 w-5" aria-hidden />
            </Button>
          ) : (
            <Button onClick={finish} className="flex-1 md:flex-none">
              จบชุดฝึก
            </Button>
          )}
        </div>
      </section>

      {/* Right context panel */}
      {wide && panelOpen && (
        <aside aria-label="เฉลยและหลักการ" className="min-w-0 [overflow-wrap:anywhere]">
          <div className="card sticky top-[calc(var(--app-header-height)+1rem)] max-h-[calc(100dvh-var(--app-header-height)-2rem)] overflow-y-auto p-5">
            <h2 className="mb-4 text-xl font-bold">เฉลยและหลักการ</h2>
            {submitted ? (
              <ExplanationPanel question={question} order={item.choiceOrder} selected={submitted} />
            ) : (
              <p className="text-muted">เลือกคำตอบแล้วกด "ตรวจคำตอบ" เพื่อดูเฉลย คำอธิบาย และแหล่งอ้างอิง</p>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
