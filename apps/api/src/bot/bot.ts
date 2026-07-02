import { Bot, InlineKeyboard } from 'grammy';
import { env } from '../config/env.js';

/** The Telegram bot runs in-process with the API. Null if no BOT_TOKEN is set. */
export const bot = env.BOT_TOKEN ? new Bot(env.BOT_TOKEN) : null;

/** Live mini app URL (Vercel). Used unless a valid MINIAPP_URL env override is set. */
const PROD_MINIAPP_URL = 'https://ecommerce-tg-bot.vercel.app';

function miniappBase(): string {
  const u = env.MINIAPP_URL;
  // Use the env value only if it's a real https URL (not the default/placeholder
  // or a dead dev tunnel); otherwise fall back to the live production URL.
  if (u && u.startsWith('https://') && !u.includes('example.com') && !u.includes('trycloudflare')) {
    return u.replace(/\/$/, '');
  }
  return PROD_MINIAPP_URL;
}

/** Inline keyboard with the "Open Shop" WebApp button. */
export function shopKeyboard(startParam?: string): InlineKeyboard {
  const base = miniappBase();
  const url = startParam ? `${base}?startapp=${encodeURIComponent(startParam)}` : base;
  return new InlineKeyboard().webApp('🛒 Open Shop', url);
}

if (bot) {
  bot.command('start', async (ctx) => {
    const payload = ctx.match?.toString().trim() || undefined; // deep-link payload
    await ctx.reply(
      `👋 Welcome to *Zonaet*!\n\nBrowse digital goods and pay with TON — tap the button below to open the shop.`,
      { parse_mode: 'Markdown', reply_markup: shopKeyboard(payload) },
    );
  });

  bot.command('help', async (ctx) => {
    await ctx.reply(
      'ℹ️ *Zonaet help*\n\n' +
        '• /start — open the shop\n' +
        '• /orders — view your orders (opens the app)\n' +
        '• Send a message to reach support.\n',
      { parse_mode: 'Markdown', reply_markup: shopKeyboard() },
    );
  });

  bot.command('orders', async (ctx) => {
    await ctx.reply('🧾 Your orders are in the app:', { reply_markup: shopKeyboard('orders') });
  });

  // Forward free-text messages to the admin chat as a lightweight support relay.
  bot.on('message:text', async (ctx) => {
    if (!env.ADMIN_CHAT_ID) return;
    const u = ctx.from;
    const handle = u.username ? `@${u.username}` : `${u.first_name ?? ''} (${u.id})`;
    await ctx.api.sendMessage(env.ADMIN_CHAT_ID, `📨 Support message from ${handle}:\n\n${ctx.message.text}`);
    await ctx.reply('✅ Received — our team will get back to you. You can also open a ticket in the app.', {
      reply_markup: shopKeyboard('tickets'),
    });
  });
}

/** Register the visible command menu. */
export async function registerCommands(): Promise<void> {
  if (!bot) return;
  await bot.api.setMyCommands([
    { command: 'start', description: 'Open the shop' },
    { command: 'orders', description: 'View your orders' },
    { command: 'help', description: 'Help & support' },
  ]);
}
