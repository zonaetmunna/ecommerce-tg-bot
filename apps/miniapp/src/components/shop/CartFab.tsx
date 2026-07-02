import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/store/cart';

/** Floating cart button with a live item-count badge. */
export function CartFab() {
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const count = items.reduce((n, i) => n + i.qty, 0);

  return (
    <button
      onClick={() => navigate('/cart')}
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-95"
      aria-label="Open cart"
    >
      <ShoppingCart size={22} />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground">
          {count}
        </span>
      )}
    </button>
  );
}
