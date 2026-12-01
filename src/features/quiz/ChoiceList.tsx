import { CheckCircle2, XCircle } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import { CHOICE_IDS, CHOICE_LABELS, type ChoiceId, type Question } from '@/data/schema';
import { cn } from '@/lib/utils';

/**
 * Accessible radio group of answer choices.
 * Display labels (ก–จ) follow the *display* position; the underlying choice id
 * stays bound to the original choice, so shuffled order never changes scoring.
 */
export function ChoiceList({
  question,
  order,
  selected,
  onSelect,
  reveal,
  correctId,
  disabled,
}: {
  question: Question;
  order: ChoiceId[];
  selected: ChoiceId | null;
  onSelect: (id: ChoiceId) => void;
  /** Show correct/incorrect styling. */
  reveal: boolean;
  correctId: ChoiceId | null;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const byId = Object.fromEntries(question.choices.map((c) => [c.id, c.text]));
  const focusIndex = Math.max(0, selected ? order.indexOf(selected) : 0);

  const onKey = (e: KeyboardEvent, idx: number) => {
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % order.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + order.length) % order.length;
    if (next >= 0) {
      e.preventDefault();
      refs.current[next]?.focus();
      if (!disabled) onSelect(order[next]!);
    }
  };

  return (
    <div role="radiogroup" aria-label={`ตัวเลือกของข้อ ${question.number}`} className="flex flex-col gap-3">
      {order.map((id, idx) => {
        const isSel = selected === id;
        const isRight = reveal && id === correctId;
        const isWrong = reveal && isSel && id !== correctId;
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSel}
            tabIndex={idx === focusIndex ? 0 : -1}
            disabled={disabled}
            onClick={() => onSelect(id)}
            onKeyDown={(e) => onKey(e, idx)}
            data-choice-id={id}
            className={cn(
              'flex min-h-[56px] w-full items-center gap-4 rounded-2xl border bg-surface px-4 py-3 text-left text-[17px] transition-colors md:text-lg',
              'disabled:cursor-default',
              !reveal && (isSel ? 'border-primary bg-primary-soft' : 'border-border hover:border-primary/50 hover:bg-surface-2'),
              isRight && 'border-success bg-success-soft',
              isWrong && 'border-error bg-error-soft',
              reveal && !isRight && !isWrong && 'border-border opacity-80',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
                isSel ? 'border-primary' : 'border-muted/60',
                isRight && 'border-success',
                isWrong && 'border-error',
              )}
            >
              {isSel && (
                <span className={cn('h-3 w-3 rounded-full', isWrong ? 'bg-error' : isRight ? 'bg-success' : 'bg-primary')} />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="mr-2 font-semibold">{CHOICE_LABELS[CHOICE_IDS[idx]!]}.</span>
              {byId[id]}
            </span>
            {isRight && <CheckCircle2 className="h-6 w-6 shrink-0 text-success" aria-label="คำตอบที่ถูกต้อง" />}
            {isWrong && <XCircle className="h-6 w-6 shrink-0 text-error" aria-label="คำตอบที่เลือกไม่ถูกต้อง" />}
          </button>
        );
      })}
    </div>
  );
}

/** Display label of a choice id under a given display order. */
export function displayLabel(order: ChoiceId[], id: ChoiceId | null) {
  if (!id) return '—';
  const idx = order.indexOf(id);
  return idx >= 0 ? CHOICE_LABELS[CHOICE_IDS[idx]!] : CHOICE_LABELS[id];
}
