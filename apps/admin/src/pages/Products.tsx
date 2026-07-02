import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Category, Paginated, Product } from '@ecommerce-tg-bot/shared';
import { api } from '@/lib/api';
import { Badge, Button, Card, Input } from '@/components/ui';

export function ProductsPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stockFor, setStockFor] = useState<string | null>(null);
  const [payloads, setPayloads] = useState('');

  const categories = useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') });
  const products = useQuery({
    queryKey: ['products'],
    queryFn: () => api<Paginated<Product>>('/products?pageSize=50'),
  });

  const createProduct = useMutation({
    mutationFn: () =>
      api<Product>('/products', {
        method: 'POST',
        body: JSON.stringify({ title, price: Number(price), categoryId }),
      }),
    onSuccess: () => {
      setTitle('');
      setPrice('');
      qc.invalidateQueries({ queryKey: ['products'] });
    },
  });

  const addStock = useMutation({
    mutationFn: (productId: string) =>
      api<{ added: number }>('/stock', {
        method: 'POST',
        body: JSON.stringify({
          productId,
          payloads: payloads.split('\n').map((s) => s.trim()).filter(Boolean),
        }),
      }),
    onSuccess: () => {
      setStockFor(null);
      setPayloads('');
      qc.invalidateQueries({ queryKey: ['products'] });
    },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Products</h1>

      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Add product</h2>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            createProduct.mutate();
          }}
        >
          <div className="flex-1">
            <label className="mb-1 block text-sm">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="w-28">
            <label className="mb-1 block text-sm">Price ($)</label>
            <Input value={price} onChange={(e) => setPrice(e.target.value)} type="number" step="0.01" required />
          </div>
          <div className="w-48">
            <label className="mb-1 block text-sm">Category</label>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Select…</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={createProduct.isPending}>
            {createProduct.isPending ? 'Saving…' : 'Add'}
          </Button>
        </form>
      </Card>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Title</th>
              <th className="pb-2">Price</th>
              <th className="pb-2">Stock</th>
              <th className="pb-2">Status</th>
              <th className="pb-2"></th>
            </tr>
          </thead>
          <tbody>
            {products.data?.items.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="py-2 font-medium">{p.title}</td>
                <td className="py-2">${p.price.toFixed(2)}</td>
                <td className="py-2">
                  <Badge tone={(p.stock ?? 0) > 0 ? 'green' : 'red'}>{p.stock ?? 0}</Badge>
                </td>
                <td className="py-2">
                  <Badge tone={p.isActive ? 'blue' : 'slate'}>{p.isActive ? 'active' : 'hidden'}</Badge>
                </td>
                <td className="py-2 text-right">
                  <Button variant="ghost" onClick={() => setStockFor(stockFor === p.id ? null : p.id)}>
                    + Stock
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {stockFor && (
          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <p className="mb-2 text-sm font-medium">Add stock items (one payload per line)</p>
            <textarea
              className="h-28 w-full rounded-md border border-slate-300 p-2 font-mono text-xs"
              value={payloads}
              onChange={(e) => setPayloads(e.target.value)}
              placeholder={'login1:pass1\nlogin2:pass2'}
            />
            <div className="mt-2 flex gap-2">
              <Button onClick={() => addStock.mutate(stockFor)} disabled={addStock.isPending}>
                {addStock.isPending ? 'Adding…' : 'Add stock'}
              </Button>
              <Button variant="ghost" onClick={() => setStockFor(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
