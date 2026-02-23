# 🚀 Quick Start - Prisma Version

## You Need to Do These 3 Things:

### 1. Get Your Database Password

Go to: https://app.supabase.com/project/iktpddqmcoaesqsdisrd/settings/database

Find your database password or connection string.

### 2. Update .env.local

Replace `[YOUR-DB-PASSWORD]` in `.env.local` with your actual password:

```env
DATABASE_URL="postgresql://postgres.iktpddqmcoaesqsdisrd:YOUR_PASSWORD@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
```

### 3. Run These Commands

```bash
# 1. Generate Prisma Client (creates TypeScript types)
npx prisma generate

# 2. Push schema to database (creates all tables)
npx prisma db push

# 3. Seed data (creates departments, counters, staff accounts)
npm run db:seed
```

## ✅ Done!

Now test:
- **Patient Portal**: http://localhost:3000
- **Staff Login**: http://localhost:3000/staff/login
  - Email: `opd@mediqueue.com`
  - Password: `password123`

---

## Troubleshooting

**If commands fail:**
1. Make sure `DATABASE_URL` has your correct password
2. Restart dev server: Stop with Ctrl+C, then `npm run dev`

**See full guide:** `PRISMA_SETUP.md`
