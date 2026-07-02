# Zonaet — Telegram Mini App E-commerce (Digital Goods · TON)

A Telegram Mini App shop for **digital goods** with **TON payments**, built as a pnpm monorepo.

📄 **Full feature spec:** [`docs/MVP.md`](docs/MVP.md)
📘 **Development guide:** [`docs/development.md`](docs/development.md)

## Structure

```
apps/
  miniapp/   Customer Mini App   (React + Vite + @telegram-apps/sdk-react + shadcn/ui)
  admin/     Admin panel         (React + Vite + shadcn/ui)
  api/       Backend REST API    (Node + Express + MongoDB/Mongoose)
  bot/       Telegram bot        (Node + grammY)
packages/
  shared/    Shared TS types + Zod schemas (single source of truth for data model)
```

## Quick start

```bash
# 1. install everything
pnpm install

# 2. copy env templates and fill them in
cp apps/api/.env.example  apps/api/.env
cp apps/bot/.env.example  apps/bot/.env
cp apps/admin/.env.example apps/admin/.env
cp apps/miniapp/.env.example apps/miniapp/.env   # if present

# 3. build shared package (types) first
pnpm build:shared

# 4. seed the database (demo admin + products)
pnpm seed

# 5. run everything (or use dev:api / dev:bot / dev:miniapp / dev:admin)
pnpm dev
```

## What you need to provide
- `BOT_TOKEN` from [@BotFather](https://t.me/BotFather)
- A Mini App URL registered in BotFather (menu button / `/newapp`)
- Shop `TON_WALLET_ADDRESS` + a TON API key
- `MONGODB_URI` (local Mongo or Atlas)

See each app's `.env.example` for the full list.
