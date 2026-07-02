import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  BOT_TOKEN: z.string().min(1, 'BOT_TOKEN is required (get it from @BotFather)'),
  MINIAPP_URL: z.string().url().default('https://example.com'),
  NOTIFY_PORT: z.coerce.number().default(4001),
  BOT_NOTIFY_SECRET: z.string().default('change-me-shared-secret'),
  ADMIN_CHAT_ID: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid bot env:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parsed.data;
