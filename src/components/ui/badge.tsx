import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[13px] font-semibold leading-none', {
  variants: {
    tone: {
      primary: 'bg-primary-soft text-primary',
      success: 'bg-success-soft text-success',
      error: 'bg-error-soft text-error',
      warning: 'bg-warning-soft text-warning',
      neutral: 'bg-surface-2 text-muted',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export function Badge({ className, tone, ...props }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
