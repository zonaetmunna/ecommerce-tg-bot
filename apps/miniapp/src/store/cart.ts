import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULTS } from '@ecommerce-tg-bot/shared';

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  image?: string;
  qty: number;
}

interface CartState {
  items: CartItem[];
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  count: () => number;
  subtotal: () => number;
}

const clampQty = (n: number) => Math.max(1, Math.min(DEFAULTS.MAX_CART_QTY_PER_ITEM, Math.floor(n)));

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (item, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId ? { ...i, qty: clampQty(i.qty + qty) } : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, qty: clampQty(qty) }] };
        }),

      setQty: (productId, qty) =>
        set((state) => ({
          items: state.items.map((i) => (i.productId === productId ? { ...i, qty: clampQty(qty) } : i)),
        })),

      remove: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),

      clear: () => set({ items: [] }),

      count: () => get().items.reduce((n, i) => n + i.qty, 0),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
    }),
    { name: 'ecommerce-tg-bot_cart' },
  ),
);
