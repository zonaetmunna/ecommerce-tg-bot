import { Router } from 'express';
import { createTicketSchema, replyTicketSchema } from '@ecommerce-tg-bot/shared';
import { TicketModel, UserModel } from '../models/index.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { telegramAuth, adminAuth } from '../middleware/auth.js';
import { notifyBot } from '../services/bot.service.js';

export const ticketRouter = Router();

/* ---------- customer ---------- */

ticketRouter.post(
  '/',
  telegramAuth,
  validate(createTicketSchema),
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const { subject, message } = req.body as { subject: string; message: string };
    const ticket = await TicketModel.create({
      userId,
      subject,
      status: 'open',
      messages: [{ sender: 'user', text: message, createdAt: new Date() }],
    });
    res.status(201).json(ticket.toJSON());
  }),
);

ticketRouter.get(
  '/mine',
  telegramAuth,
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const tickets = await TicketModel.find({ userId }).sort({ updatedAt: -1 });
    res.json(tickets.map((t) => t.toJSON()));
  }),
);

ticketRouter.post(
  '/:id/reply',
  telegramAuth,
  validate(replyTicketSchema),
  asyncHandler(async (req, res) => {
    const userId = req.auth!.kind === 'customer' ? req.auth!.userId : '';
    const ticket = await TicketModel.findOne({ _id: req.params.id, userId });
    if (!ticket) throw ApiError.notFound('Ticket not found');
    ticket.messages.push({ sender: 'user', text: (req.body as { message: string }).message, createdAt: new Date() });
    ticket.status = 'pending';
    await ticket.save();
    res.json(ticket.toJSON());
  }),
);

/* ---------- admin ---------- */

ticketRouter.get(
  '/admin/all',
  adminAuth(),
  asyncHandler(async (req, res) => {
    const { status } = req.query as { status?: string };
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    const tickets = await TicketModel.find(filter).sort({ updatedAt: -1 }).limit(200);
    res.json(tickets.map((t) => t.toJSON()));
  }),
);

ticketRouter.post(
  '/admin/:id/reply',
  adminAuth(),
  validate(replyTicketSchema),
  asyncHandler(async (req, res) => {
    const text = (req.body as { message: string }).message;
    const ticket = await TicketModel.findById(req.params.id);
    if (!ticket) throw ApiError.notFound('Ticket not found');
    ticket.messages.push({ sender: 'admin', text, createdAt: new Date() });
    ticket.status = 'pending';
    await ticket.save();

    const user = await UserModel.findById(ticket.userId);
    if (user && user.notificationsEnabled !== false)
      await notifyBot({ type: 'ticket_reply', telegramId: user.telegramId, ticketId: ticket.id, text });

    res.json(ticket.toJSON());
  }),
);
