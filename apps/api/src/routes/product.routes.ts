import { Router } from 'express';
import { Types, type HydratedDocument } from 'mongoose';
import { createProductSchema, updateProductSchema } from '@ecommerce-tg-bot/shared';
import { ProductModel, StockItemModel } from '../models/index.js';
import type { IProduct } from '../models/Product.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { adminAuth } from '../middleware/auth.js';
import { slugify } from '../utils/slug.js';

export const productRouter = Router();

/** Attach an available-stock count to each product. */
async function withStock(products: HydratedDocument<IProduct>[]) {
  const ids = products.map((p) => p._id);
  const counts = await StockItemModel.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { productId: { $in: ids }, status: 'available' } },
    { $group: { _id: '$productId', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [c._id.toString(), c.count]));
  return products.map((p) => ({ ...p.toJSON(), stock: map.get(p._id.toString()) ?? 0 }));
}

/** GET /products — public list with optional ?category=<slug|id>&search=&page=&pageSize= */
productRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category, search } = req.query as { category?: string; search?: string };
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 20));

    const filter: Record<string, unknown> = { isActive: true };
    if (category && Types.ObjectId.isValid(category)) filter.categoryId = category;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const [items, total] = await Promise.all([
      ProductModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      ProductModel.countDocuments(filter),
    ]);

    res.json({ items: await withStock(items), total, page, pageSize });
  }),
);

/** GET /products/:slug — public detail by slug (or id). */
productRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const query = Types.ObjectId.isValid(slug) ? { _id: slug } : { slug };
    const product = await ProductModel.findOne(query);
    if (!product || !product.isActive) throw ApiError.notFound('Product not found');
    const [withCount] = await withStock([product]);
    res.json(withCount);
  }),
);

/** POST /products — admin create. */
productRouter.post(
  '/',
  adminAuth(),
  validate(createProductSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as { title: string; slug?: string };
    const slug = body.slug ? slugify(body.slug) : slugify(body.title);
    if (await ProductModel.exists({ slug })) throw ApiError.conflict('Slug already exists');
    const product = await ProductModel.create({ ...body, slug });
    res.status(201).json({ ...product.toJSON(), stock: 0 });
  }),
);

/** PATCH /products/:id — admin update. */
productRouter.patch(
  '/:id',
  adminAuth(),
  validate(updateProductSchema),
  asyncHandler(async (req, res) => {
    const product = await ProductModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) throw ApiError.notFound('Product not found');
    const [withCount] = await withStock([product]);
    res.json(withCount);
  }),
);

/** DELETE /products/:id — admin delete. */
productRouter.delete(
  '/:id',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const deleted = await ProductModel.findByIdAndDelete(req.params.id);
    if (!deleted) throw ApiError.notFound('Product not found');
    await StockItemModel.deleteMany({ productId: req.params.id, status: 'available' });
    res.status(204).end();
  }),
);
