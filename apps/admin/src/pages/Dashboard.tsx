import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui';

interface Stats {
  users: number;
  products: number;
  orders: number;
  deliveredOrders: number;
  revenue: number;
}

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api<Stats>('/admin/dashboard'),
  });

  const tiles = [
    { label: 'Revenue (delivered)', value: data ? `$${data.revenue.toFixed(2)}` : '—' },
    { label: 'Orders', value: data?.orders ?? '—' },
    { label: 'Delivered', value: data?.deliveredOrders ?? '—' },
    { label: 'Products', value: data?.products ?? '—' },
    { label: 'Customers', value: data?.users ?? '—' },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      {error && <p className="text-red-600">{(error as Error).message}</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <Card key={t.label}>
            <div className="text-sm text-slate-500">{t.label}</div>
            <div className="mt-2 text-2xl font-bold">{isLoading ? '…' : t.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
