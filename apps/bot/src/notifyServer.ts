import express from 'express';
import type { BotNotifyEvent } from '@zonaet/shared';
import { bot, shopKeyboard } from './bot.js';
import { config } from './config.js';

/**
 * Small HTTP server the API calls to make the bot DM users on order/ticket
 * events (and broadcasts). Protected by a shared secret header.
 */
export function createNotifyServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/notify', async (req, res) => {
    if (req.header('x-bot-secret') !== config.BOT_NOTIFY_SECRET) {
      return res.status(401).json({ error: 'unauthorized' });
    }
    const event = req.body as BotNotifyEvent;
    try {
      await handleEvent(event);
      res.json({ ok: true });
    } catch (err) {
      console.error('notify handler failed', err);
      res.status(500).json({ error: 'handler_failed' });
    }
  });

  app.get('/health', (_req, res) => res.json({ ok: true, service: 'zonaet-bot-notify' }));
  return app;
}

async function handleEvent(event: BotNotifyEvent): Promise<void> {
  switch (event.type) {
    case 'order_paid':
      await bot.api.sendMessage(event.telegramId, `✅ Payment received for order #${event.orderId}. Preparing delivery…`);
      break;

    case 'order_delivered': {
      const body = event.payloads.map((p, i) => `${i + 1}. \`${p}\``).join('\n');
      await bot.api.sendMessage(
        event.telegramId,
        `🎁 *Order #${event.orderId} delivered!*\n\nYour items:\n${body}`,
        { parse_mode: 'Markdown', reply_markup: shopKeyboard('orders') },
      );
      break;
    }

    case 'order_cancelled':
      await bot.api.sendMessage(event.telegramId, `❌ Order #${event.orderId} was cancelled.`);
      break;

    case 'ticket_reply':
      await bot.api.sendMessage(event.telegramId, `💬 Support reply:\n\n${event.text}`, {
        reply_markup: shopKeyboard('tickets'),
      });
      break;

    case 'broadcast':
      await broadcast(event.recipients, event.text);
      break;
  }
}

/** Sequential send with a tiny delay to respect Telegram rate limits. */
async function broadcast(recipients: number[], text: string): Promise<void> {
  for (const id of recipients) {
    try {
      await bot.api.sendMessage(id, text);
    } catch (err) {
      console.warn(`broadcast to ${id} failed`, (err as Error).message);
    }
    await new Promise((r) => setTimeout(r, 40)); // ~25 msg/s
  }
}
