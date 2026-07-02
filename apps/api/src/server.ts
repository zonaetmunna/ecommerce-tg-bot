import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { startBot } from './bot/setup.js';

async function main() {
  await connectDB();
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info(`🚀 API listening on http://localhost:${env.PORT}/api (${env.NODE_ENV})`);
  });
  // Start the in-process Telegram bot (webhook in prod, long polling in dev)
  await startBot();
}

main().catch((err) => {
  logger.error('Fatal startup error', err);
  process.exit(1);
});
