# TikBoost Backend

Node.js + Express + MongoDB (ES Modules). Standalone backend for the TikTok follow-exchange app.

## Setup

```bash
cd server
cp .env.example .env   # fill in values
npm install
npm run dev            # nodemon on PORT (default 5000)
```

Required env:

- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — long random string
- `CLIENT_ORIGIN` — frontend origin (e.g. `http://localhost:5173` or your Lovable preview URL)
- `PAYSTACK_SECRET_KEY` / `PAYSTACK_PUBLIC_KEY` — from Paystack dashboard
- `PRICE_PER_COIN_NGN` — default 10
- `SIGNUP_BONUS_COINS` — default 10

## API

Base: `/api`

- `POST /auth/register` `{ email, username, password }` → `{ token, user }` (auto-grants signup bonus coins)
- `POST /auth/login` `{ email, password }`
- `GET  /auth/me`
- `GET  /users/balance`
- `GET  /users/stats`
- `PATCH /users/profile`
- `POST /campaigns` `{ tiktokUrl, coins }` → deducts coins, creates campaign
- `GET  /campaigns/mine`
- `POST /campaigns/:id/cancel` → refunds remaining coins
- `GET  /tasks/next` → next valid TikTok to follow (atomic, no repeats, no self)
- `POST /tasks/:campaignId/complete` → mark followed
- `POST /payments/init` `{ coins }` → returns Paystack `authorizationUrl`
- `GET  /payments/verify/:reference` → server-side verify + credit (idempotent)
- `POST /payments/webhook` → Paystack webhook (signature-verified, idempotent)
- `GET  /payments/transactions`

All `/users`, `/campaigns`, `/tasks`, `/payments/(init|verify|transactions)` require `Authorization: Bearer <jwt>`.

## Task algorithm

`taskMatcherService.getNextTaskForUser(userId)`:

1. Pick oldest active campaign with `remaining > 0`, not owned by viewer, not in viewer's `Impression` history.
2. Atomic `findOneAndUpdate({ _id, status:'active', remaining: { $gt: 0 } }, { $inc: { remaining: -1 } })` — guards against over-serving under concurrency.
3. Auto-set `status: 'expired'` when `remaining` hits 0.
4. Insert `Impression` (unique index on `campaignId+viewerUserId` prevents duplicates).
5. On unique-key collision (race), refund the decrement and retry.

## Deploy

- Render / Railway / Fly / VPS — set env vars and run `npm start`.
- After deploy, set Paystack webhook URL to `https://YOUR_DOMAIN/api/payments/webhook`.
- Update frontend `VITE_API_URL` to your deployed backend URL.

## Notes

- Pure JavaScript, ES Modules, no TypeScript, no CommonJS.
- `config/db.js` is the only place that touches MongoDB connection — drop in your own `MONGO_URI`.
