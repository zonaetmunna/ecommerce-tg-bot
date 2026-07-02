import express from 'express';
import cors from 'cors';
import { env, isProd } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';
import { mountWebhook } from './bot/setup.js';

export function createApp() {
  const app = express();

  app.use(
    cors(
      isProd
        ? {
            // production: only allow whitelisted origins
            origin: (origin, cb) => {
              if (!origin || env.CORS_ORIGINS.includes(origin)) return cb(null, true);
              cb(new Error(`CORS blocked: ${origin}`));
            },
            credentials: true,
          }
        : // development: reflect any origin (lets tunnels / devices connect)
          { origin: true, credentials: true },
    ),
  );
  app.use(express.json({ limit: '1mb' }));

  // Telegram bot webhook (production only; no-op in local long-polling dev)
  mountWebhook(app);

  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
