import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Copy, Check, Gift } from 'lucide-react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shop/StatusBadge';
import { Screen, Loading, BottomBar, Alert } from '@/components/shop/kit';
import { useOrder, useVerifyPayment } from '@/lib/queries';
import { formatUsd, formatTon, formatDate } from '@/lib/format';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useOrder(id);
  const verify = useVerifyPayment();
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  if (isLoading)
    return (
      <Page>
        <Loading />
      </Page>
    );
  if (!order)
    return (
      <Page>
        <p className="p-10 text-center text-muted-foreground">Order not found.</p>
      </Page>
    );

  const pending = order.status === 'pending_payment';

  const onVerify = () => {
    setVerifyMsg(null);
    verify.mutate(order.id, {
      onSuccess: (r) => {
        if (!('id' in r)) setVerifyMsg('Payment not detected yet. Try again shortly.');
      },
      onError: (e) => setVerifyMsg(e instanceof Error ? e.message : 'Verification failed'),
    });
  };

  return (
    <Page>
      <Screen withBottomBar={pending} className="space-y-4">
        <div className="flex items-center justify-between pt-1">
          <h1 className="text-xl font-bold">Order #{order.id.slice(-6)}</h1>
          <StatusBadge status={order.status} />
        </div>
        <div className="-mt-2 text-xs text-muted-foreground">{formatDate(order.createdAt)}</div>

        {/* Items */}
        <div className="space-y-2">
          {order.items.map((i, idx) => (
            <div key={idx} className="flex justify-between rounded-xl border border-border bg-card p-3 text-sm">
              <span>
                {i.titleSnapshot} <span className="text-muted-foreground">×{i.qty}</span>
              </span>
              <span className="font-medium">{formatUsd(i.priceSnapshot * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between px-1 pt-1 font-bold">
            <span>Total</span>
            <span>{formatUsd(order.total)}</span>
          </div>
        </div>

        {/* Delivered content */}
        {order.status === 'delivered' && order.deliveredItems.length > 0 && (
          <Alert variant="success" className="space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <Gift size={18} /> Your items
            </div>
            <div className="space-y-2">
              {order.deliveredItems.map((d, idx) => (
                <Reveal key={idx} value={d.payload} />
              ))}
            </div>
          </Alert>
        )}

        {/* Pending payment */}
        {pending && (
          <Alert variant="warning" className="space-y-1">
            <p className="font-semibold">Awaiting payment</p>
            <p>
              Send <b>{formatTon(order.payment.amountTon)}</b> to{' '}
              <span className="break-all font-mono">{order.payment.address}</span> with comment{' '}
              <span className="font-mono">{order.payment.comment}</span>.
            </p>
            {verifyMsg && <p className="pt-1">{verifyMsg}</p>}
          </Alert>
        )}
      </Screen>

      {pending && (
        <BottomBar>
          <Button className="h-11 w-full text-base" onClick={onVerify} disabled={verify.isPending}>
            {verify.isPending ? 'Checking…' : "I've paid — verify"}
          </Button>
        </BottomBar>
      )}
    </Page>
  );
}

function Reveal({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <div className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-background p-2.5">
      <code className="min-w-0 flex-1 break-all text-sm text-foreground">{value}</code>
      <Button variant="ghost" size="icon" onClick={copy} aria-label="Copy">
        {copied ? <Check size={16} className="text-green-600 dark:text-green-400" /> : <Copy size={16} />}
      </Button>
    </div>
  );
}
