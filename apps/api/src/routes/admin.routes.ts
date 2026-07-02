import { Router } from 'express';
import { broadcastSchema } from '@ecommerce-tg-bot/shared';
import { UserModel, OrderModel, ProductModel } from '../models/index.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { adminAuth } from '../middleware/auth.js';
import { notifyBot } from '../services/bot.service.js';

export const adminRouter = Router();

/** GET /admin/dashboard — headline stats. */
adminRouter.get(
  '/dashboard',
  adminAuth(),
  asyncHandler(async (_req, res) => {
    const [users, products, ordersTotal, delivered, revenueAgg] = await Promise.all([
      UserModel.countDocuments(),
      ProductModel.countDocuments(),
      OrderModel.countDocuments(),
      OrderModel.countDocuments({ status: 'delivered' }),
      OrderModel.aggregate<{ _id: null; sum: number }>([
        { $match: { status: 'delivered' } },
        { $group: { _id: null, sum: { $sum: '$total' } } },
      ]),
    ]);
    res.json({
      users,
      products,
      orders: ordersTotal,
      deliveredOrders: delivered,
      revenue: revenueAgg[0]?.sum ?? 0,
    });
  }),
);

/** GET /admin/users — customer list. */
adminRouter.get(
  '/users',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 25));
    const [items, total] = await Promise.all([
      UserModel.find().sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize),
      UserModel.countDocuments(),
    ]);
    res.json({ items: items.map((u) => u.toJSON()), total, page, pageSize });
  }),
);

/** PATCH /admin/users/:id/ban — ban/unban. body: { banned: boolean } */
adminRouter.patch(
  '/users/:id/ban',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const banned = !!(req.body as { banned?: boolean }).banned;
    const user = await UserModel.findByIdAndUpdate(req.params.id, { isBanned: banned }, { new: true });
    if (!user) throw ApiError.notFound('User not found');
    res.json(user.toJSON());
  }),
);

/** POST /admin/broadcast — send a message to all users via the bot. */
adminRouter.post(
  '/broadcast',
  adminAuth(),
  validate(broadcastSchema),
  asyncHandler(async (req, res) => {
    const { text } = req.body as { text: string };
    const users = await UserModel.find({ isBanned: false, notificationsEnabled: { $ne: false } })
      .select('telegramId')
      .lean();
    const recipients = users.map((u) => u.telegramId);
    await notifyBot({ type: 'broadcast', text, recipients });
    res.json({ ok: true, recipients: recipients.length });
  }),
);
