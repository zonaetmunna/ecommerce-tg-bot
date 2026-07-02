import type { BotNotifyEvent } from '@zonaet/shared';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

/**
 * Ask the bot process to DM a user (or broadcast). Fire-and-forget: a failed
 * notification must never break the API request that triggered it.
 */
export async function notifyBot(event: BotNotifyEvent): Promise<void> {
  if (!env.BOT_NOTIFY_URL) {
    logger.warn('BOT_NOTIFY_URL not set; skipping bot notification', event.type);
    return;
  }
  try {
    await fetch(env.BOT_NOTIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-bot-secret': env.BOT_NOTIFY_SECRET,
      },
      body: JSON.stringify(event),
    });
  } catch (err) {
    logger.error('notifyBot failed', event.type, err);
  }
}
