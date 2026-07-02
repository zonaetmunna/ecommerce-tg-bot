import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Spinning loader (uses currentColor). */
export function Spinner({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn('inline-block animate-spin rounded-full border-2 border-current border-t-transparent', className)}
      style={{ width: size, height: size }}
    />
  );
}

/** Centered full-height loading state. */
export function Loading() {
  return (
    <div className="flex h-64 items-center justify-center text-muted-foreground">
      <Spinner size={26} />
    </div>
  );
}

/** Consistent, centered, max-width page container. */
export function Screen({
  children,
  className,
  withBottomBar,
}: {
  children: ReactNode;
  className?: string;
  withBottomBar?: boolean;
}) {
  return (
    <div className={cn('mx-auto w-full max-w-md px-4 pt-3', withBottomBar ? 'pb-32' : 'pb-8', className)}>
      {children}
    </div>
  );
}

/** Sticky bottom action bar that respects the phone safe area. */
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 pb-safe backdrop-blur">
      <div className="mx-auto w-full max-w-md">{children}</div>
    </div>
  );
}

type AlertVariant = 'success' | 'warning' | 'info' | 'error';
const alertStyles: Record<AlertVariant, string> = {
  success: 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  info: 'border-primary/30 bg-primary/10 text-foreground',
  error: 'border-destructive/40 bg-destructive/10 text-destructive',
};

/** Theme-aware tinted callout box (adapts to light/dark). */
export function Alert({
  variant = 'info',
  children,
  className,
}: {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('rounded-xl border p-3 text-sm', alertStyles[variant], className)}>{children}</div>;
}

/** Centered empty/error placeholder. */
export function EmptyState({ icon, title, action }: { icon: ReactNode; title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="text-muted-foreground">{title}</p>
      {action}
    </div>
  );
}
