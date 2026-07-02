import { Router } from 'express';
import { addStockSchema } from '@ecommerce-tg-bot/shared';
import { ProductModel, StockItemModel } from '../models/index.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { adminAuth } from '../middleware/auth.js';

export const stockRouter = Router();

/** POST /stock — admin bulk-add stock items (one payload per array entry). */
stockRouter.post(
  '/',
  adminAuth(),
  validate(addStockSchema),
  asyncHandler(async (req, res) => {
    const { productId, payloads } = req.body as { productId: string; payloads: string[] };
    if (!(await ProductModel.exists({ _id: productId }))) throw ApiError.notFound('Product not found');

    const docs = payloads.map((payload) => ({ productId, payload, status: 'available' as const }));
    const created = await StockItemModel.insertMany(docs);
    res.status(201).json({ added: created.length });
  }),
);

/** GET /stock/:productId — admin: counts + recent items for a product. */
stockRouter.get(
  '/:productId',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const [available, reserved, sold] = await Promise.all([
      StockItemModel.countDocuments({ productId, status: 'available' }),
      StockItemModel.countDocuments({ productId, status: 'reserved' }),
      StockItemModel.countDocuments({ productId, status: 'sold' }),
    ]);
    res.json({ productId, available, reserved, sold });
  }),
);
