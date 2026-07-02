import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingCart, PackageOpen } from 'lucide-react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { Screen, BottomBar, EmptyState } from '@/components/shop/kit';
import { useCart } from '@/store/cart';
import { formatUsd } from '@/lib/format';

export function CartPage() {
  const navigate = useNavigate();
  const { items, setQty, remove, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <Page>
        <Screen>
          <EmptyState
            icon={<ShoppingCart size={44} />}
            title="Your cart is empty."
            action={<Button onClick={() => navigate('/')}>Browse products</Button>}
          />
        </Screen>
      </Page>
    );
  }

  return (
    <Page>
      <Screen withBottomBar className="space-y-3">
        <h1 className="pt-1 text-xl font-bold">Cart</h1>
        {items.map((i) => (
          <div key={i.productId} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
              {i.image ? (
                <img src={i.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <PackageOpen size={18} className="text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{i.title}</div>
              <div className="text-sm text-muted-foreground">{formatUsd(i.price)}</div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="icon" onClick={() => setQty(i.productId, i.qty - 1)} disabled={i.qty <= 1}>
                <Minus size={14} />
              </Button>
              <span className="w-5 text-center text-sm font-semibold">{i.qty}</span>
              <Button variant="secondary" size="icon" onClick={() => setQty(i.productId, i.qty + 1)}>
                <Plus size={14} />
              </Button>
            </div>
            <Button variant="ghost" size="icon" onClick={() => remove(i.productId)} aria-label="Remove">
              <Trash2 size={16} className="text-destructive" />
            </Button>
          </div>
        ))}
      </Screen>

      <BottomBar>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="text-lg font-bold">{formatUsd(subtotal())}</span>
        </div>
        <Button className="h-11 w-full text-base" onClick={() => navigate('/checkout')}>
          Checkout
        </Button>
      </BottomBar>
    </Page>
  );
}
