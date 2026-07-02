import { Bot, InlineKeyboard } from 'grammy';
import { config } from './config.js';

export const bot = new Bot(config.BOT_TOKEN);

/** Inline keyboard with the "Open Shop" WebApp button. */
export function shopKeyboard(startParam?: string): InlineKeyboard {
  const url = startParam ? `${config.MINIAPP_URL}?startapp=${encodeURIComponent(startParam)}` : config.MINIAPP_URL;
  return new InlineKeyboard().webApp('🛒 Open Shop', url);
}

bot.command('start', async (ctx) => {
  // deep-link payload, e.g. t.me/bot?start=product_123
  const payload = ctx.match?.toString().trim() || undefined;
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
  if (!config.ADMIN_CHAT_ID) return;
  const u = ctx.from;
  const handle = u.username ? `@${u.username}` : `${u.first_name ?? ''} (${u.id})`;
  await ctx.api.sendMessage(
    config.ADMIN_CHAT_ID,
    `📨 Support message from ${handle}:\n\n${ctx.message.text}`,
  );
  await ctx.reply('✅ Received — our team will get back to you. You can also open a ticket in the app.', {
    reply_markup: shopKeyboard('tickets'),
  });
});

/** Register the visible command menu. */
export async function registerCommands() {
  await bot.api.setMyCommands([
    { command: 'start', description: 'Open the shop' },
    { command: 'orders', description: 'View your orders' },
    { command: 'help', description: 'Help & support' },
  ]);
}
