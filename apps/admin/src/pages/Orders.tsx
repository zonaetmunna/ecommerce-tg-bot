import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Order, OrderStatus, Paginated } from '@ecommerce-tg-bot/shared';
import { ORDER_STATUSES } from '@ecommerce-tg-bot/shared';
import { api } from '@/lib/api';
import { Badge, Card } from '@/components/ui';

const statusTone: Record<OrderStatus, string> = {
  pending_payment: 'amber',
  paid: 'blue',
  delivered: 'green',
  cancelled: 'slate',
  refunded: 'red',
};

export function OrdersPage() {
  const qc = useQueryClient();
  const orders = useQuery({
    queryKey: ['orders'],
    queryFn: () => api<Paginated<Order>>('/orders/admin/all?pageSize=50'),
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api<Order>(`/orders/admin/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Orders</h1>
      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Order</th>
              <th className="pb-2">Items</th>
              <th className="pb-2">Total</th>
              <th className="pb-2">TON</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Set status</th>
            </tr>
          </thead>
          <tbody>
            {orders.data?.items.map((o) => (
              <tr key={o.id} className="border-b last:border-0 align-top">
                <td className="py-2 font-mono text-xs">{o.id.slice(-6)}</td>
                <td className="py-2">{o.items.map((i) => `${i.titleSnapshot} ×${i.qty}`).join(', ')}</td>
                <td className="py-2">${o.total.toFixed(2)}</td>
                <td className="py-2">{o.payment.amountTon}</td>
                <td className="py-2">
                  <Badge tone={statusTone[o.status]}>{o.status}</Badge>
                </td>
                <td className="py-2">
                  <select
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                    value={o.status}
                    onChange={(e) => setStatus.mutate({ id: o.id, status: e.target.value as OrderStatus })}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.data?.items.length === 0 && <p className="py-6 text-center text-slate-400">No orders yet.</p>}
      </Card>
    </div>
  );
}
