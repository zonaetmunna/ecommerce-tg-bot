import { webhookCallback } from 'grammy';
import type { Express } from 'express';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { bot, registerCommands } from './bot.js';

/** Secret path Telegram posts updates to (webhook mode). */
export const WEBHOOK_PATH = `/telegram/${env.BOT_WEBHOOK_SECRET}`;

function baseUrl(): string {
  return (env.WEBHOOK_URL || env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
}

/** Webhook mode when a public base URL is available (e.g. on Render); else long polling. */
export function isWebhookMode(): boolean {
  return !!bot && baseUrl().length > 0;
}

/** Mount the webhook route. Call inside createApp() BEFORE notFound. No-op unless webhook mode. */
export function mountWebhook(app: Express): void {
  if (!bot || !isWebhookMode()) return;
  app.use(WEBHOOK_PATH, webhookCallback(bot, 'express', { secretToken: env.BOT_WEBHOOK_SECRET }));
}

/** Start the bot: webhook in production, long polling in local dev. */
export async function startBot(): Promise<void> {
  if (!bot) {
    logger.warn('BOT_TOKEN not set — Telegram bot disabled');
    return;
  }
  await registerCommands();

  if (isWebhookMode()) {
    const url = `${baseUrl()}${WEBHOOK_PATH}`;
    await bot.api.setWebhook(url, { secret_token: env.BOT_WEBHOOK_SECRET, drop_pending_updates: true });
    logger.info(`🤖 Bot webhook set → ${url}`);
  } else {
    await bot.api.deleteWebhook({ drop_pending_updates: true }).catch(() => undefined);
    void bot.start({ onStart: (i) => logger.info(`🤖 Bot @${i.username} running (long polling)`) });
  }
}
