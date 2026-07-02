# Zonaet — Development Guide

Everything you need to develop, run, test, and deploy **Zonaet** — a Telegram Mini App e‑commerce for **digital goods** paid with **TON**.

- Product spec / feature list → [`MVP.md`](MVP.md)
- This file → the full "how it works & how to run it" reference.

---

## Table of contents
1. [What it is](#1-what-it-is)
2. [Architecture & folder structure](#2-architecture--folder-structure)
3. [Tech stack](#3-tech-stack)
4. [Data model](#4-data-model)
5. [How the pieces talk (flows)](#5-how-the-pieces-talk-flows)
6. [Prerequisites](#6-prerequisites)
7. [First‑time setup](#7-first-time-setup)
8. [Environment variables](#8-environment-variables)
9. [Running everything (dev)](#9-running-everything-dev)
10. [Current live dev state](#10-current-live-dev-state)
11. [Seed data & credentials](#11-seed-data--credentials)
12. [API reference](#12-api-reference)
13. [Theming (Telegram light/dark)](#13-theming-telegram-lightdark)
14. [TON payments (testnet)](#14-ton-payments-testnet)
15. [Testing the end‑to‑end flow](#15-testing-the-end-to-end-flow)
16. [Exposing to Telegram (tunnel)](#16-exposing-to-telegram-tunnel)
17. [Deployment (production)](#17-deployment-production)
18. [Project status](#18-project-status)
19. [Troubleshooting](#19-troubleshooting)

---

## 1. What it is
A **Telegram Mini App** shop that sells **digital goods** (accounts, keys, gift cards, files) with **instant delivery** and **TON crypto** payment. Four apps share one data model:

| App | Who uses it | Where |
|-----|-------------|-------|
| **miniapp** | Customers, inside Telegram | `apps/miniapp` |
| **admin** | Shop owner/staff | `apps/admin` |
| **api** | Backend for all clients | `apps/api` |
| **bot** | Telegram entry point + notifications | `apps/bot` |

**Digital‑goods model:** a `Product` is a listing; its stock is a pile of `StockItem`s, each holding one secret payload. Buying reserves items; on payment they're marked sold and their payload is **revealed to the buyer** (delivery = reveal, no shipping).

---

## 2. Architecture & folder structure
A **pnpm workspace monorepo**:

```
ecommerce-tg-bot/
├── apps/
│   ├── miniapp/     Customer Mini App  — React 18 + Vite + @telegram-apps/sdk-react + Tailwind
│   ├── admin/       Admin panel        — React 18 + Vite + Tailwind + TanStack Query
│   ├── api/         REST API           — Node + Express + Mongoose (MongoDB)
│   └── bot/         Telegram bot       — grammY  (+ a small notify HTTP server)
├── packages/
│   └── shared/      @ecommerce-tg-bot/shared     — Zod schemas + TS types + BotNotifyEvent (one source of truth)
├── docs/MVP.md      Feature list / spec
├── development.md   This file
├── package.json     Workspace scripts
└── pnpm-workspace.yaml
```

Package names: `@ecommerce-tg-bot/api`, `@ecommerce-tg-bot/bot`, `@ecommerce-tg-bot/miniapp`, `@ecommerce-tg-bot/admin`, `@ecommerce-tg-bot/shared`.

> **Rule:** all cross‑app types live in `@ecommerce-tg-bot/shared` so the bot, API, admin, and mini app never drift. **Build it before typechecking others** (`pnpm build:shared`).

---

## 3. Tech stack
- **Language:** TypeScript everywhere (ESM).
- **Frontends:** React 18, Vite 6, Tailwind CSS, shadcn/ui primitives, TanStack Query, Zustand (cart), React Router.
- **Telegram:** `@telegram-apps/sdk-react`, `@telegram-apps/telegram-ui`, `@tonconnect/ui-react`, `qrcode.react`.
- **Backend:** Express 4, Mongoose 8, Zod, JWT (`jsonwebtoken`), bcryptjs.
- **Bot:** grammY (long polling).
- **Runtime:** Node ≥ 20, pnpm ≥ 9. Dev servers via `tsx watch` / `vite`.

---

## 4. Data model
Defined as Zod schemas + inferred types in `packages/shared`, persisted via Mongoose models in `apps/api/src/models`.

- **User** (customer): `telegramId`, `username`, `firstName`, `lastName`, `photoUrl`, `languageCode`, `isPremium`, `isBanned`, `tonWallet?`, `lastSeenAt`, timestamps
- **AdminUser**: `email`, `passwordHash`, `name`, `role` (`superadmin` | `admin`)
- **Category**: `title`, `slug`, `description?`, `image?`, `sortOrder`, `isActive`
- **Product**: `title`, `slug`, `description`, `categoryId`, `price`, `currency`, `images[]`, `tags[]`, `isActive` (+ derived `stock` count)
- **StockItem**: `productId`, `payload` (the secret), `status` (`available`|`reserved`|`sold`), `orderId?`
- **Order**: `userId`, `items[{ productId, titleSnapshot, priceSnapshot, qty }]`, `subtotal`, `total`, `currency`, `status` (`pending_payment`|`paid`|`delivered`|`cancelled`|`refunded`), `payment{ method, address, amountTon, comment, txHash?, paidAt? }`, `deliveredItems[]`, `expiresAt`
- **Ticket**: `userId`, `subject`, `status` (`open`|`pending`|`closed`), `messages[{ sender, text, createdAt }]`

---

## 5. How the pieces talk (flows)
```
Customer ─▶ Bot (/start) ─▶ "Open Shop" WebApp button ─▶ Mini App
                                                            │  (Telegram initData)
Mini App / Admin ──────────▶  API (Express)  ──────────▶ MongoDB
                                   │  ├─ verifies initData HMAC (customer auth)
                                   │  ├─ verifies TON payment (toncenter)
                                   │  └─ POST /notify ─▶ Bot ─▶ DMs the customer
```

- **Customer auth:** Mini App sends Telegram `initData`; API verifies its HMAC with `BOT_TOKEN` → issues a customer JWT.
- **Admin auth:** email + password → admin JWT.
- **Delivery:** when an order is paid, reserved StockItems flip to `sold`, their payloads are copied to `order.deliveredItems` and shown in the app; the API tells the bot to DM the buyer.

---

## 6. Prerequisites
- **Node.js ≥ 20** and **pnpm ≥ 9** (`npm i -g pnpm`)
- **MongoDB** (local service or Atlas)
- A **Telegram bot** (token from @BotFather) — created: **@ZonaetShop_bot**
- For payments: a **TON wallet** + **toncenter API key** (testnet for testing)

---

## 7. First‑time setup
```bash
pnpm install                 # install all workspaces

# copy env templates (already done in this project; see section 8)
cp apps/api/.env.example     apps/api/.env
cp apps/bot/.env.example     apps/bot/.env
cp apps/admin/.env.example   apps/admin/.env
cp apps/miniapp/.env.example apps/miniapp/.env

pnpm build:shared            # build @ecommerce-tg-bot/shared first
pnpm seed                    # demo admin + categories + products + stock
```

---

## 8. Environment variables
Each app reads its own `.env` (git‑ignored). `.env.example` files document every key.

### `apps/api/.env`
| Var | Meaning |
|-----|---------|
| `PORT` | API port (default `4000`) |
| `NODE_ENV` | `development` \| `production` (prod tightens CORS) |
| `CORS_ORIGINS` | comma list of allowed browser origins |
| `MONGODB_URI` | Mongo connection string |
| `JWT_SECRET` | signs customer + admin JWTs (generated) |
| `JWT_EXPIRES_IN` | token lifetime (`7d`) |
| `BOT_TOKEN` | @BotFather token — also used to verify Mini App initData |
| `ALLOW_INSECURE_TELEGRAM_AUTH` | `true` allows browser testing without real initData (**dev only**) |
| `BOT_NOTIFY_URL` | where the API posts events for the bot (`http://localhost:4001/notify`) |
| `BOT_NOTIFY_SECRET` | shared secret between API and bot |
| `TON_WALLET_ADDRESS` | shop's receiving wallet |
| `TON_API_BASE` | `https://toncenter.com/api/v2` or `https://testnet.toncenter.com/api/v2` |
| `TON_API_KEY` | toncenter API key (verify payments) |
| `TON_USD_RATE` | fixed TON/USD rate for MVP (`5`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | seed admin login |

### `apps/bot/.env`
`BOT_TOKEN` · `MINIAPP_URL` (public HTTPS URL of the mini app) · `NOTIFY_PORT` (`4001`) · `BOT_NOTIFY_SECRET` (must match API) · `ADMIN_CHAT_ID` (optional, receives support messages)

### `apps/admin/.env` and `apps/miniapp/.env`
`VITE_API_URL` — the API base. Admin uses `http://localhost:4000/api`. The **mini app uses `/api`** (relative), which Vite proxies to the backend so the app works through a single tunnel URL.

> Secrets (bot token, JWT secret, notify secret) are already filled in the local `.env` files. Never commit them.

---

## 9. Running everything (dev)
From the repo root:

```bash
pnpm dev            # runs all apps in parallel
# or individually:
pnpm dev:api        # API      → http://localhost:4000/api
pnpm dev:admin      # admin    → http://localhost:5174
pnpm dev:miniapp    # mini app → http://localhost:5173
pnpm dev:bot        # bot (long polling) + notify server on :4001
pnpm seed           # (re)seed demo data
pnpm build          # build all
pnpm typecheck      # typecheck all
```

**Ports:** API `4000` · miniapp `5173` · admin `5174` · bot‑notify `4001` · MongoDB `27017`.

---

## 10. Current live dev state
Set up during development on this machine:

- **MongoDB:** the installed Windows service (`MongoDB` 6.0) was stopped; we run a **temporary `mongod`** on `27017` with a temp data dir. For a permanent DB, run `net start MongoDB` (Administrator) and re‑seed.
- **Bot:** **@ZonaetShop_bot** — token set & verified, running (long polling).
- **Tunnel:** a **cloudflared quick tunnel** exposes the mini app over HTTPS. ⚠️ **The `*.trycloudflare.com` URL is ephemeral** — it changes on restart; when it does, update `apps/bot/.env` → `MINIAPP_URL` and restart the bot.
- **TON:** **testnet** (`TON_WALLET_ADDRESS` set, `TON_API_BASE=testnet.toncenter.com`), `TON_API_KEY` pending.

---

## 11. Seed data & credentials
`pnpm seed` creates:
- **Admin:** `admin@ecommerce-tg-bot.local` / `admin12345` (change via `apps/api/.env`)
- **Categories:** Accounts, Gift Cards, Software Keys
- **Products:** 4 demo products, each with stock items

Admin panel login → http://localhost:5174

---

## 12. API reference
Base URL: `/api`. Customer routes need a customer JWT (`Authorization: Bearer …`); admin routes need an admin JWT.

**Auth**
- `POST /auth/telegram` — body `{ initData }` → `{ token, user }`
- `POST /auth/admin/login` — body `{ email, password }` → `{ token, user }`

**Categories**
- `GET /categories` — public list
- `POST /categories` · `PATCH /categories/:id` · `DELETE /categories/:id` — admin

**Products**
- `GET /products?category=&search=&page=&pageSize=` — public, includes `stock`
- `GET /products/:slug` — public detail (slug or id)
- `POST /products` · `PATCH /products/:id` · `DELETE /products/:id` — admin

**Stock (admin)**
- `POST /stock` — body `{ productId, payloads: string[] }`
- `GET /stock/:productId` — counts (available/reserved/sold)

**Orders**
- `POST /orders` — customer checkout `{ items:[{productId, qty}] }` → order + payment intent
- `GET /orders/mine` · `GET /orders/:id` — customer
- `POST /orders/:id/verify-payment` — customer; checks TON, delivers if paid
- `GET /orders/admin/all?status=` — admin list
- `PATCH /orders/admin/:id/status` — admin set status (delivered/paid → delivers; cancel/refund → releases stock)

**Tickets**
- `POST /tickets` · `GET /tickets/mine` · `POST /tickets/:id/reply` — customer
- `GET /tickets/admin/all` · `POST /tickets/admin/:id/reply` — admin (reply DMs the user)

**Admin**
- `GET /admin/dashboard` — stats
- `GET /admin/users` · `PATCH /admin/users/:id/ban`
- `POST /admin/broadcast` — DM all users via the bot

**Health**
- `GET /health` → `{ ok: true, service: 'ecommerce-tg-bot-api' }`

---

## 13. Theming (Telegram light/dark)
The mini app follows the user's **Telegram theme** automatically.
- `src/lib/theme.ts` (`useTelegramTheme`) reads Telegram theme params and writes `--app-*` CSS variables (as `R G B` triplets) on `<html>`, and toggles a `.dark` class.
- `tailwind.config.js` maps semantic tokens to `rgb(var(--app-*) / <alpha-value>)`.
- Shared UI kit: `src/components/shop/kit.tsx` (`Screen`, `BottomBar`, `Loading`, `Spinner`, `Alert`, `EmptyState`).

> **Do not hardcode raw colors** in screens — use theme tokens (`bg-card`, `bg-background`, `text-muted-foreground`, `bg-primary`, `border-border`) or the `Alert` kit. Accent tints may use `green/amber/blue-500/xx` with `dark:` variants.

---

## 14. TON payments (testnet)
Currently on **testnet** for safe testing.

1. **Wallet:** shop address is set in `apps/api/.env`. In **Tonkeeper**, enable testnet so the address is active there.
2. **API key:** get a testnet key from **@tonapibot** on Telegram → paste into `TON_API_KEY` → restart the API.
3. **Test coins:** **@testgiver_ton_bot** sends free test TON to your address.
4. **How verify works:** `apps/api/src/services/ton.service.ts` queries toncenter for recent inbound txs and matches **amount + comment** to the order. Price (USD) → TON via `TON_USD_RATE`.

Go live later: swap in mainnet wallet + key and set `TON_API_BASE=https://toncenter.com/api/v2`.

---

## 15. Testing the end‑to‑end flow
1. Ensure API, miniapp, admin, bot, mongod are running (section 9–10).
2. In Telegram open **@ZonaetShop_bot** → `/start` → **🛒 Open Shop**.
3. Browse → add to cart → **Checkout** → an order is created with a TON amount + address + **comment**.
4. Pay the amount **with the exact comment** (testnet), then tap **"I've paid"**.
5. The API verifies on‑chain → order becomes **delivered** → content revealed in the app + bot DM.
   - No TON key yet? Confirm the order manually in **Admin → Orders → set delivered** (same delivery + DM happens).

---

## 16. Exposing to Telegram (tunnel)
The Mini App needs a public **HTTPS** URL. For quick testing we use a **cloudflared quick tunnel** (no account):

```bash
cloudflared tunnel --url http://localhost:5173
```
It prints a `https://<random>.trycloudflare.com` URL. Put that in `apps/api/.env` → `MINIAPP_URL`, restart the API. The mini app calls `/api`, which Vite proxies to the local API — so one tunnel covers both.

⚠️ Quick‑tunnel URLs change each run. For a stable URL use a **named Cloudflare tunnel** (needs a Cloudflare account + a domain) or deploy.

---

## 17. Deployment (production) — all free, no card, no domain
The **bot runs inside the API** (webhook in production), so the whole backend is **one service**. Full click‑by‑click steps live in [`deploy.md`](deploy.md); this is the summary.

**Free stack**
| Part | Host | Notes |
|------|------|-------|
| Frontends (miniapp + admin) | **Vercel** | 2 projects from the **same** repo; Root Directories `apps/miniapp` and `apps/admin` (each has its own `vercel.json`) |
| Backend (API + bot) | **Render** free web service | one service via `render.yaml` (`rootDir: apps/api`); bot uses **webhook** via Render's auto `RENDER_EXTERNAL_URL` |
| Database | **MongoDB Atlas** M0 | **Network Access → `0.0.0.0/0`** so Render can connect |
| Keep‑alive | **cron-job.org** | ping `…/api/health` every ~10 min so the free service doesn't sleep |

**Order & wiring**
1. **Atlas** — create cluster + DB user, allow `0.0.0.0/0`, copy the URI → `MONGODB_URI` (append db name `ecommerce-tg-bot`).
2. **Render → Blueprint** (reads `render.yaml`) → fill the secret env vars (`MONGODB_URI`, `JWT_SECRET`, `BOT_TOKEN`, `BOT_WEBHOOK_SECRET`, `MINIAPP_URL`, `CORS_ORIGINS`, `TON_*`, `ADMIN_*`). Build uses Render's **built‑in pnpm**; start is `node dist/server.js`. → get `https://…onrender.com`. On boot it connects to Atlas and **sets the Telegram webhook** automatically.
3. **Vercel** — import the repo twice (Root Dirs `apps/miniapp` + `apps/admin`) → set `VITE_API_URL = https://…onrender.com/api` → deploy.
4. **BotFather** — Menu Button → the miniapp Vercel URL. Also set `MINIAPP_URL` + `CORS_ORIGINS` (Render) to the Vercel URLs.
5. **Keep‑alive** cron on `…/api/health`.

**Render build gotchas (already handled in `render.yaml`):** the system dir is read‑only, so **don't `npm i -g`** — use Render's built‑in pnpm; and prefix install with `NODE_ENV=development` so dev‑deps (TypeScript) install for the build.

**CI/CD:** `.github/workflows/ci.yml` runs install → build shared → typecheck → build on every push. Vercel + Render **auto‑deploy** on push to `main`.

**Alternative (own server):** a VPS with **nginx** (serves both static frontends + reverse‑proxies `/api`) + **pm2/systemd** for the API. Same‑origin, no CORS needed. Needs a domain for HTTPS.

---

## 18. Project status
**Done**
- Monorepo + shared types; all apps typecheck clean; frontends build for production.
- API: auth (both), categories, products, stock, orders, TON verify, tickets, broadcast, seed.
- Mini app: Home/Catalog, Product, Cart, Checkout (TON QR + verify), Orders, Order detail (content reveal), Support, Settings. Telegram‑theme aware.
- Admin: login, dashboard, products (+stock), categories, orders, users (ban), tickets, broadcast.
- Bot: `/start`/`/help`/`/orders`, WebApp button, order/ticket DMs, broadcast, support relay.
- Verified end‑to‑end against MongoDB; running live via tunnel + testnet.

**Pending (external)**
- `TON_API_KEY` (testnet) → enables automatic payment verification.
- Permanent MongoDB (start the service or use Atlas).
- Stable public URL / real deployment.
- Real product & stock content (via admin).

---

## 19. Troubleshooting
- **MongoDB won't connect** → the service is stopped. Run `net start MongoDB` (Administrator), or use the temp `mongod`, or set an Atlas `MONGODB_URI`. Re‑seed after switching.
- **Env change didn't take effect** → `.env` is read at startup. Restart the affected app (API/bot) after editing.
- **"Blocked request. This host is not allowed"** (mini app via tunnel) → `server.allowedHosts: true` is set in `apps/miniapp/vite.config.ts`; restart the dev server if you changed it.
- **CORS errors in prod** → add the frontend origin(s) to `CORS_ORIGINS` (dev reflects any origin automatically).
- **Colors look wrong / invisible text** → screens must use theme tokens, not hardcoded colors (see section 13).
- **Tunnel URL stopped working** → quick tunnels are ephemeral; restart cloudflared, update `MINIAPP_URL`, restart the bot.
- **Payment not detected** → ensure `TON_API_KEY` is set + API restarted, the payment used the **exact comment**, and you're on the right network (`TON_API_BASE`).
