# MediQueue - Prisma Setup Guide

## ✅ What Changed

The project has been **refactored to use Prisma ORM** instead of direct Supabase client calls. This gives you:

- ✅ **Type-safe database queries**
- ✅ **Auto-completion in your IDE**
- ✅ **Better error handling**
- ✅ **Easier schema management**
- ✅ **Built-in migrations**

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Get Your Database Password

You need your Supabase database password. To find it:

1. Go to https://app.supabase.com/project/iktpddqmcoaesqsdisrd
2. Click **"Settings"** in the left sidebar
3. Click **"Database"**
4. Look for **"Connection String"** section
5. Copy the**"Connection pooling"** string OR note your database password

### Step 2: Update DATABASE_URL

Open `.env.local` and replace `[YOUR-DB-PASSWORD]` with your actual password:

```env
DATABASE_URL="postgresql://postgres.iktpddqmcoaesqsdisrd:YOUR_PASSWORD_HERE@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
```

**Example:**
```env
DATABASE_URL="postgresql://postgres.iktpddqmcoaesqsdisrd:MyP@ssw0rd123@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
```

### Step 3: Push Schema & Seed Data

Run these commands:

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (creates tables)
npx prisma db push

# Seed initial data (departments, counters, staff)
npm run db:seed
```

**That's it!** Your database is now ready with Prisma.

---

## 🎯 What the Seed Creates

The seed script creates:

✅ **5 Departments**: OPD, X-Ray, Lab, Pharmacy, Emergency  
✅ **6 Counters**: 2 for OPD, 1 each for others  
✅ **3 Staff Accounts**:
   - **Super Admin**: `admin@mediqueue.com` / `password123`
   - **OPD Staff**: `opd@mediqueue.com` / `password123`
   - **X-Ray Staff**: `xray@mediqueue.com` / `password123`

---

## 🧪 Test the Application

```bash
npm run dev
```

Then visit:
- **Patient Portal**: http://localhost:3000
- **Staff Login**: http://localhost:3000/staff/login

---

## 🛠️ Useful Commands

```bash
# View database in browser
npx prisma studio

# Generate Prisma Client (after schema changes)
npx prisma generate

# Push schema changes to database
npx prisma db push

# Re-seed the database
npm run db:seed

# Format Prisma schema
npx prisma format
```

---

## 📁 Prisma Files

```
Mediqueue/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data script
├── lib/
│   └── prisma.ts        # Prisma client singleton
```

---

## 🔧 Troubleshooting

### Error: "Can't reach database server"
- Check your `DATABASE_URL` has the correct password
- Make sure you're using the **Connection pooling** URL (port 6543)

### Error: "Environment variable not found: DATABASE_URL"
- Make sure `.env.local` file has `DATABASE_URL` set
- Restart the dev server after adding it

### Tables Already Exist
- Run `npx prisma db push --force-reset` (⚠️ This deletes all data!)
- OR manually delete tables in Supabase SQL Editor

---

## 🎉 Benefits of Prisma

###Before (Supabase Client):
```typescript
const { data, error } = await supabase
  .from('tokens')
  .select('*')
  .eq('id', tokenId);
```

### After (Prisma):
```typescript
const token = await prisma.token.findUnique({
  where: { id: tokenId },
  include: { queue: true, counter: true }
});
// ✅ Full TypeScript autocomplete
// ✅ Type-safe relations
// ✅ Better error handling
```

---

## 📞 Need Help?

If you encounter issues:
1. Check the DATABASE_URL format
2. Ensure Supabase project is accessible
3. Try `npx prisma db push --force-reset` (⚠️ destroys data)

---

**Ready to proceed?** Run the 3 commands in Step 3 and you're done! 🚀
