import { useState } from 'react';
import { Plus, Send, LifeBuoy } from 'lucide-react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { Screen, Loading, EmptyState } from '@/components/shop/kit';
import { useMyTickets, useCreateTicket, useReplyTicket } from '@/lib/queries';
import { formatDate } from '@/lib/format';

const inputCls =
  'w-full rounded-xl border border-border bg-secondary px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring';

export function TicketsPage() {
  const { data: tickets, isLoading, error } = useMyTickets();
  const createTicket = useCreateTicket();
  const replyTicket = useReplyTicket();

  const [creating, setCreating] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [replies, setReplies] = useState<Record<string, string>>({});

  const submitNew = () => {
    if (!subject.trim() || !message.trim()) return;
    createTicket.mutate(
      { subject: subject.trim(), message: message.trim() },
      {
        onSuccess: () => {
          setSubject('');
          setMessage('');
          setCreating(false);
        },
      },
    );
  };

  return (
    <Page>
      <Screen className="space-y-4">
        <div className="flex items-center justify-between pt-1">
          <h1 className="text-xl font-bold">Support</h1>
          <Button size="sm" onClick={() => setCreating((c) => !c)}>
            <Plus size={16} /> New
          </Button>
        </div>

        {creating && (
          <div className="space-y-2 rounded-2xl border border-border bg-card p-3">
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className={inputCls} />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your issue…"
              className={`${inputCls} h-24 resize-none`}
            />
            <Button className="w-full" onClick={submitNew} disabled={createTicket.isPending}>
              {createTicket.isPending ? 'Sending…' : 'Create ticket'}
            </Button>
          </div>
        )}

        {isLoading && <Loading />}
        {error && <p className="py-16 text-center text-muted-foreground">Open the app inside Telegram to use support.</p>}

        {tickets && tickets.length === 0 && !creating && (
          <EmptyState icon={<LifeBuoy size={44} />} title="No tickets yet." />
        )}

        {tickets?.map((t) => (
          <div key={t.id} className="space-y-2 rounded-2xl border border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{t.subject}</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{t.status}</span>
            </div>
            <div className="space-y-1.5">
              {t.messages.map((m, i) => (
                <div
                  key={i}
                  className={`w-fit max-w-[85%] rounded-2xl px-3 py-1.5 text-sm ${
                    m.sender === 'admin'
                      ? 'bg-primary text-primary-foreground'
                      : 'ml-auto bg-secondary text-foreground'
                  }`}
                >
                  <div>{m.text}</div>
                  <div className="mt-0.5 text-[10px] opacity-70">{formatDate(m.createdAt)}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={replies[t.id] ?? ''}
                onChange={(e) => setReplies((r) => ({ ...r, [t.id]: e.target.value }))}
                placeholder="Reply…"
                className={inputCls}
              />
              <Button
                size="icon"
                disabled={!replies[t.id]?.trim() || replyTicket.isPending}
                onClick={() =>
                  replyTicket.mutate(
                    { id: t.id, message: (replies[t.id] ?? '').trim() },
                    { onSuccess: () => setReplies((r) => ({ ...r, [t.id]: '' })) },
                  )
                }
                aria-label="Send reply"
              >
                <Send size={16} />
              </Button>
            </div>
          </div>
        ))}
      </Screen>
    </Page>
  );
}
