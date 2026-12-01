import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <D.Portal>
      <D.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/40" />
      <D.Content
        className={cn(
          'card dialog-panel fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-max(1rem,env(safe-area-inset-top))-max(1rem,env(safe-area-inset-bottom)))] w-[calc(100%-2*max(1rem,env(safe-area-inset-left),env(safe-area-inset-right)))] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain p-4 sm:p-6',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <D.Title className="text-xl font-bold">{title}</D.Title>
          <D.Close
            aria-label="ปิด"
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </D.Close>
        </div>
        {description ? (
          <D.Description className="mt-2 text-muted">{description}</D.Description>
        ) : (
          <D.Description className="sr-only">{title}</D.Description>
        )}
        <div className="mt-5">{children}</div>
      </D.Content>
    </D.Portal>
  );
}
