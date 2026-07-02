import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://localhost:5174')
    .transform((s) => s.split(',').map((o) => o.trim()).filter(Boolean)),

  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/ecommerce-tg-bot'),

  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  BOT_TOKEN: z.string().default(''),
  ALLOW_INSECURE_TELEGRAM_AUTH: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // Bot (runs in-process with the API)
  MINIAPP_URL: z.string().default('https://example.com'),
  ADMIN_CHAT_ID: z.string().optional(),
  // Public base URL for webhook mode. WEBHOOK_URL, else Render's auto RENDER_EXTERNAL_URL.
  // When one is set the bot uses webhooks; otherwise it long-polls (local dev).
  WEBHOOK_URL: z.string().default(''),
  RENDER_EXTERNAL_URL: z.string().default(''),
  BOT_WEBHOOK_SECRET: z.string().default('ecommerce-tg-bot-webhook-secret'),

  TON_WALLET_ADDRESS: z.string().default(''),
  TON_API_BASE: z.string().default('https://toncenter.com/api/v2'),
  TON_API_KEY: z.string().default(''),
  TON_USD_RATE: z.coerce.number().default(5),

  ADMIN_EMAIL: z.string().default('admin@ecommerce-tg-bot.local'),
  ADMIN_PASSWORD: z.string().default('admin12345'),
  ADMIN_NAME: z.string().default('Owner'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
