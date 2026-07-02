import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';
import { mountWebhook } from './bot/setup.js';

export function createApp() {
  const app = express();

  // Auth is via Bearer JWT (no cookies), so reflecting any origin is safe here
  // and avoids cross-origin coordination between the Vercel frontends and this API.
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  // Telegram bot webhook (production only; no-op in local long-polling dev)
  mountWebhook(app);

  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
