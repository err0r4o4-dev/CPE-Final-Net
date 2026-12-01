import { ChevronDown, RotateCcw, Trophy } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress';
import { chapterById } from '@/data/documents';
import { questionById } from '@/data/questions';
import { useHistory } from '@/hooks/useAppData';
import { isCorrect } from '@/lib/quiz';
import { cn, formatDate } from '@/lib/utils';
import { ChoiceList, displayLabel } from '../quiz/ChoiceList';
import { ExplanationPanel } from '../quiz/ExplanationPanel';
import { answerKey } from '@/data/schema';

type Filter = 'all' | 'incorrect' | 'unanswered' | 'correct';

export function ExamResults() {
  const { id } = useParams();
  const { history } = useHistory();
  const result = history.find((h) => h.id === id);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>(null);

  if (!result) {
    return (
      <EmptyState icon={Trophy} title="ไม่พบผลการสอบนี้">
        <p>ผลการสอบถูกเก็บในเบราว์เซอร์นี้เท่านั้น อาจถูกลบเมื่อรีเซ็ตความคืบหน้า</p>
        <Button asChild className="mt-4">
          <Link to="/history">ดูประวัติการสอบ</Link>
        </Button>
      </EmptyState>
    );
  }

  const rows = result.items
    .map((it, idx) => {
      const q = questionById(it.questionId)!;
      const a = result.answers[q.id];
      const state: Exclude<Filter, 'all'> = !a ? 'unanswered' : isCorrect(q, a) ? 'correct' : 'incorrect';
      return { it, idx, q, a, state };
    })
    .filter((r) => filter === 'all' || r.state === filter);

  const stats = [
    { label: 'ถูก', value: result.correct, cls: 'text-success' },
    { label: 'ผิด', value: result.incorrect, cls: 'text-error' },
    { label: 'ไม่ตอบ', value: result.unanswered, cls: 'text-muted' },
  ];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="page-title">ผลการสอบ</h1>
        <p className="mt-1 text-muted">
          ส่งเมื่อ {formatDate(result.finishedAt)}
          {result.autoSubmitted && ' · ส่งอัตโนมัติเมื่อหมดเวลา'}
        </p>
      </div>

      <div className="card grid gap-6 p-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="text-center md:pr-8">
          <div className="text-5xl font-bold tabular-nums" data-testid="score">
            {result.correct}/{result.total}
          </div>
          <div className="mt-1 text-xl font-semibold text-primary">{result.percent}%</div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-surface-2 p-4 text-center">
              <div className={cn('text-3xl font-bold tabular-nums', s.cls)}>{s.value}</div>
              <div className="text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <section className="card p-6">
        <h2 className="text-xl font-bold">ผลวิเคราะห์รายบท</h2>
        <ul className="mt-4 flex flex-col gap-4">
          {Object.entries(result.byChapter).map(([chId, v]) => {
            const ch = chapterById(chId);
            const pct = v.total ? Math.round((v.correct / v.total) * 100) : 0;
            return (
              <li key={chId}>
                <div className="flex justify-between text-[15px]">
                  <span>
                    <span className="font-semibold">Ch {ch?.number}</span> {ch?.title}
                  </span>
                  <span className="tabular-nums text-muted">
                    {v.correct}/{v.total} ({pct}%)
                  </span>
                </div>
                <ProgressBar
                  className="mt-2"
                  value={pct}
                  label={`คะแนนบท ${ch?.number}`}
                  tone={pct >= 60 ? 'success' : 'primary'}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">เฉลยทุกข้อ</h2>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="กรองเฉลย">
            {(
              [
                ['all', 'ทั้งหมด'],
                ['incorrect', 'ตอบผิด'],
                ['unanswered', 'ไม่ตอบ'],
                ['correct', 'ตอบถูก'],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                role="radio"
                aria-checked={filter === v}
                onClick={() => setFilter(v)}
                className={cn(
                  'min-h-[44px] rounded-xl border px-3 text-[15px]',
                  filter === v ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface',
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        {rows.map(({ it, idx, q, a, state }) => {
          const expanded = open === q.id;
          return (
            <article key={q.id} className="card p-5">
              <button
                type="button"
                className="flex w-full items-start gap-3 text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : q.id)}
              >
                <Badge tone={state === 'correct' ? 'success' : state === 'incorrect' ? 'error' : 'neutral'}>
                  {state === 'correct' ? 'ถูก' : state === 'incorrect' ? 'ผิด' : 'ไม่ตอบ'}
                </Badge>
                <span className="flex-1">
                  <span className="font-semibold">ข้อ {idx + 1}</span>{' '}
                  <span className="text-sm text-muted">(ต้นฉบับข้อ {q.number})</span>
                  <span className="mt-1 block">{q.text}</span>
                  <span className="mt-1 block text-sm text-muted">
                    คุณตอบ: {a ? displayLabel(it.choiceOrder, a) : '—'} · เฉลย: {displayLabel(it.choiceOrder, answerKey(q))}
                  </span>
                </span>
                <ChevronDown className={cn('mt-1 h-5 w-5 shrink-0 transition-transform', expanded && 'rotate-180')} aria-hidden />
              </button>
              {expanded && (
                <div className="mt-5 flex flex-col gap-6 border-t border-border pt-5">
                  <ChoiceList
                    question={q}
                    order={it.choiceOrder}
                    selected={a ?? null}
                    onSelect={() => {}}
                    reveal
                    correctId={answerKey(q)}
                    disabled
                  />
                  <ExplanationPanel question={q} order={it.choiceOrder} selected={a ?? null} showResult={false} />
                </div>
              )}
            </article>
          );
        })}
      </section>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/exam/setup">
            <RotateCcw className="h-5 w-5" aria-hidden /> สอบอีกครั้ง
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/review">ทบทวนข้อที่ผิด</Link>
        </Button>
      </div>
    </div>
  );
}
