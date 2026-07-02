import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Megaphone } from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Card } from '@/components/ui';

export function BroadcastPage() {
  const [text, setText] = useState('');

  const send = useMutation({
    mutationFn: () => api<{ ok: boolean; recipients: number }>('/admin/broadcast', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
    onSuccess: () => setText(''),
  });

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Broadcast</h1>
      <Card>
        <div className="mb-3 flex items-center gap-2 text-slate-600">
          <Megaphone size={18} />
          <span className="text-sm">Send a message to every customer via the Telegram bot.</span>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your announcement…"
          className="h-40 w-full rounded-md border border-slate-300 p-3 text-sm outline-none focus:border-slate-500"
        />
        <div className="mt-3 flex items-center gap-3">
          <Button onClick={() => send.mutate()} disabled={!text.trim() || send.isPending}>
            {send.isPending ? 'Sending…' : 'Send broadcast'}
          </Button>
          {send.isSuccess && (
            <span className="text-sm text-green-600">Queued to {send.data?.recipients ?? 0} users ✅</span>
          )}
          {send.isError && (
            <span className="text-sm text-red-600">{(send.error as Error).message}</span>
          )}
        </div>
      </Card>
    </div>
  );
}
