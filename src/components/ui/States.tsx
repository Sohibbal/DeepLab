import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="panel-muted flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <Inbox className="h-7 w-7 text-[var(--text-muted)]" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-semibold text-[var(--text)]">{title}</p>
        <p className="max-w-md text-sm text-[var(--text-muted)]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function LoadingState({ message = 'Memuat data...' }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="panel-muted flex items-center justify-center gap-3 px-6 py-8 text-sm text-[var(--text-muted)]"
    >
      <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function ErrorState({
  title = 'Terjadi kesalahan',
  message,
  children,
}: {
  title?: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-[8px] border border-[var(--viz-backward)] bg-[var(--viz-backward-soft)] p-4 text-sm text-[var(--text)]"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--viz-backward)]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-[var(--viz-backward)]">{title}</p>
          <p className="text-[var(--text)]">{message}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
