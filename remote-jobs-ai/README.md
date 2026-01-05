# Remote Jobs + AI (Stylish Starter)

## Run locally
1. Copy `.env.example` to `.env.local` and fill values.
2. Install deps:
   ```bash
   npm i
   ```
3. Init DB:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Start:
   ```bash
   npm run dev
   ```

## Notes
- Ingest is protected by `x-ingest-token`.
- Admin APIs are protected by `x-admin-token`.
- Use Vercel Cron to call `/api/ingest` with the token header.
- Job submissions require Cloudflare Turnstile.
