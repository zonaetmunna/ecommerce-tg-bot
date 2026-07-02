# Zonaet — Telegram Mini App E-commerce (MVP Spec)

> **Type:** Digital-goods shop (instant delivery, no shipping) · **Payments:** TON / crypto · **UI:** Telegram Mini App + Admin panel

This is the single source of truth for the MVP. Anything not listed here is **out of scope for v1** (see [Post-MVP](#post-mvp-backlog)).

---

## 1. System overview

Four apps + one shared package, in a pnpm monorepo:

| App | Stack | Who uses it |
|-----|-------|-------------|
| `apps/miniapp` | React 18 + Vite + `@telegram-apps/sdk-react` + shadcn/ui | **Customers** — browse & buy inside Telegram |
| `apps/admin`   | React 18 + Vite + shadcn/ui | **Shop owner/staff** — manage catalog & orders |
| `apps/api`     | Node + Express + MongoDB (Mongoose) | Backend for both frontends + the bot |
| `apps/bot`     | Node + grammY | Telegram bot — entry point, notifications, support relay |
| `packages/shared` | TypeScript + Zod | Shared types & validation schemas (one source of truth) |

```
Customer ──► Telegram Bot (/start) ──► "Open Shop" WebApp button ──► Mini App
                                                                        │
                                                                        ▼
Mini App / Admin ──────────────► REST API (Express) ──────────► MongoDB
                                        │
                                        ├─ verifies Telegram initData (customer auth)
                                        ├─ verifies TON payments
                                        └─ tells Bot to DM the customer (order updates)
```

---

## 2. The digital-goods model (important)

A **Product** is a catalog listing (title, price, description, images).
Its inventory is a pile of **StockItems** — each StockItem holds the *actual secret payload* delivered to one buyer (e.g. an account `login:password`, a license key, a file link, or a text blob).

- **Stock count** = number of `available` StockItems for that product.
- **Buying** reserves N StockItems → on payment they flip to `sold` and their payload is copied into the order as **delivered content**, revealed to the buyer.
- No two buyers ever get the same StockItem. Selling out is automatic when StockItems run out.

This is what makes it a *digital* shop: **delivery = revealing the StockItem payload after payment**, instantly, with zero shipping.

---

## 3. Payment flow (TON)

MVP keeps it verifiable but simple:

1. Customer checks out → API creates an **Order** with `status: pending_payment`, a **TON amount**, a **destination wallet address**, and a **unique payment comment/memo** (used to match the on-chain tx to this order).
2. Mini App shows a **Pay** button (TON Connect, already installed) or the address + amount + memo as a QR/copy for manual pay.
3. API verifies payment by matching an incoming TON transaction (correct amount + memo to our address). Verification path for MVP: **poll TON API / accept TON Connect signed tx result**, then mark `status: paid`.
4. On `paid` → StockItems are consumed, order becomes `delivered`, payload revealed in-app, and the **bot DMs the customer** their content + receipt.
5. If unpaid after `PAYMENT_EXPIRES_MIN` → order auto-cancels and reservations release.

> Price is stored in a base currency (USD) and converted to a TON amount at checkout using a configurable rate (`TON_USD_RATE`, fixed in MVP; live rate is Post-MVP).

---

## 4. Feature list — MVP scope

### 4.1 🤖 Bot (`apps/bot`)
- [ ] `/start` (with deep-link payload support, e.g. `?startapp=product_123`)
- [ ] Inline **"🛒 Open Shop"** button that launches the Mini App (WebApp button)
- [ ] `/help`, `/orders` (link into app), basic menu
- [ ] Sends DMs on order events: **paid**, **delivered** (with content), **cancelled**
- [ ] Relays new **support ticket** messages to an admin chat/group and back
- [ ] Broadcast receiver: sends admin broadcasts to all users

### 4.2 📱 Mini App — customer (`apps/miniapp`)
- [ ] **Auto-login** via Telegram `initData` (no password) → JWT from API
- [ ] **Home**: featured/new products, categories, search
- [ ] **Catalog**: category list → product grid, price + stock badge
- [ ] **Product detail**: images, description, price, stock, qty selector, "Add to cart" / "Buy now"
- [ ] **Cart** (client-side, Zustand): edit quantities, subtotal, checkout
- [ ] **Checkout**: creates order → shows TON amount + address + memo + **Pay (TON Connect)**
- [ ] **Order confirmation** + live status (pending → paid → delivered)
- [ ] **My Orders**: history + status; **delivered content revealed** here
- [ ] **Support / Tickets**: open ticket, message thread
- [ ] **Settings**: language, theme (follows Telegram), TON wallet connect
- [ ] Uses existing shadcn/ui + telegram-ui components; respects Telegram theme

### 4.3 🖥️ Admin panel (`apps/admin`)
- [ ] **Login** (email + password → JWT)
- [ ] **Dashboard**: totals (revenue, orders, users, low-stock alerts)
- [ ] **Categories**: CRUD
- [ ] **Products**: CRUD (title, price, category, images, description, active)
- [ ] **Stock**: add StockItems to a product (paste/bulk), see available/sold counts
- [ ] **Orders**: list + filter by status, view detail, manually mark paid / cancel / refund
- [ ] **Users**: list customers, ban/unban, see their orders
- [ ] **Tickets**: list + reply (relayed to customer via bot)
- [ ] **Broadcast**: compose message → send to all users via bot

### 4.4 ⚙️ Backend API (`apps/api`)
- [ ] **Auth**: `POST /auth/telegram` (verify initData HMAC → JWT), `POST /auth/admin/login` (email/pw → JWT)
- [ ] Middleware: `telegramAuth`, `adminAuth`, Zod validation, central error handler
- [ ] **Categories**: public read; admin CRUD
- [ ] **Products**: public read (list/detail/search); admin CRUD
- [ ] **Stock**: admin add/list StockItems; stock reservation logic
- [ ] **Orders**: create (customer), get mine, admin list/update
- [ ] **Payments**: create TON payment intent, verify tx, webhook/poll
- [ ] **Tickets**: customer create/reply/list; admin list/reply
- [ ] **Broadcast**: admin trigger → hands off to bot
- [ ] **Seed script**: demo admin, categories, products, stock

---

## 5. Data model (see `packages/shared`)

- **User** (customer): `telegramId`, `username`, `firstName`, `lastName`, `photoUrl`, `languageCode`, `isPremium`, `isBanned`, `createdAt`, `lastSeenAt`
- **AdminUser**: `email`, `passwordHash`, `name`, `role` (`superadmin` | `admin`)
- **Category**: `title`, `slug`, `description`, `image`, `sortOrder`, `isActive`
- **Product**: `title`, `slug`, `description`, `categoryId`, `price`, `currency`, `images[]`, `isActive`, `tags[]`
- **StockItem**: `productId`, `payload` (secret), `status` (`available` | `reserved` | `sold`), `orderId?`
- **Order**: `userId`, `items[{ productId, titleSnapshot, priceSnapshot, qty }]`, `subtotal`, `total`, `currency`, `status` (`pending_payment` | `paid` | `delivered` | `cancelled` | `refunded`), `payment { method, address, amountTon, comment, txHash?, paidAt? }`, `deliveredItems[]`, `expiresAt`, timestamps
- **Ticket**: `userId`, `subject`, `status` (`open` | `pending` | `closed`), `messages[{ sender, text, createdAt }]`

---

## 6. Build phases

| Phase | Goal | Deliverable |
|-------|------|-------------|
| **0. Foundation** | Monorepo + shared types + skeletons that install & run | ✅ this scaffold |
| **1. Backend core** | DB models, auth (both), products/categories, seed | API returns real catalog |
| **2. Mini app catalog** | Home → catalog → product → cart wired to API | Browse & add to cart |
| **3. Orders + TON pay** | Checkout, order, TON verify, delivery reveal | End-to-end purchase |
| **4. Bot** | /start → WebApp, order DMs, ticket relay | Bot usable |
| **5. Admin** | Login, products/stock/orders/users/tickets | Shop is operable |
| **6. Polish** | Broadcast, dashboard stats, edge cases, deploy | Shippable MVP |

---

## 7. Post-MVP backlog
Multi-currency & live TON rate · discounts/promo codes · reviews & ratings · wishlist · referral/affiliate · balance/wallet top-up · multi-language content · analytics · role-based admin permissions · automated refunds · anti-fraud · webhooks for other payment providers · Telegram Stars.

---

## 8. Env / secrets needed (from you, via BotFather etc.)
- `BOT_TOKEN` — from **@BotFather**
- Bot username + Mini App URL registered in BotFather (`/newapp` or Menu Button)
- `TON_WALLET_ADDRESS` — shop's receiving wallet
- `TON_API_KEY` — e.g. toncenter/tonapi (for verifying payments)
- `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`/`ADMIN_PASSWORD` (seed)
