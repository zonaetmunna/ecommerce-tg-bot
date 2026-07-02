/**
 * Events the API sends to the bot's notify server (bot then DMs the user).
 * Shared so the API producer and bot consumer stay in sync.
 */
export type BotNotifyEvent =
  | { type: 'order_paid'; telegramId: number; orderId: string }
  | { type: 'order_delivered'; telegramId: number; orderId: string; payloads: string[] }
  | { type: 'order_cancelled'; telegramId: number; orderId: string }
  | { type: 'ticket_reply'; telegramId: number; ticketId: string; text: string }
  | { type: 'broadcast'; text: string; recipients: number[] };
