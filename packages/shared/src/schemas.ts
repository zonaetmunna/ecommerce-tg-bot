import { z } from 'zod';
import {
  ORDER_STATUSES,
  STOCK_ITEM_STATUSES,
  TICKET_STATUSES,
  TICKET_SENDERS,
  ADMIN_ROLES,
  PAYMENT_METHODS,
  CURRENCIES,
} from './constants.js';

/** Reusable primitives */
export const idSchema = z.string().min(1); // Mongo ObjectId as string
const timestamps = {
  createdAt: z.string().datetime().or(z.date()),
  updatedAt: z.string().datetime().or(z.date()),
};

/* ------------------------------------------------------------------ */
/* User (customer)                                                     */
/* ------------------------------------------------------------------ */
export const userSchema = z.object({
  id: idSchema,
  telegramId: z.number().int(),
  username: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  photoUrl: z.string().url().optional(),
  languageCode: z.string().optional(),
  isPremium: z.boolean().default(false),
  isBanned: z.boolean().default(false),
  notificationsEnabled: z.boolean().default(true),
  tonWallet: z.string().optional(),
  lastSeenAt: z.string().datetime().or(z.date()).optional(),
  ...timestamps,
});
export type User = z.infer<typeof userSchema>;

/* ------------------------------------------------------------------ */
/* Admin user                                                          */
/* ------------------------------------------------------------------ */
export const adminUserSchema = z.object({
  id: idSchema,
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(ADMIN_ROLES),
  ...timestamps,
});
export type AdminUser = z.infer<typeof adminUserSchema>;

/* ------------------------------------------------------------------ */
/* Category                                                            */
/* ------------------------------------------------------------------ */
export const categorySchema = z.object({
  id: idSchema,
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  image: z.string().optional(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
  ...timestamps,
});
export type Category = z.infer<typeof categorySchema>;

/* ------------------------------------------------------------------ */
/* Product                                                             */
/* ------------------------------------------------------------------ */
export const productSchema = z.object({
  id: idSchema,
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().default(''),
  categoryId: idSchema,
  price: z.number().nonnegative(),
  currency: z.enum(CURRENCIES).default('USD'),
  images: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  /** derived, read-only: count of `available` stock items */
  stock: z.number().int().nonnegative().optional(),
  ...timestamps,
});
export type Product = z.infer<typeof productSchema>;

/* ------------------------------------------------------------------ */
/* StockItem — the actual secret payload delivered to ONE buyer        */
/* ------------------------------------------------------------------ */
export const stockItemSchema = z.object({
  id: idSchema,
  productId: idSchema,
  payload: z.string(), // e.g. "login:password", license key, file URL, text
  status: z.enum(STOCK_ITEM_STATUSES).default('available'),
  orderId: idSchema.optional(),
  ...timestamps,
});
export type StockItem = z.infer<typeof stockItemSchema>;

/* ------------------------------------------------------------------ */
/* Order                                                               */
/* ------------------------------------------------------------------ */
export const orderItemSchema = z.object({
  productId: idSchema,
  titleSnapshot: z.string(),
  priceSnapshot: z.number().nonnegative(),
  qty: z.number().int().positive(),
});
export type OrderItem = z.infer<typeof orderItemSchema>;

export const orderPaymentSchema = z.object({
  method: z.enum(PAYMENT_METHODS).default('ton'),
  address: z.string(),
  amountTon: z.number().nonnegative(),
  comment: z.string(), // unique memo used to match the on-chain tx to this order
  txHash: z.string().optional(),
  paidAt: z.string().datetime().or(z.date()).optional(),
});
export type OrderPayment = z.infer<typeof orderPaymentSchema>;

export const orderSchema = z.object({
  id: idSchema,
  userId: idSchema,
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().nonnegative(),
  total: z.number().nonnegative(),
  currency: z.enum(CURRENCIES).default('USD'),
  status: z.enum(ORDER_STATUSES).default('pending_payment'),
  payment: orderPaymentSchema,
  /** revealed after payment: the purchased StockItem payloads */
  deliveredItems: z
    .array(z.object({ productId: idSchema, payload: z.string() }))
    .default([]),
  expiresAt: z.string().datetime().or(z.date()),
  ...timestamps,
});
export type Order = z.infer<typeof orderSchema>;

/* ------------------------------------------------------------------ */
/* Ticket (support)                                                    */
/* ------------------------------------------------------------------ */
export const ticketMessageSchema = z.object({
  sender: z.enum(TICKET_SENDERS),
  text: z.string().min(1),
  createdAt: z.string().datetime().or(z.date()),
});
export type TicketMessage = z.infer<typeof ticketMessageSchema>;

export const ticketSchema = z.object({
  id: idSchema,
  userId: idSchema,
  subject: z.string().min(1),
  status: z.enum(TICKET_STATUSES).default('open'),
  messages: z.array(ticketMessageSchema).default([]),
  ...timestamps,
});
export type Ticket = z.infer<typeof ticketSchema>;
