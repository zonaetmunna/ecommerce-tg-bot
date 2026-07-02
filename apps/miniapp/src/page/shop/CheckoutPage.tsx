import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Wallet } from 'lucide-react';
import type { Order } from '@ecommerce-tg-bot/shared';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { Screen, BottomBar, Alert } from '@/components/shop/kit';
import { useCart } from '@/store/cart';
import { useCreateOrder, useVerifyPayment } from '@/lib/queries';
import { formatUsd, formatTon } from '@/lib/format';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clear } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  const createOrder = useCreateOrder();
  const verify = useVerifyPayment();

  const placeOrder = () => {
    createOrder.mutate(
      { items: items.map((i) => ({ productId: i.productId, qty: i.qty })) },
      { onSuccess: (o) => setOrder(o) },
    );
  };

  const onVerify = () => {
    if (!order) return;
    setVerifyMsg(null);
    verify.mutate(order.id, {
      onSuccess: (result) => {
        if ('id' in result && result.status === 'delivered') {
          clear();
          navigate(`/orders/${result.id}`);
        } else {
          setVerifyMsg('Payment not detected yet. If you just paid, give it a moment and try again.');
        }
      },
      onError: (e) => setVerifyMsg(e instanceof Error ? e.message : 'Verification failed'),
    });
  };

  // ---- Payment view ----
  if (order) {
    const { address, amountTon, comment } = order.payment;
    const nano = Math.round(amountTon * 1e9);
    const tonLink = `ton://transfer/${address}?amount=${nano}&text=${encodeURIComponent(comment)}`;

    return (
      <Page>
        <Screen withBottomBar className="space-y-5">
          <div className="pt-1 text-center">
            <h1 className="text-xl font-bold">Pay with TON</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatUsd(order.total)} · <b className="text-foreground">{formatTon(amountTon)}</b>
            </p>
          </div>

          <div className="mx-auto flex w-fit justify-center rounded-2xl bg-white p-4 shadow-sm">
            <QRCodeSVG value={tonLink} size={196} />
          </div>

          <div className="space-y-2">
            <CopyRow label="Amount" value={String(amountTon)} suffix="TON" />
            <CopyRow label="Address" value={address} mono />
            <CopyRow label="Comment (required)" value={comment} mono />
          </div>

          <Alert variant="warning">
            ⚠️ You must include the exact <b>comment</b> so we can match your payment to this order.
          </Alert>

          {verifyMsg && <Alert variant="warning">{verifyMsg}</Alert>}
        </Screen>

        <BottomBar>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" asChild>
              <a href={tonLink}>
                <Wallet size={16} /> Open wallet
              </a>
            </Button>
            <Button className="flex-1" onClick={onVerify} disabled={verify.isPending}>
              {verify.isPending ? 'Checking…' : "I've paid"}
            </Button>
          </div>
        </BottomBar>
      </Page>
    );
  }

  // ---- Order summary view ----
  if (items.length === 0) {
    return (
      <Page>
        <Screen>
          <p className="py-16 text-center text-muted-foreground">Your cart is empty.</p>
        </Screen>
      </Page>
    );
  }

  return (
    <Page>
      <Screen withBottomBar className="space-y-3">
        <h1 className="pt-1 text-xl font-bold">Checkout</h1>
        {items.map((i) => (
          <div key={i.productId} className="flex justify-between rounded-xl border border-border bg-card p-3 text-sm">
            <span>
              {i.title} <span className="text-muted-foreground">×{i.qty}</span>
            </span>
            <span className="font-medium">{formatUsd(i.price * i.qty)}</span>
          </div>
        ))}
        {createOrder.isError && (
          <Alert variant="error">
            {createOrder.error instanceof Error ? createOrder.error.message : 'Failed to create order'}
          </Alert>
        )}
      </Screen>

      <BottomBar>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-muted-foreground">Total</span>
          <span className="text-lg font-bold">{formatUsd(subtotal())}</span>
        </div>
        <Button className="h-11 w-full text-base" onClick={placeOrder} disabled={createOrder.isPending}>
          {createOrder.isPending ? 'Creating order…' : 'Place order'}
        </Button>
      </BottomBar>
    </Page>
  );
}

function CopyRow({ label, value, mono, suffix }: { label: string; value: string; mono?: boolean; suffix?: string }) {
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
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="mb-1 text-xs text-muted-foreground">{label}</div>
      <div className="flex items-center gap-2">
        <span className={`min-w-0 flex-1 break-all text-sm ${mono ? 'font-mono' : 'font-semibold'}`}>
          {value}
          {suffix ? ` ${suffix}` : ''}
        </span>
        <Button variant="ghost" size="icon" onClick={copy} aria-label={`Copy ${label}`}>
          {copied ? <Check size={16} className="text-green-600 dark:text-green-400" /> : <Copy size={16} />}
        </Button>
      </div>
    </div>
  );
}
