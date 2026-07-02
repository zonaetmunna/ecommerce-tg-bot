import { Schema, model, Types } from 'mongoose';
import { STOCK_ITEM_STATUSES, type StockItemStatus } from '@ecommerce-tg-bot/shared';
import { baseSchemaOptions } from './_transform.js';

export interface IStockItem {
  productId: Types.ObjectId;
  payload: string; // the secret delivered to the buyer
  status: StockItemStatus;
  orderId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const stockItemSchema = new Schema<IStockItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    payload: { type: String, required: true },
    status: { type: String, enum: STOCK_ITEM_STATUSES, default: 'available', index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
  },
  baseSchemaOptions(),
);

// fast "next available item for product" lookups
stockItemSchema.index({ productId: 1, status: 1 });

export const StockItemModel = model<IStockItem>('StockItem', stockItemSchema);
