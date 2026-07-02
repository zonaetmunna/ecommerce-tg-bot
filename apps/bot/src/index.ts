import { bot, registerCommands } from './bot.js';
import { createNotifyServer } from './notifyServer.js';
import { config } from './config.js';

async function main() {
  // 1. Start the notify server (API -> bot DM bridge)
  const notifyApp = createNotifyServer();
  notifyApp.listen(config.NOTIFY_PORT, () => {
    console.log(`🔔 Bot notify server on http://localhost:${config.NOTIFY_PORT}/notify`);
  });

  // 2. Register command menu, then start long-polling
  await registerCommands();
  console.log('🤖 Zonaet bot starting (long polling)…');
  await bot.start({
    onStart: (info) => console.log(`✅ Bot @${info.username} is running`),
  });
}

main().catch((err) => {
  console.error('Fatal bot error', err);
  process.exit(1);
});
