import type { OrderStatus } from '@ecommerce-tg-bot/shared';

const LABELS: Record<OrderStatus, { text: string; cls: string }> = {
  pending_payment: { text: 'Awaiting payment', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  paid: { text: 'Paid', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  delivered: { text: 'Delivered', cls: 'bg-green-500/15 text-green-700 dark:text-green-300' },
  cancelled: { text: 'Cancelled', cls: 'bg-muted text-muted-foreground' },
  refunded: { text: 'Refunded', cls: 'bg-destructive/15 text-destructive' },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { text, cls } = LABELS[status];
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{text}</span>;
}
