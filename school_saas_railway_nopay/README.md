# School Accounting SaaS (No Payment Gateway, Railway-ready)

Monolithic Express + EJS + Prisma app. Multi-tenant (via `?schoolId=`), seeded with **Safalta Shikshan Samiti** demo data.

## Quick Deploy (Railway)
1. Push this repo to GitHub.
2. Open Railway → New Project → Deploy from GitHub.
3. Add **Postgres** to the project (Railway → Add → PostgreSQL). Railway will create `DATABASE_URL`.
4. Set env vars:
   - `DATABASE_PROVIDER=postgresql`
   - (optional for local) `PORT=8080`
5. Deploy → Once running, open a shell (Railway) and run:
   ```bash
   npm run migrate
   npm run seed
   ```
6. Open the **Public URL** → `/?schoolId=safalta-0001`

### Local Dev (SQLite)
```bash
cp .env.example .env
# In .env set: DATABASE_PROVIDER="sqlite" and DATABASE_URL="file:./dev.db"
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
# http://localhost:8080/?schoolId=safalta-0001
```

## Admin Demo Credentials (for future auth screens)
- Email: `admin@safalta.org`
- Password: `Safalta@123`

> Note: This demo does not include auth screens; it focuses on management dashboard/pages.
