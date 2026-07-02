import { Router } from 'express';
import { Types } from 'mongoose';
import { createOrderSchema, DEFAULTS, ORDER_STATUSES } from '@ecommerce-tg-bot/shared';
import { ProductModel, OrderModel, UserModel } from '../models/index.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { telegramAuth, adminAuth } from '../middleware/auth.js';
import { createPaymentIntent, verifyTonPayment } from '../services/ton.service.js';
import {
  availableCount,
  reserveStock,
  deliverOrder,
  releaseReservations,
} from '../services/fulfillment.service.js';
import { notifyBot } from '../services/bot.service.js';

export const orderRouter = Router();

/* ============================ CUSTOMER ============================ */

/** POST /orders — create an order from cart items, reserve stock, return payment intent. */
orderRouter.post(
  '/',
  telegramAuth,
  validate(createOrderSchema),
  asyncHandler(async (req, res) => {
    const { items } = req.body as { items: { productId: string; qty: number }[] };
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';

    // 1. resolve products + validate stock, build order items
    const orderItems = [];
    let subtotal = 0;
    for (const line of items) {
      const product = await ProductModel.findById(line.productId);
      if (!product || !product.isActive) throw ApiError.badRequest(`Product unavailable: ${line.productId}`);
      const avail = await availableCount(product.id);
      if (avail < line.qty) throw ApiError.conflict(`Out of stock: ${product.title}`);
      subtotal += product.price * line.qty;
      orderItems.push({
        productId: new Types.ObjectId(product.id),
        titleSnapshot: product.title,
        priceSnapshot: product.price,
        qty: line.qty,
      });
    }

    const total = subtotal; // no fees/discounts in MVP
    const intent = createPaymentIntent(total);
    const expiresAt = new Date(Date.now() + DEFAULTS.PAYMENT_EXPIRES_MIN * 60_000);

    // 2. create order
    const order = await OrderModel.create({
      userId,
      items: orderItems,
      subtotal,
      total,
      currency: 'USD',
      status: 'pending_payment',
      payment: intent,
      expiresAt,
    });

    // 3. reserve stock for each line
    try {
      for (const line of items) {
        await reserveStock(order._id, line.productId, line.qty);
      }
    } catch (err) {
      await releaseReservations(order._id);
      await OrderModel.deleteOne({ _id: order._id });
      throw err;
    }

    res.status(201).json(order.toJSON());
  }),
);

/** GET /orders/mine — customer's orders. */
orderRouter.get(
  '/mine',
  telegramAuth,
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const orders = await OrderModel.find({ userId }).sort({ createdAt: -1 });
    res.json(orders.map((o) => o.toJSON()));
  }),
);

/** GET /orders/:id — customer: single order (must own it). */
orderRouter.get(
  '/:id',
  telegramAuth,
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const order = await OrderModel.findOne({ _id: req.params.id, userId });
    if (!order) throw ApiError.notFound('Order not found');
    res.json(order.toJSON());
  }),
);

/** POST /orders/:id/verify-payment — customer: check TON payment; deliver if paid. */
orderRouter.post(
  '/:id/verify-payment',
  telegramAuth,
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const order = await OrderModel.findOne({ _id: req.params.id, userId });
    if (!order) throw ApiError.notFound('Order not found');

    if (order.status === 'delivered') return res.json(order.toJSON());
    if (order.status !== 'pending_payment') throw ApiError.badRequest(`Order is ${order.status}`);
    if (order.expiresAt.getTime() < Date.now()) {
      await releaseReservations(order._id);
      order.status = 'cancelled';
      await order.save();
      throw ApiError.badRequest('Order expired');
    }

    const result = await verifyTonPayment(order.payment.amountTon, order.payment.comment);
    if (!result.paid) {
      return res.status(202).json({ status: 'pending_payment', reason: result.reason });
    }

    order.payment.txHash = result.txHash;
    await order.save();
    const payloads = await deliverOrder(order._id);

    const user = await UserModel.findById(userId);
    if (user && user.notificationsEnabled !== false) {
      await notifyBot({ type: 'order_delivered', telegramId: user.telegramId, orderId: order.id, payloads });
    }

    const fresh = await OrderModel.findById(order._id);
    res.json(fresh!.toJSON());
  }),
);

/* ============================== ADMIN ============================== */

/** GET /orders (admin) — list with ?status=&page=&pageSize= */
orderRouter.get(
  '/admin/all',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const { status } = req.query as { status?: string };
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 25));
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      OrderModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize),
      OrderModel.countDocuments(filter),
    ]);
    res.json({ items: items.map((o) => o.toJSON()), total, page, pageSize });
  }),
);

/** PATCH /orders/admin/:id/status — admin: manually set status (confirm/cancel/refund). */
orderRouter.patch(
  '/admin/:id/status',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const { status } = req.body as { status: string };
    if (!ORDER_STATUSES.includes(status as never)) throw ApiError.badRequest('Invalid status');

    const order = await OrderModel.findById(req.params.id);
    if (!order) throw ApiError.notFound('Order not found');

    // manual confirm -> deliver
    if (status === 'delivered' || status === 'paid') {
      const payloads = await deliverOrder(order._id);
      const user = await UserModel.findById(order.userId);
      if (user && user.notificationsEnabled !== false) {
        await notifyBot({ type: 'order_paid', telegramId: user.telegramId, orderId: order.id });
        if (payloads.length) {
          await notifyBot({ type: 'order_delivered', telegramId: user.telegramId, orderId: order.id, payloads });
        }
      }
    } else if (status === 'cancelled' || status === 'refunded') {
      await releaseReservations(order._id);
      order.status = status;
      await order.save();
      const user = await UserModel.findById(order.userId);
      if (user && user.notificationsEnabled !== false)
        await notifyBot({ type: 'order_cancelled', telegramId: user.telegramId, orderId: order.id });
    } else {
      order.status = status as never;
      await order.save();
    }

    const fresh = await OrderModel.findById(order._id);
    res.json(fresh!.toJSON());
  }),
);
