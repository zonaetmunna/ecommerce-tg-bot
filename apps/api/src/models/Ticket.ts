import { Schema, model, Types } from 'mongoose';
import {
  TICKET_STATUSES,
  TICKET_SENDERS,
  type TicketStatus,
  type TicketSender,
} from '@ecommerce-tg-bot/shared';
import { baseSchemaOptions } from './_transform.js';

export interface ITicketMessage {
  sender: TicketSender;
  text: string;
  createdAt: Date;
}
export interface ITicket {
  userId: Types.ObjectId;
  subject: string;
  status: TicketStatus;
  messages: ITicketMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<ITicketMessage>(
  {
    sender: { type: String, enum: TICKET_SENDERS, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const ticketSchema = new Schema<ITicket>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true },
    status: { type: String, enum: TICKET_STATUSES, default: 'open', index: true },
    messages: { type: [messageSchema], default: [] },
  },
  baseSchemaOptions(),
);

export const TicketModel = model<ITicket>('Ticket', ticketSchema);
