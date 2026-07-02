import { Router } from 'express';
import { createCategorySchema, updateCategorySchema } from '@ecommerce-tg-bot/shared';
import { CategoryModel } from '../models/index.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { adminAuth } from '../middleware/auth.js';
import { slugify } from '../utils/slug.js';

export const categoryRouter = Router();

/** GET /categories — public list (active, sorted). */
categoryRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await CategoryModel.find({ isActive: true }).sort({ sortOrder: 1, title: 1 });
    res.json(categories.map((c) => c.toJSON()));
  }),
);

/** POST /categories — admin create. */
categoryRouter.post(
  '/',
  adminAuth(),
  validate(createCategorySchema),
  asyncHandler(async (req, res) => {
    const body = req.body as { title: string; slug?: string };
    const slug = body.slug ? slugify(body.slug) : slugify(body.title);
    if (await CategoryModel.exists({ slug })) throw ApiError.conflict('Slug already exists');
    const category = await CategoryModel.create({ ...body, slug });
    res.status(201).json(category.toJSON());
  }),
);

/** PATCH /categories/:id — admin update. */
categoryRouter.patch(
  '/:id',
  adminAuth(),
  validate(updateCategorySchema),
  asyncHandler(async (req, res) => {
    const category = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) throw ApiError.notFound('Category not found');
    res.json(category.toJSON());
  }),
);

/** DELETE /categories/:id — admin delete. */
categoryRouter.delete(
  '/:id',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const deleted = await CategoryModel.findByIdAndDelete(req.params.id);
    if (!deleted) throw ApiError.notFound('Category not found');
    res.status(204).end();
  }),
);
