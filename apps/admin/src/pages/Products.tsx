import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Category, Paginated, Product } from '@ecommerce-tg-bot/shared';
import { Pencil, Trash2, Package, Boxes } from 'lucide-react';
import { api } from '@/lib/api';
import { Badge, Button, Card, Input } from '@/components/ui';

const selectCls = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500';

export function ProductsPage() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['products'] });

  // create form
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [categoryId, setCategoryId] = useState('');

  // panels
  const [stockFor, setStockFor] = useState<string | null>(null);
  const [payloads, setPayloads] = useState('');
  const [edit, setEdit] = useState<Product | null>(null);

  const categories = useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') });
  const products = useQuery({
    queryKey: ['products'],
    queryFn: () => api<Paginated<Product>>('/products?pageSize=50'),
  });

  const createProduct = useMutation({
    mutationFn: () =>
      api<Product>('/products', {
        method: 'POST',
        body: JSON.stringify({ title, price: Number(price), categoryId, images: image ? [image] : [] }),
      }),
    onSuccess: () => {
      setTitle('');
      setPrice('');
      setImage('');
      invalidate();
    },
  });

  const updateProduct = useMutation({
    mutationFn: (p: Product) =>
      api<Product>(`/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: p.title,
          price: p.price,
          categoryId: p.categoryId,
          images: p.images,
          description: p.description,
          isActive: p.isActive,
        }),
      }),
    onSuccess: () => {
      setEdit(null);
      invalidate();
    },
  });

  const toggleActive = useMutation({
    mutationFn: (p: Product) =>
      api<Product>(`/products/${p.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !p.isActive }) }),
    onSuccess: invalidate,
  });

  const deleteProduct = useMutation({
    mutationFn: (id: string) => api<void>(`/products/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });

  const addStock = useMutation({
    mutationFn: (productId: string) =>
      api<{ added: number }>('/stock', {
        method: 'POST',
        body: JSON.stringify({ productId, payloads: payloads.split('\n').map((s) => s.trim()).filter(Boolean) }),
      }),
    onSuccess: () => {
      setStockFor(null);
      setPayloads('');
      invalidate();
    },
  });

  const catName = (id: string) => categories.data?.find((c) => c.id === id)?.title ?? '—';

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Products</h1>

      {/* Create */}
      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Add product</h2>
        <form
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            createProduct.mutate();
          }}
        >
          <div>
            <label className="mb-1 block text-sm">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="flex gap-3">
            <div className="w-32">
              <label className="mb-1 block text-sm">Price ($)</label>
              <Input value={price} onChange={(e) => setPrice(e.target.value)} type="number" step="0.01" min="0" required />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-sm">Category</label>
              <select className={selectCls} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                <option value="">Select…</option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm">Image URL (optional)</label>
            <Input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…/image.png" />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={createProduct.isPending || !categoryId}>
              {createProduct.isPending ? 'Saving…' : 'Add product'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Table */}
      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Product</th>
              <th className="pb-2">Category</th>
              <th className="pb-2">Price</th>
              <th className="pb-2">Stock</th>
              <th className="pb-2">Status</th>
              <th className="pb-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.data?.items.map((p) => (
              <tr key={p.id} className="border-b align-middle last:border-0">
                <td className="py-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100">
                      {p.images[0] ? (
                        <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Package size={16} className="text-slate-400" />
                      )}
                    </div>
                    <span className="font-medium">{p.title}</span>
                  </div>
                </td>
                <td className="py-2 text-slate-500">{catName(String(p.categoryId))}</td>
                <td className="py-2">${p.price.toFixed(2)}</td>
                <td className="py-2">
                  <Badge tone={(p.stock ?? 0) > 0 ? 'green' : 'red'}>{p.stock ?? 0}</Badge>
                </td>
                <td className="py-2">
                  <button title="Toggle visibility" onClick={() => toggleActive.mutate(p)}>
                    <Badge tone={p.isActive ? 'blue' : 'slate'}>{p.isActive ? 'active' : 'hidden'}</Badge>
                  </button>
                </td>
                <td className="py-2">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" onClick={() => { setEdit(p); setStockFor(null); }} title="Edit">
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => { setStockFor(stockFor === p.id ? null : p.id); setEdit(null); }}
                      title="Add stock"
                    >
                      <Boxes size={14} />
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => { if (confirm(`Delete "${p.title}"? This can't be undone.`)) deleteProduct.mutate(p.id); }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.data?.items.length === 0 && <p className="py-6 text-center text-slate-400">No products yet.</p>}

        {/* Stock panel */}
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
              <Button onClick={() => addStock.mutate(stockFor)} disabled={addStock.isPending || !payloads.trim()}>
                {addStock.isPending ? 'Adding…' : 'Add stock'}
              </Button>
              <Button variant="ghost" onClick={() => setStockFor(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>

      {edit && (
        <EditModal
          product={edit}
          categories={categories.data ?? []}
          saving={updateProduct.isPending}
          onClose={() => setEdit(null)}
          onSave={(p) => updateProduct.mutate(p)}
        />
      )}
    </div>
  );
}

function EditModal({
  product,
  categories,
  saving,
  onClose,
  onSave,
}: {
  product: Product;
  categories: Category[];
  saving: boolean;
  onClose: () => void;
  onSave: (p: Product) => void;
}) {
  const [p, setP] = useState<Product>(product);
  const set = (patch: Partial<Product>) => setP((x) => ({ ...x, ...patch }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold">Edit product</h2>
        <div>
          <label className="mb-1 block text-sm">Title</label>
          <Input value={p.title} onChange={(e) => set({ title: e.target.value })} />
        </div>
        <div className="flex gap-3">
          <div className="w-32">
            <label className="mb-1 block text-sm">Price ($)</label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={p.price}
              onChange={(e) => set({ price: Number(e.target.value) })}
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm">Category</label>
            <select
              className={selectCls}
              value={String(p.categoryId)}
              onChange={(e) => set({ categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm">Image URL</label>
          <Input
            value={p.images[0] ?? ''}
            onChange={(e) => set({ images: e.target.value ? [e.target.value] : [] })}
            placeholder="https://…/image.png"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Description</label>
          <textarea
            className="h-24 w-full rounded-md border border-slate-300 p-2 text-sm outline-none focus:border-slate-500"
            value={p.description}
            onChange={(e) => set({ description: e.target.value })}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={p.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
          Active (visible in the shop)
        </label>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => onSave(p)} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
