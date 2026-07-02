import { Schema, model, Types } from 'mongoose';
import { CURRENCIES, type Currency } from '@ecommerce-tg-bot/shared';
import { baseSchemaOptions } from './_transform.js';

export interface IProduct {
  title: string;
  slug: string;
  description: string;
  categoryId: Types.ObjectId;
  price: number;
  currency: Currency;
  images: string[];
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: 'USD' },
    images: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  baseSchemaOptions(),
);

export const ProductModel = model<IProduct>('Product', productSchema);
