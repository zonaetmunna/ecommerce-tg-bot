import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Category } from '@ecommerce-tg-bot/shared';
import { Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Card, Input } from '@/components/ui';

export function CategoriesPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');

  const categories = useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') });

  const create = useMutation({
    mutationFn: () => api<Category>('/categories', { method: 'POST', body: JSON.stringify({ title }) }),
    onSuccess: () => {
      setTitle('');
      qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api<void>(`/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Categories</h1>

      <Card className="mb-6">
        <form
          className="flex items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) create.mutate();
          }}
        >
          <div className="flex-1">
            <label className="mb-1 block text-sm">New category</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Gift Cards" required />
          </div>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Adding…' : 'Add'}
          </Button>
        </form>
      </Card>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Title</th>
              <th className="pb-2">Slug</th>
              <th className="pb-2"></th>
            </tr>
          </thead>
          <tbody>
            {categories.data?.map((c) => (
              <tr key={c.id} className="border-b last:border-0">
                <td className="py-2 font-medium">{c.title}</td>
                <td className="py-2 font-mono text-xs text-slate-500">{c.slug}</td>
                <td className="py-2 text-right">
                  <Button variant="danger" onClick={() => remove.mutate(c.id)}>
                    <Trash2 size={14} /> Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.data?.length === 0 && <p className="py-6 text-center text-slate-400">No categories yet.</p>}
      </Card>
    </div>
  );
}
