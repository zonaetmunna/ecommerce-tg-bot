import { Schema, model, Types } from 'mongoose';
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  CURRENCIES,
  type OrderStatus,
  type PaymentMethod,
  type Currency,
} from '@ecommerce-tg-bot/shared';
import { baseSchemaOptions } from './_transform.js';

export interface IOrderItem {
  productId: Types.ObjectId;
  titleSnapshot: string;
  priceSnapshot: number;
  qty: number;
}
export interface IOrderPayment {
  method: PaymentMethod;
  address: string;
  amountTon: number;
  comment: string;
  txHash?: string;
  paidAt?: Date;
}
export interface IDeliveredItem {
  productId: Types.ObjectId;
  payload: string;
}
export interface IOrder {
  userId: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  total: number;
  currency: Currency;
  status: OrderStatus;
  payment: IOrderPayment;
  deliveredItems: IDeliveredItem[];
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    titleSnapshot: { type: String, required: true },
    priceSnapshot: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const paymentSchema = new Schema<IOrderPayment>(
  {
    method: { type: String, enum: PAYMENT_METHODS, default: 'ton' },
    address: { type: String, required: true },
    amountTon: { type: Number, required: true },
    comment: { type: String, required: true },
    txHash: { type: String },
    paidAt: { type: Date },
  },
  { _id: false },
);

const deliveredItemSchema = new Schema<IDeliveredItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    payload: { type: String, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, enum: CURRENCIES, default: 'USD' },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending_payment', index: true },
    payment: { type: paymentSchema, required: true },
    deliveredItems: { type: [deliveredItemSchema], default: [] },
    expiresAt: { type: Date, required: true },
  },
  baseSchemaOptions(),
);

orderSchema.index({ 'payment.comment': 1 });

export const OrderModel = model<IOrder>('Order', orderSchema);
