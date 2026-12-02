# TON Digital Store — Telegram Mini App

A Telegram Mini App shop where customers buy digital goods (license keys, accounts, files) and pay in TON. Goods are delivered inside the app as soon as the payment is confirmed on-chain.

![CI](https://github.com/zonaetmunna/ecommerce-tg-bot/actions/workflows/ci.yml/badge.svg)

## What it does

- **Shop inside Telegram** — browse categories and products, add to cart, check out, and view orders, all in a Mini App opened from the bot.
- **TON payments** — each order gets a unique payment comment; the customer pays via a `ton://` link or QR code, and the API checks the TON blockchain (toncenter) for a matching transfer.
- **Instant digital delivery** — every product has a pool of stock items; buying reserves them, and payment marks them sold and reveals their content to the buyer.
- **Telegram bot** (grammY) — `/start` opens the shop, sends order and payment updates by DM, and forwards free-text messages to an admin support chat.
- **Admin panel** — dashboard stats, product/category/stock management, orders (confirm, cancel, refund), support tickets, users, and broadcast messages to all users.

## Architecture

```mermaid
flowchart LR
  U[Customer in Telegram] -->|/start| BOT[grammY bot]
  BOT -->|Open Shop button| MA[Mini App<br/>React + Vite]
  MA -->|REST + JWT| API[Express API]
  AD[Admin panel<br/>React + Vite] -->|REST + JWT| API
  API --- BOT
  API --> DB[(MongoDB)]
  API -->|verify payment| TON[TON blockchain<br/>toncenter API]
  MA -->|ton:// transfer| TON
```

The bot runs **in the same process** as the API, so the whole backend is one service. It uses a webhook in production and long polling in local development.

## Tech stack

| Area | Tech |
| --- | --- |
| Mini App | React 18, Vite, TypeScript, `@telegram-apps/sdk-react`, Tailwind CSS, shadcn/ui (Radix), TanStack Query, Zustand, TON Connect UI |
| Admin panel | React 18, Vite, TypeScript, Tailwind CSS, TanStack Query, React Router |
| API | Node.js 20+, Express, Mongoose (MongoDB), Zod, JWT, bcryptjs |
| Bot | grammY (webhook in prod, long polling in dev) |
| Payments | TON — toncenter HTTP API for transaction lookup |
| Shared | `@ecommerce-tg-bot/shared` — Zod schemas and TypeScript types used by all apps |
| Tooling | pnpm workspaces, GitHub Actions, Render, Vercel |

## Key engineering decisions

- **Telegram `initData` is verified on the server.** The API checks the HMAC-SHA256 signature with the bot token (constant-time compare) and rejects data older than 24 hours before issuing a customer JWT (`apps/api/src/utils/telegram.ts`).
- **Payment matching by unique memo.** Each order gets a random `ZONAET-XXXXXXXX` comment. Payment is accepted only when an incoming transfer has that exact comment and at least the required amount (`apps/api/src/services/ton.service.ts`). Re-checking an already delivered order returns it unchanged.
- **Stock reservation with expiry.** Creating an order reserves stock items; if reservation fails, the order is rolled back. Orders have a 30-minute payment window; a payment check on an expired order cancels it and returns its stock to the pool.
- **One schema, three apps.** Request validation (Zod) and types live in `packages/shared`, so the API, Mini App, and admin panel cannot drift apart.
- **Bot notifications never break requests.** Notifications are fire-and-forget with error logging, so a Telegram API failure does not fail an order.

## Project structure

```text
apps/
  api/        Express REST API + in-process grammY bot
    src/bot/        bot commands, webhook/polling setup, notifications
    src/routes/     auth, products, categories, stock, orders, tickets, admin
    src/services/   TON payment check, stock fulfillment
  miniapp/    Customer Mini App (shop, cart, checkout, orders, tickets, settings)
  admin/      Admin panel (dashboard, products, orders, tickets, users, broadcast)
packages/
  shared/     Zod schemas, DTOs, constants
docs/         MVP spec, development and deployment guides
render.yaml   Render blueprint for the backend
```

## Getting started

**Prerequisites:** Node.js 20+, pnpm 9+, MongoDB (local or Atlas), a bot token from [@BotFather](https://t.me/BotFather).

```bash
pnpm install

cp apps/api/.env.example     apps/api/.env
cp apps/admin/.env.example   apps/admin/.env
cp apps/miniapp/.env.example apps/miniapp/.env

pnpm build:shared   # build the shared package first
pnpm seed           # demo admin, categories, products, and stock
pnpm dev            # all apps in parallel (or dev:api / dev:miniapp / dev:admin)
```

Ports: API `4000`, Mini App `5173`, admin `5174`.

### Environment variables (`apps/api/.env`)

| Variable | Description |
| --- | --- |
| `PORT`, `NODE_ENV` | Server port and mode |
| `CORS_ORIGINS` | Comma-separated allowed origins (Mini App + admin) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Signing secret and lifetime for customer/admin tokens |
| `BOT_TOKEN` | Telegram bot token (also used to verify `initData`) |
| `ALLOW_INSECURE_TELEGRAM_AUTH` | `true` only for local browser testing without real `initData` |
| `MINIAPP_URL` | Public HTTPS URL of the Mini App (bot's "Open Shop" button) |
| `ADMIN_CHAT_ID` | Optional chat that receives support messages |
| `WEBHOOK_URL`, `BOT_WEBHOOK_SECRET` | Webhook base URL (blank = long polling) and secret token |
| `TON_WALLET_ADDRESS` | Wallet that receives payments |
| `TON_API_BASE`, `TON_API_KEY` | toncenter endpoint (mainnet or testnet) and API key |
| `TON_USD_RATE` | Fixed USD→TON conversion rate |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Admin account created by `pnpm seed` |

The Mini App and admin panel need only `VITE_API_URL` (the API base URL).

### Other commands

```bash
pnpm build       # build all packages
pnpm typecheck   # type-check all packages
```

## Deployment

- **Backend (API + bot):** one Render web service defined in [`render.yaml`](render.yaml). Health check at `/api/health`. Render sets `RENDER_EXTERNAL_URL`, which switches the bot to webhook mode.
- **Frontends:** the Mini App and admin panel deploy to Vercel through [`.github/workflows/deploy-frontends.yml`](.github/workflows/deploy-frontends.yml) on pushes to `main`.
- **Database:** MongoDB Atlas.
- **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) builds the shared package, then type-checks and builds every app on each push and pull request.

Step-by-step guides: [`docs/development.md`](docs/development.md), [`docs/deploy.md`](docs/deploy.md). Full feature spec: [`docs/MVP.md`](docs/MVP.md).

---

Built by Md. Zonaet Hossain Munna — [LinkedIn](https://www.linkedin.com/in/md-zonaet-hossain-munna-22b909216/)
