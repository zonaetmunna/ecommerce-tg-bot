import { ComponentType } from 'react';
import { HomePage } from '@/page/shop/HomePage';
import { ProductPage } from '@/page/shop/ProductPage';
import { CartPage } from '@/page/shop/CartPage';
import { CheckoutPage } from '@/page/shop/CheckoutPage';
import { OrdersPage } from '@/page/shop/OrdersPage';
import { OrderDetailPage } from '@/page/shop/OrderDetailPage';
import { TicketsPage } from '@/page/shop/TicketsPage';
import { SettingsPage } from '@/page/shop/SettingsPage';

interface Route {
  path: string;
  Component: ComponentType;
  title?: string;
}

export const routes: Route[] = [
  { path: '/', Component: HomePage },
  { path: '/product/:slug', Component: ProductPage },
  { path: '/cart', Component: CartPage },
  { path: '/checkout', Component: CheckoutPage },
  { path: '/orders', Component: OrdersPage },
  { path: '/orders/:id', Component: OrderDetailPage },
  { path: '/tickets', Component: TicketsPage },
  { path: '/settings', Component: SettingsPage },
];
