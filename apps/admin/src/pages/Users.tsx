import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Paginated, User } from '@ecommerce-tg-bot/shared';
import { api } from '@/lib/api';
import { Badge, Button, Card } from '@/components/ui';

export function UsersPage() {
  const qc = useQueryClient();
  const users = useQuery({
    queryKey: ['users'],
    queryFn: () => api<Paginated<User>>('/admin/users?pageSize=50'),
  });

  const ban = useMutation({
    mutationFn: ({ id, banned }: { id: string; banned: boolean }) =>
      api<User>(`/admin/users/${id}/ban`, { method: 'PATCH', body: JSON.stringify({ banned }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Customers</h1>
      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Telegram</th>
              <th className="pb-2">Name</th>
              <th className="pb-2">Status</th>
              <th className="pb-2"></th>
            </tr>
          </thead>
          <tbody>
            {users.data?.items.map((u) => (
              <tr key={u.id} className="border-b last:border-0">
                <td className="py-2">{u.username ? `@${u.username}` : u.telegramId}</td>
                <td className="py-2">{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</td>
                <td className="py-2">
                  <Badge tone={u.isBanned ? 'red' : 'green'}>{u.isBanned ? 'banned' : 'active'}</Badge>
                </td>
                <td className="py-2 text-right">
                  <Button
                    variant={u.isBanned ? 'ghost' : 'danger'}
                    onClick={() => ban.mutate({ id: u.id, banned: !u.isBanned })}
                  >
                    {u.isBanned ? 'Unban' : 'Ban'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
