import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, PackageOpen, Check } from 'lucide-react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { Screen, Loading, BottomBar } from '@/components/shop/kit';
import { useProduct } from '@/lib/queries';
import { useCart } from '@/store/cart';
import { formatUsd } from '@/lib/format';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useProduct(slug);
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (isLoading)
    return (
      <Page>
        <Loading />
      </Page>
    );
  if (error || !product)
    return (
      <Page>
        <p className="p-10 text-center text-muted-foreground">Product not found.</p>
      </Page>
    );

  const stock = product.stock ?? 0;
  const soldOut = stock <= 0;
  const maxQty = Math.max(1, stock);

  const addToCart = () => {
    add({ productId: product.id, title: product.title, price: product.price, image: product.images[0] }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <Page>
      <Screen withBottomBar className="space-y-4">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-secondary">
          {product.images[0] ? (
            <img src={product.images[0]} alt={product.title} className="h-full w-full object-cover" />
          ) : (
            <PackageOpen size={64} className="text-muted-foreground" />
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold leading-tight">{product.title}</h1>
          {soldOut ? (
            <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
              Sold out
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-green-500/15 px-2.5 py-0.5 text-xs font-semibold text-green-700 dark:text-green-300">
              {stock} in stock
            </span>
          )}
        </div>

        <div className="text-3xl font-bold">{formatUsd(product.price)}</div>

        {product.description && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{product.description}</p>
        )}

        {!soldOut && (
          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
            <span className="text-sm font-medium">Quantity</span>
            <div className="flex items-center gap-4">
              <Button variant="secondary" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}>
                <Minus size={16} />
              </Button>
              <span className="w-6 text-center text-lg font-semibold">{qty}</span>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty}
              >
                <Plus size={16} />
              </Button>
            </div>
          </div>
        )}
      </Screen>

      <BottomBar>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" disabled={soldOut} onClick={addToCart}>
            {added ? (
              <>
                <Check size={16} /> Added
              </>
            ) : (
              'Add to cart'
            )}
          </Button>
          <Button
            className="flex-1"
            disabled={soldOut}
            onClick={() => {
              addToCart();
              navigate('/cart');
            }}
          >
            Buy now
          </Button>
        </div>
      </BottomBar>
    </Page>
  );
}
