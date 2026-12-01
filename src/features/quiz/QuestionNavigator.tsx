import { Flag } from 'lucide-react';
import { cn } from '@/lib/utils';

export type NavState = 'correct' | 'incorrect' | 'answered' | 'unanswered';

export function QuestionNavigator({
  count,
  current,
  stateOf,
  flagged,
  onJump,
  labelOf,
}: {
  count: number;
  current: number;
  stateOf: (i: number) => NavState;
  flagged?: (i: number) => boolean;
  onJump: (i: number) => void;
  labelOf: (i: number) => string;
}) {
  return (
    <div>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2" aria-label="ไปยังข้อ">
        {Array.from({ length: count }, (_, i) => {
          const s = stateOf(i);
          const isCur = i === current;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={isCur ? 'step' : undefined}
                aria-label={`ข้อ ${i + 1} ${labelOf(i)}${flagged?.(i) ? ' (ปักธง)' : ''}`}
                className={cn(
                  'relative flex h-11 w-full items-center justify-center rounded-xl border text-[15px] font-semibold transition-colors',
                  s === 'correct' && 'border-success/40 bg-success-soft text-success',
                  s === 'incorrect' && 'border-error/40 bg-error-soft text-error',
                  s === 'answered' && 'border-primary/40 bg-primary-soft text-primary',
                  s === 'unanswered' && 'border-border bg-surface hover:bg-surface-2',
                  isCur && 'border-primary bg-primary text-primary-fg',
                )}
              >
                {i + 1}
                {flagged?.(i) && <Flag className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-warning text-warning" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function NavigatorLegend({ mode }: { mode: 'practice' | 'exam' }) {
  const items =
    mode === 'practice'
      ? [
          ['bg-success-soft border-success/40', 'ตอบแล้ว (ถูก)'],
          ['bg-error-soft border-error/40', 'ตอบแล้ว (ผิด)'],
          ['bg-primary border-primary', 'กำลังทำ'],
          ['bg-surface border-border', 'ยังไม่ตอบ'],
        ]
      : [
          ['bg-primary-soft border-primary/40', 'ตอบแล้ว'],
          ['bg-primary border-primary', 'กำลังทำ'],
          ['bg-surface border-border', 'ยังไม่ตอบ'],
        ];
  return (
    <ul className="mt-4 flex flex-col gap-1.5 text-sm text-muted">
      {items.map(([cls, label]) => (
        <li key={label} className="flex items-center gap-2">
          <span className={cn('h-4 w-4 rounded border', cls)} aria-hidden />
          {label}
        </li>
      ))}
      {mode === 'exam' && (
        <li className="flex items-center gap-2">
          <Flag className="h-4 w-4 fill-warning text-warning" aria-hidden /> ปักธงไว้ทบทวน
        </li>
      )}
    </ul>
  );
}
