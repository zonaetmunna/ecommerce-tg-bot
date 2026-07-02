import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://localhost:5174')
    .transform((s) => s.split(',').map((o) => o.trim()).filter(Boolean)),

  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/zonaet'),

  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  BOT_TOKEN: z.string().default(''),
  ALLOW_INSECURE_TELEGRAM_AUTH: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  BOT_NOTIFY_URL: z.string().default(''),
  BOT_NOTIFY_SECRET: z.string().default(''),

  TON_WALLET_ADDRESS: z.string().default(''),
  TON_API_BASE: z.string().default('https://toncenter.com/api/v2'),
  TON_API_KEY: z.string().default(''),
  TON_USD_RATE: z.coerce.number().default(5),

  ADMIN_EMAIL: z.string().default('admin@zonaet.local'),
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
