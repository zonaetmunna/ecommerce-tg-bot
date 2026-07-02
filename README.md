# ecommerce-tg-bot

**Zonaet** — a Telegram Mini App shop for **digital goods** with **TON payments**, built as a pnpm monorepo.

📄 **Feature spec:** [`docs/MVP.md`](docs/MVP.md)
📘 **Development guide:** [`docs/development.md`](docs/development.md)
🚀 **Deployment guide:** [`docs/deploy.md`](docs/deploy.md)

## Structure

```
apps/
  miniapp/   Customer Mini App   (React + Vite + @telegram-apps/sdk-react + Tailwind)
  admin/     Admin panel         (React + Vite + Tailwind + TanStack Query)
  api/       Backend REST API    (Node + Express + MongoDB/Mongoose)
             ↳ the Telegram bot (grammY) runs IN-PROCESS here:
               webhook in production, long-polling in local dev
packages/
  shared/    @ecommerce-tg-bot/shared — Zod schemas + TS types (single source of truth)
```

> The bot is part of `apps/api` (one service), so it deploys free on a single Render instance.

## Quick start

```bash
# 1. install everything
pnpm install

# 2. copy env templates and fill them in
cp apps/api/.env.example     apps/api/.env
cp apps/admin/.env.example   apps/admin/.env
cp apps/miniapp/.env.example apps/miniapp/.env

# 3. build the shared types package first
pnpm build:shared

# 4. seed the database (demo admin + categories + products + stock)
pnpm seed          # admin login: admin@ecommerce-tg-bot.local / admin12345

# 5. run (all in parallel, or individually)
pnpm dev           # or: dev:api / dev:miniapp / dev:admin
```

Ports: API `4000` · miniapp `5173` · admin `5174`.

## What you provide (env)

- `BOT_TOKEN` from [@BotFather](https://t.me/BotFather) (also verifies Mini App initData)
- `MONGODB_URI` — local Mongo or MongoDB Atlas
- `MINIAPP_URL` — public HTTPS URL of the mini app (for the bot's "Open Shop" button)
- `TON_WALLET_ADDRESS` + `TON_API_KEY` (testnet or mainnet) for payments

See each app's `.env.example` for the full list. Secrets live only in `.env` files (git-ignored).

## Deploy (free)

Frontends → **Vercel**, backend (API + bot) → **Render** (one service), database → **MongoDB Atlas**. No card, no domain required. Full click-by-click in [`docs/deploy.md`](docs/deploy.md).
