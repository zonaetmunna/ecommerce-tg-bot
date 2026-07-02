import type { BotNotifyEvent } from '@ecommerce-tg-bot/shared';
import { logger } from '../config/logger.js';
import { handleNotify } from '../bot/notify.js';

/**
 * DM a user (or broadcast) about an order/ticket event. The bot runs in the
 * same process, so this calls it directly. Fire-and-forget: a failed
 * notification must never break the API request that triggered it.
 */
export async function notifyBot(event: BotNotifyEvent): Promise<void> {
  try {
    await handleNotify(event);
  } catch (err) {
    logger.error('notifyBot failed', event.type, err);
  }
}
