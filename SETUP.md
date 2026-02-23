# MediQueue - Setup & Installation Guide

## ✅ What Has Been Created

### Project Configuration
- ✅ `package.json` - All dependencies configured
- ✅ TypeScript configuration
- ✅ Next.js configuration
- ✅ Tailwind CSS with custom theme
- ✅ Environment variables (`.env.local`)

### Database Files (in `/database`)
- ✅ `01_schema.sql` - Complete database schema
- ✅ `02_triggers.sql` - Auto-update triggers
- ✅ `03_rls_policies.sql` - Row Level Security
- ✅ `04_seed_data.sql` - Sample data & staff accounts

### Core Library
- ✅ TypeScript types (`/types`)
- ✅ Supabase client configuration
- ✅ Utility functions  
- ✅ SMS Service with Twilio

---

## 🚀 Setup Instructions

### Step 1: Install Dependencies

```bash
cd c:\Users\mukes\OneDrive\Desktop\Mediqueue
npm install
```

### Step 2: Setup Supabase Database

1. Go to your Supabase project: https://app.supabase.com/project/iktpddqmcoaesqsdisrd
2. Click **SQL Editor** in the left sidebar
3. Run the SQL files in order:
   - Copy and run `database/01_schema.sql`
   - Copy and run `database/02_triggers.sql`
   - Copy and run `database/03_rls_policies.sql`
   - Copy and run `database/04_seed_data.sql`

### Step 3: Test Default Login Credentials

After running seed data, you'll have these accounts:

**Super Admin:**
- Email: `admin@mediqueue.com`
- Password: `password123`

**OPD Staff:**
- Email: `opd@mediqueue.com`
- Password: `password123`

**X-Ray Staff:**
- Email: `xray@mediqueue.com`
- Password: `password123`

⚠️ **IMPORTANT**: Change these passwords before going to production!

---

## 📝 Next Steps  

I'm continuing to build:
1. ⏳ API Routes (Patient, Staff, Admin)
2. ⏳ Frontend Pages & Components
3. ⏳ Authentication system
4. ⏳ Real-time features

The project will be ready to test once I complete these components. Please run the SQL files in Supabase while I continue building!
