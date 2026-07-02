import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Ticket } from '@ecommerce-tg-bot/shared';
import { api } from '@/lib/api';
import { Badge, Button, Card, Input } from '@/components/ui';

export function TicketsPage() {
  const qc = useQueryClient();
  const [reply, setReply] = useState<Record<string, string>>({});

  const tickets = useQuery({ queryKey: ['tickets'], queryFn: () => api<Ticket[]>('/tickets/admin/all') });

  const sendReply = useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      api<Ticket>(`/tickets/admin/${id}/reply`, { method: 'POST', body: JSON.stringify({ message }) }),
    onSuccess: (_d, v) => {
      setReply((r) => ({ ...r, [v.id]: '' }));
      qc.invalidateQueries({ queryKey: ['tickets'] });
    },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Support tickets</h1>
      <div className="space-y-4">
        {tickets.data?.map((t) => (
          <Card key={t.id}>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold">{t.subject}</span>
              <Badge tone={t.status === 'closed' ? 'slate' : 'amber'}>{t.status}</Badge>
            </div>
            <div className="mb-3 space-y-1 text-sm">
              {t.messages.map((m, i) => (
                <div key={i} className={m.sender === 'admin' ? 'text-blue-700' : 'text-slate-700'}>
                  <b>{m.sender}:</b> {m.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={reply[t.id] ?? ''}
                onChange={(e) => setReply((r) => ({ ...r, [t.id]: e.target.value }))}
                placeholder="Type a reply…"
              />
              <Button
                onClick={() => sendReply.mutate({ id: t.id, message: reply[t.id] ?? '' })}
                disabled={!reply[t.id]}
              >
                Reply
              </Button>
            </div>
          </Card>
        ))}
        {tickets.data?.length === 0 && <p className="text-slate-400">No tickets yet.</p>}
      </div>
    </div>
  );
}
