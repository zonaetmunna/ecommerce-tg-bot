/**
 * Enums & constant unions shared across all apps.
 * Kept as `as const` arrays so they can drive both Zod schemas and TS types.
 */

export const ORDER_STATUSES = [
  'pending_payment',
  'paid',
  'delivered',
  'cancelled',
  'refunded',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STOCK_ITEM_STATUSES = ['available', 'reserved', 'sold'] as const;
export type StockItemStatus = (typeof STOCK_ITEM_STATUSES)[number];

export const TICKET_STATUSES = ['open', 'pending', 'closed'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_SENDERS = ['user', 'admin'] as const;
export type TicketSender = (typeof TICKET_SENDERS)[number];

export const ADMIN_ROLES = ['superadmin', 'admin'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const PAYMENT_METHODS = ['ton'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const CURRENCIES = ['USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Business constants */
export const DEFAULTS = {
  /** minutes before an unpaid order expires and releases its reserved stock */
  PAYMENT_EXPIRES_MIN: 30,
  /** fixed TON/USD rate for MVP; live rate is post-MVP */
  TON_USD_RATE: 5,
  MAX_CART_QTY_PER_ITEM: 99,
} as const;
