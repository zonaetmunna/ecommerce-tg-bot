# Zonaet — Free Deployment Guide

Target stack (all free, no card, no domain):
- **Frontends** (mini app + admin) → **Vercel**
- **Backend** (API + bot, merged) → **Render** free web service *(done in a later step)*
- **Database** → **MongoDB Atlas** free

This guide starts with **GitHub + the two frontends on Vercel**.

---

## Part 1 — Put the code on GitHub

The repo is already initialized locally (`main` branch, first commit done, secrets are git‑ignored).

### 1. Create an empty GitHub repo
1. Go to <https://github.com/new>
2. Repository name: **`ecommerce-tg-bot`** (or anything)
3. Visibility: Private or Public — your choice
4. **Do NOT** check "Add a README / .gitignore / license" (keep it empty)
5. Click **Create repository**

### 2. Connect and push
Copy the repo URL GitHub shows you, then run (in the project folder):
```bash
git remote add origin https://github.com/<your-username>/ecommerce-tg-bot.git
git push -u origin main
```
The first push opens a browser to sign in to GitHub (Git Credential Manager). After that, `git push` just works.

> ✅ CI runs automatically on every push (`.github/workflows/ci.yml`): install → build shared → typecheck → build.

---

## Part 2 — Deploy the frontends on Vercel

You deploy **two separate Vercel projects** from the **same** repo — one for the mini app, one for the admin.

### Mini app
1. Vercel dashboard → **Add New… → Project** → import the `ecommerce-tg-bot` repo
2. **Root Directory:** `apps/miniapp`  ← important (it's a monorepo)
3. Framework: **Vite** (auto‑detected). Build/output come from `apps/miniapp/vercel.json`.
4. **Environment Variables** (add now, value updated after the backend is live):
   - `VITE_API_URL` = `https://<your-render-api>.onrender.com/api` *(placeholder for now — set the real one once the backend is deployed, then redeploy)*
5. **Deploy** → you get `https://ecommerce-tg-bot.vercel.app` (or similar).

### Admin
1. **Add New… → Project** → import the **same** repo again
2. **Root Directory:** `apps/admin`
3. Framework: **Vite** (auto). Config from `apps/admin/vercel.json` (includes SPA routing).
4. **Environment Variables:**
   - `VITE_API_URL` = `https://<your-render-api>.onrender.com/api` *(placeholder for now)*
5. **Deploy** → you get `https://ecommerce-tg-bot-admin.vercel.app` (or similar).

> Both frontends will build fine now. They'll show live data **after** the backend is deployed and `VITE_API_URL` points to it (then hit **Redeploy** on Vercel).

### Register the mini app in Telegram
Once you have the mini app's Vercel URL:
- **@BotFather** → `/mybots` → your bot → **Bot Settings → Menu Button** → set URL to the mini app's Vercel URL.
- Also update `apps/bot/.env` → `MINIAPP_URL` to that URL (used by the "Open Shop" button).

---

## Part 3 — Backend on Render (API + bot, one free service)
The bot now runs **inside the API** (webhook in production, long-polling locally), so it's a **single service**. A `render.yaml` blueprint is included.

### 1. MongoDB Atlas
Free M0 cluster → **Database Access** (a user + password) → **Network Access → `0.0.0.0/0`** → copy the connection string → that's `MONGODB_URI` (append the db name `ecommerce-tg-bot`).

### 2. Deploy to Render (Blueprint — easiest)
1. Render → **New → Blueprint** → connect the `ecommerce-tg-bot` repo (it reads `render.yaml`)
2. Render creates the service **`ecommerce-tg-bot-api`** (rootDir `apps/api`, build `pnpm build`, start `pnpm start`)
3. Fill the env vars marked *"sync: false"*:
   - `MONGODB_URI` = your Atlas URI
   - `JWT_SECRET`, `BOT_TOKEN`, `TON_WALLET_ADDRESS`, `TON_API_KEY` = your values
   - `BOT_WEBHOOK_SECRET` = any random string
   - `MINIAPP_URL` = your mini app Vercel URL
   - `CORS_ORIGINS` = your Vercel URLs, comma-separated (e.g. `https://ecommerce-tg-bot.vercel.app,https://ecommerce-tg-bot-admin.vercel.app`)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD`
4. **Deploy** → you get `https://ecommerce-tg-bot-api.onrender.com`
5. On first boot the app auto-connects to Mongo and **sets the Telegram webhook** using Render's `RENDER_EXTERNAL_URL`.

> *(Manual alternative: New → Web Service → repo → Root Directory `apps/api` → Build `pnpm install && pnpm build` → Start `pnpm start` → add the same env vars.)*

### 3. Seed the cloud DB
Once Atlas is set, seed it (locally, with the Atlas URI in `apps/api/.env`): `pnpm seed`.

### 4. Keep it awake (free)
Add a free cron at <https://cron-job.org> pinging `https://ecommerce-tg-bot-api.onrender.com/api/health` every ~10 min so the free service doesn't sleep.

### 5. Wire the frontends
- On **both** Vercel projects set `VITE_API_URL` = `https://ecommerce-tg-bot-api.onrender.com/api` → **Redeploy**.
- **@BotFather** → Menu Button → set the mini app's Vercel URL.
- The shop now works end-to-end. 🎉

---

## Part 4 — Updating the app (CI/CD)
Everything auto-deploys on **`git push` to `main`** — no manual builds.

**Live URLs**
- Mini app → `https://ecommerce-tg-bot.vercel.app`
- Admin → `https://ecommerce-tg-bot-admin.vercel.app`
- API → `https://ecommerce-tg-bot-api-lmb8.onrender.com`

**How it's wired**
- **Backend (Render):** auto-deploys on push, limited by a `buildFilter` in `render.yaml` to `apps/api/**`, `packages/shared/**`, `render.yaml`, and the lockfiles.
- **Frontends (Vercel):** the GitHub Action `.github/workflows/deploy-frontends.yml` builds + deploys both apps, triggered only by `apps/miniapp/**`, `apps/admin/**`, `packages/shared/**`. It needs one repo secret: **`VERCEL_TOKEN`** (Vercel → Account Settings → Tokens → add under GitHub → Settings → Secrets → Actions).

**What each push redeploys**
| You change | Frontend (Vercel) | Backend (Render) |
|-----------|:-----------------:|:----------------:|
| `apps/miniapp` or `apps/admin` | ✅ | ❌ |
| `apps/api` | ❌ | ✅ |
| `packages/shared` | ✅ | ✅ |
| docs / README only | ❌ | ❌ |

```bash
git add -A && git commit -m "my change" && git push   # → only what changed deploys
```

**Manual redeploy (rarely needed):** Frontends → Actions tab → "Deploy frontends (Vercel)" → **Run workflow**. Backend → Render dashboard → **Manual Deploy**.

---

## Notes
- **Secrets** live only in each host's env settings + local `.env` files. Never committed (`.gitignore` covers them).
- **Free tier sleeps:** the Render backend wakes on request (~30–60s) unless kept warm by the cron ping.
- **Monorepo:** each Vercel project's **Root Directory** must point at the app folder; the `vercel.json` there handles build + output.
