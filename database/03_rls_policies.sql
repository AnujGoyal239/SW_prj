-- Row Level Security (RLS) Policies

-- =====================================================
-- ENABLE RLS ON ALL TABLES
-- =====================================================
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE sms_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_statistics ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- PUBLIC ACCESS POLICIES (for patient portal)
-- =====================================================

-- Departments: Public can read active departments
CREATE POLICY "Public can view active departments" ON departments
    FOR SELECT
    USING (is_active = true);

-- Tokens: Public can create tokens
CREATE POLICY "Public can create tokens" ON tokens
    FOR INSERT
    WITH CHECK (true);

-- Tokens: Public can view their own tokens (by phone number)
CREATE POLICY "Public can view own tokens" ON tokens
    FOR SELECT
    USING (true);  -- We'll filter by phone in application logic

-- =====================================================
-- STAFF ACCESS POLICIES
-- =====================================================

-- Staff can read all from their department
CREATE POLICY "Staff can view department data" ON tokens
    FOR SELECT
    TO authenticated
    USING (true);

--  Staff can update tokens
CREATE POLICY "Staff can update tokens" ON tokens
    FOR UPDATE
    TO authenticated
    USING (true);

-- Staff can view queues
CREATE POLICY "Staff can view queues" ON queues
    FOR SELECT
    TO authenticated
    USING (true);

-- Staff can update queues (pause/resume)
CREATE POLICY "Staff can update queues" ON queues
    FOR UPDATE
    TO authenticated
    USING (true);

-- =====================================================
-- ADMIN ACCESS POLICIES
-- =====================================================

-- Admins have full access - handled via service role key in backend

-- Note: For production, implement more granular RLS based on staff roles
-- This is a simplified version for the MVP
