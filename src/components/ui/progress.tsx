import { cn } from '@/lib/utils';

export function ProgressBar({
  value,
  label,
  className,
  tone = 'primary',
}: {
  value: number;
  label: string;
  className?: string;
  tone?: 'primary' | 'success';
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-2', className)}
    >
      <div
        className={cn('h-full origin-left motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out', tone === 'success' ? 'bg-success' : 'bg-primary')}
        style={{ transform: `scaleX(${v / 100})` }}
      />
    </div>
  );
}
