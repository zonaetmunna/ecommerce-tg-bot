import { Types } from 'mongoose';
import { StockItemModel, OrderModel } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../config/logger.js';

/**
 * Digital-goods fulfillment.
 *
 * NOTE (MVP): these operations are best-effort without multi-document
 * transactions (local standalone Mongo has none). Reservation uses a
 * find-then-update-by-id pattern; race conditions are acceptable at MVP volume.
 * Post-MVP: move to a replica set + sessions, or an atomic findOneAndUpdate loop.
 */

export async function availableCount(productId: string): Promise<number> {
  return StockItemModel.countDocuments({ productId, status: 'available' });
}

/** Reserve `qty` available stock items for an order. Throws if not enough stock. */
export async function reserveStock(
  orderId: Types.ObjectId,
  productId: string,
  qty: number,
): Promise<void> {
  const items = await StockItemModel.find({ productId, status: 'available' })
    .limit(qty)
    .select('_id')
    .lean();

  if (items.length < qty) {
    throw ApiError.conflict(`Not enough stock for product ${productId}`);
  }
  const ids = items.map((i) => i._id);
  await StockItemModel.updateMany(
    { _id: { $in: ids }, status: 'available' },
    { $set: { status: 'reserved', orderId } },
  );
}

/** Release an order's reserved items back to the pool (cancel / expire). */
export async function releaseReservations(orderId: Types.ObjectId): Promise<void> {
  await StockItemModel.updateMany(
    { orderId, status: 'reserved' },
    { $set: { status: 'available' }, $unset: { orderId: '' } },
  );
}

/**
 * Mark an order's reserved items as sold and copy their payloads onto the order
 * as delivered content. Returns the delivered payload strings.
 */
export async function deliverOrder(orderId: Types.ObjectId): Promise<string[]> {
  const reserved = await StockItemModel.find({ orderId, status: 'reserved' });
  if (reserved.length === 0) {
    logger.warn(`deliverOrder: no reserved stock for order ${orderId.toString()}`);
  }

  const deliveredItems = reserved.map((s) => ({
    productId: s.productId,
    payload: s.payload,
  }));

  await StockItemModel.updateMany(
    { orderId, status: 'reserved' },
    { $set: { status: 'sold' } },
  );

  await OrderModel.updateOne(
    { _id: orderId },
    { $set: { status: 'delivered', deliveredItems, 'payment.paidAt': new Date() } },
  );

  return deliveredItems.map((d) => d.payload);
}
