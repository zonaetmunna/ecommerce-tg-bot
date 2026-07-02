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

## Part 3 — Backend on Render *(next step, separate)*
The backend needs one small change first: **merge the bot into the API (webhook mode)** so it's a single free service. After that:
1. **MongoDB Atlas:** create a free M0 cluster → get the connection string → it becomes `MONGODB_URI`.
2. **Render:** New → **Web Service** → import the repo → Root Directory `apps/api` → add env vars (`MONGODB_URI`, `JWT_SECRET`, `BOT_TOKEN`, `TON_*`, etc.) → deploy → get `https://ecommerce-tg-bot-api.onrender.com`.
3. **Keep‑alive:** add a free cron at <https://cron-job.org> pinging `https://ecommerce-tg-bot-api.onrender.com/api/health` every ~10 min.
4. Set the bot **webhook** to the Render URL, and set `VITE_API_URL` on both Vercel projects to `https://ecommerce-tg-bot-api.onrender.com/api` → redeploy the frontends.

*(I'll prepare the webhook merge + exact Render settings when we get to this part.)*

---

## Notes
- **Secrets** live only in each host's env settings + local `.env` files. Never committed (`.gitignore` covers them).
- **Free tier sleeps:** the Render backend wakes on request (~30–60s) unless kept warm by the cron ping.
- **Monorepo:** each Vercel project's **Root Directory** must point at the app folder; the `vercel.json` there handles build + output.
