import { z } from 'zod';
import { CURRENCIES } from './constants.js';

/**
 * Request payload schemas (DTOs) used by the API and both frontends.
 * These are the *inputs* — server-managed fields (id, timestamps, derived
 * counts) are intentionally omitted.
 */

/* ---------------- Auth ---------------- */
export const telegramLoginSchema = z.object({
  /** raw Telegram WebApp initData string; API verifies the HMAC */
  initData: z.string().min(1),
});
export type TelegramLoginDto = z.infer<typeof telegramLoginSchema>;

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type AdminLoginDto = z.infer<typeof adminLoginSchema>;

/* ---------------- Category ---------------- */
export const createCategorySchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});
export const updateCategorySchema = createCategorySchema.partial();
export type CreateCategoryDto = z.infer<typeof createCategorySchema>;
export type UpdateCategoryDto = z.infer<typeof updateCategorySchema>;

/* ---------------- Product ---------------- */
export const createProductSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  categoryId: z.string().min(1),
  price: z.number().nonnegative(),
  currency: z.enum(CURRENCIES).optional(),
  images: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});
export const updateProductSchema = createProductSchema.partial();
export type CreateProductDto = z.infer<typeof createProductSchema>;
export type UpdateProductDto = z.infer<typeof updateProductSchema>;

/* ---------------- Stock ---------------- */
export const addStockSchema = z.object({
  productId: z.string().min(1),
  /** one payload per line / per item */
  payloads: z.array(z.string().min(1)).min(1),
});
export type AddStockDto = z.infer<typeof addStockSchema>;

/* ---------------- Order / checkout ---------------- */
export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().positive(),
});
export const createOrderSchema = z.object({
  items: z.array(checkoutItemSchema).min(1),
});
export type CheckoutItemDto = z.infer<typeof checkoutItemSchema>;
export type CreateOrderDto = z.infer<typeof createOrderSchema>;

/* ---------------- Profile (customer self-update) ---------------- */
export const updateProfileSchema = z.object({
  notificationsEnabled: z.boolean().optional(),
  tonWallet: z.string().optional(),
});
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;

/* ---------------- Tickets ---------------- */
export const createTicketSchema = z.object({
  subject: z.string().min(1),
  message: z.string().min(1),
});
export const replyTicketSchema = z.object({
  message: z.string().min(1),
});
export type CreateTicketDto = z.infer<typeof createTicketSchema>;
export type ReplyTicketDto = z.infer<typeof replyTicketSchema>;

/* ---------------- Broadcast ---------------- */
export const broadcastSchema = z.object({
  text: z.string().min(1),
});
export type BroadcastDto = z.infer<typeof broadcastSchema>;

/* ---------------- Generic API envelopes ---------------- */
export interface ApiError {
  error: string;
  message: string;
  details?: unknown;
}
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
export interface AuthResponse<TUser> {
  token: string;
  user: TUser;
}
