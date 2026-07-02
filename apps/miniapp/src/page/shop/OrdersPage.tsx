import { useNavigate } from 'react-router-dom';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shop/StatusBadge';
import { Screen, Loading, EmptyState } from '@/components/shop/kit';
import { useMyOrders } from '@/lib/queries';
import { formatUsd, formatDate } from '@/lib/format';

export function OrdersPage() {
  const navigate = useNavigate();
  const { data: orders, isLoading, error } = useMyOrders();

  return (
    <Page>
      <Screen className="space-y-3">
        <h1 className="pt-1 text-xl font-bold">My Orders</h1>

        {isLoading && <Loading />}
        {error && <p className="py-16 text-center text-muted-foreground">Open the app inside Telegram to see your orders.</p>}

        {orders && orders.length === 0 && (
          <EmptyState
            icon={<ClipboardList size={44} />}
            title="No orders yet."
            action={<Button onClick={() => navigate('/')}>Browse products</Button>}
          />
        )}

        {orders?.map((o) => (
          <button
            key={o.id}
            onClick={() => navigate(`/orders/${o.id}`)}
            className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left transition active:scale-[0.99]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">#{o.id.slice(-6)}</span>
                <StatusBadge status={o.status} />
              </div>
              <div className="mt-1 truncate text-sm">
                {o.items.map((i) => `${i.titleSnapshot} ×${i.qty}`).join(', ')}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{formatDate(o.createdAt)}</div>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold">{formatUsd(o.total)}</span>
              <ChevronRight size={16} className="text-muted-foreground" />
            </div>
          </button>
        ))}
      </Screen>
    </Page>
  );
}
