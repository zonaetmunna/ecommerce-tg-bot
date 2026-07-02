import { Router } from 'express';
import { telegramLoginSchema, adminLoginSchema, updateProfileSchema } from '@ecommerce-tg-bot/shared';
import { UserModel, AdminUserModel } from '../models/index.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';
import { verifyInitData } from '../utils/telegram.js';
import { telegramAuth } from '../middleware/auth.js';
import { env } from '../config/env.js';

export const authRouter = Router();

/** POST /auth/telegram — customer login via Mini App initData. */
authRouter.post(
  '/telegram',
  validate(telegramLoginSchema),
  asyncHandler(async (req, res) => {
    const { initData } = req.body as { initData: string };

    const verified = verifyInitData(initData, env.BOT_TOKEN);
    if (!verified) {
      // Dev escape hatch: allow a raw `user` JSON when explicitly enabled.
      if (!env.ALLOW_INSECURE_TELEGRAM_AUTH) {
        throw ApiError.unauthorized('Invalid Telegram initData');
      }
    }
    const tgUser = verified?.user ?? JSON.parse(new URLSearchParams(initData).get('user') ?? '{}');
    if (!tgUser?.id) throw ApiError.unauthorized('No Telegram user in initData');

    const user = await UserModel.findOneAndUpdate(
      { telegramId: tgUser.id },
      {
        $set: {
          username: tgUser.username,
          firstName: tgUser.first_name,
          lastName: tgUser.last_name,
          photoUrl: tgUser.photo_url,
          languageCode: tgUser.language_code,
          isPremium: !!tgUser.is_premium,
          lastSeenAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    if (user.isBanned) throw ApiError.forbidden('Account banned');

    const token = signToken({ kind: 'customer', userId: user.id, telegramId: user.telegramId });
    res.json({ token, user: user.toJSON() });
  }),
);

/** POST /auth/admin/login — admin email/password login. */
authRouter.post(
  '/admin/login',
  validate(adminLoginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email: string; password: string };
    const admin = await AdminUserModel.findOne({ email: email.toLowerCase() });
    if (!admin) throw ApiError.unauthorized('Invalid credentials');

    const ok = await admin.comparePassword(password);
    if (!ok) throw ApiError.unauthorized('Invalid credentials');

    const token = signToken({ kind: 'admin', adminId: admin.id, role: admin.role });
    res.json({ token, user: admin.toJSON() });
  }),
);

/** GET /auth/me — current customer profile. */
authRouter.get(
  '/me',
  telegramAuth,
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const user = await UserModel.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    res.json(user.toJSON());
  }),
);

/** PATCH /auth/me — customer updates own preferences (notifications, TON wallet). */
authRouter.patch(
  '/me',
  telegramAuth,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const user = await UserModel.findByIdAndUpdate(userId, req.body, { new: true });
    if (!user) throw ApiError.notFound('User not found');
    res.json(user.toJSON());
  }),
);
