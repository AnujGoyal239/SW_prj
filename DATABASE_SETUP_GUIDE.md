# MediQueue Database Setup Guide

## ⚠️ Current Issue
Your database credentials in `.env` are invalid. The error "Tenant or user not found" indicates that either:
1. The Supabase project doesn't exist
2. The credentials are incorrect
3. The database has been deleted

## 🔧 Solution: Set Up a New Supabase Database

### Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create a free account
3. Click "New Project"
4. Fill in the details:
   - **Name**: MediQueue
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose closest to you (e.g., ap-south-1 for India)
5. Click "Create new project" and wait 2-3 minutes

### Step 2: Get Your Database Credentials
1. In your Supabase project dashboard, go to **Settings** → **Database**
2. Scroll down to **Connection string** section
3. Copy the following:
   - **Connection pooling** (Transaction mode) - for DATABASE_URL
   - **Direct connection** (Session mode) - for DIRECT_URL

### Step 3: Update Your .env File
Replace the DATABASE_URL and DIRECT_URL in your `.env` file:

```env
# Replace [YOUR-PASSWORD] with your actual database password
DATABASE_URL="postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-x-xx-xxxx-x.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-x-xx-xxxx-x.pooler.supabase.com:5432/postgres"
```

### Step 4: Get Supabase API Keys
1. In Supabase dashboard, go to **Settings** → **API**
2. Copy the following:
   - **Project URL** - for NEXT_PUBLIC_SUPABASE_URL
   - **anon public** key - for NEXT_PUBLIC_SUPABASE_ANON_KEY
   - **service_role** key - for SUPABASE_SERVICE_ROLE_KEY

Update these in your `.env` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### Step 5: Push Database Schema
Run these commands in order:

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database (creates all tables)
npm run db:push

# Seed database with initial data
npm run db:seed
```

### Step 6: Verify Setup
After seeding, you should see:
- ✅ 5 departments created (General OPD, X-Ray, Lab Tests, Pharmacy, Emergency)
- ✅ 6 counters created
- ✅ 3 staff accounts created

Default login credentials:
- **Super Admin**: admin@mediqueue.com / password123
- **OPD Staff**: opd@mediqueue.com / password123
- **X-Ray Staff**: xray@mediqueue.com / password123

⚠️ **IMPORTANT**: Change these passwords in production!

### Step 7: Restart Development Server
```bash
# Stop the current server (Ctrl+C)
# Start it again
npm run dev
```

## 🎉 Success!
Your application should now:
- Show departments in the dropdown
- Allow token generation
- Staff can login
- Admin dashboard works

## 🆘 Still Having Issues?

### Issue: "relation does not exist"
**Solution**: Run `npm run db:push` again

### Issue: "No departments showing"
**Solution**: Run `npm run db:seed` to add initial data

### Issue: "Authentication failed"
**Solution**: Double-check your database password in the connection strings

### Issue: "Connection timeout"
**Solution**: Check if your IP is allowed in Supabase (Settings → Database → Connection pooling → Add your IP)

## 📞 Need Help?
If you're still stuck, check:
1. Supabase project is active (not paused)
2. Database password is correct
3. Connection strings are properly formatted
4. No extra spaces in .env file
