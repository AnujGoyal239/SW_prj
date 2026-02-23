-- Seed Data for MediQueue
-- Initial departments, counters, and admin staff

-- =====================================================
-- SAMPLE DEPARTMENTS
-- =====================================================
INSERT INTO departments (name, code, description, avg_service_time_minutes, is_active)
VALUES 
    ('General OPD', 'OPD', '

 General Outpatient Department', 15, true),
    ('X-Ray', 'XRAY', 'X-Ray and Radiolog Department', 10, true),
    ('Lab Tests', 'LAB', 'Pathology and Laboratory', 8, true),
    ('Pharmacy', 'PHAR', 'Medicine Dispensary', 5, true),
    ('Emergency', 'EMER', 'Emergency Department', 20, true)
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- SAMPLE COUNTERS
-- =====================================================
INSERT INTO counters (department_id, counter_number, counter_code, is_active)
SELECT 
    d.id,
    1,
    'A',
    true
FROM departments d
WHERE d.code = 'OPD'
ON CONFLICT DO NOTHING;

INSERT INTO counters (department_id, counter_number, counter_code, is_active)
SELECT 
    d.id,
    2,
    'B',
    true
FROM departments d
WHERE d.code = 'OPD'
ON CONFLICT DO NOTHING;

INSERT INTO counters (department_id, counter_number, counter_code, is_active)
SELECT 
    d.id,
    1,
    'A',
    true
FROM departments d
WHERE d.code = 'XRAY'
ON CONFLICT DO NOTHING;

INSERT INTO counters (department_id, counter_number, counter_code, is_active)
SELECT 
    d.id,
    1,
    'A',
    true
FROM departments d
WHERE d.code = 'LAB'
ON CONFLICT DO NOTHING;

INSERT INTO counters (department_id, counter_number, counter_code, is_active)
SELECT 
    d.id,
    1,
    'A',
    true
FROM departments d
WHERE d.code = 'PHAR'
ON CONFLICT DO NOTHING;

INSERT INTO counters (department_id, counter_number, counter_code, is_active)
SELECT 
    d.id,
    1,
    'A',
    true
FROM departments d
WHERE d.code = 'EMER'
ON CONFLICT DO NOTHING;

-- =====================================================
-- SAMPLE STAFF ACCOUNTS
-- Password for all: "password123" (hashed with bcrypt)
-- =====================================================

-- Super Admin
INSERT INTO staff (name, email, password_hash, role, is_active)
VALUES 
    ('Super Admin', 'admin@mediqueue.com', '$2a$10$rKZC8xhZ5qH.JL.Bo9Y9COz/U.L3EHxqpZJL5J1PnQ8gVZPz6RCJS', 'super_admin', true)
ON CONFLICT (email) DO NOTHING;

-- OPD Operator
INSERT INTO staff (name, email, password_hash, role, department_id, is_active)
SELECT 
    'OPD Staff',
    'opd@mediqueue.com',
    '$2a$10$rKZC8xhZ5qH.JL.Bo9Y9COz/U.L3EHxqpZJL5J1PnQ8gVZPz6RCJS',
    'operator',
    d.id,
    true
FROM departments d
WHERE d.code = 'OPD'
ON CONFLICT (email) DO NOTHING;

-- X-Ray Operator
INSERT INTO staff (name, email, password_hash, role, department_id, is_active)
SELECT 
    'X-Ray Staff',
    'xray@mediqueue.com',
    '$2a$10$rKZC8xhZ5qH.JL.Bo9Y9COz/U.L3EHxqpZJL5J1PnQ8gVZPz6RCJS',
    'operator',
    d.id,
    true
FROM departments d
WHERE d.code = 'XRAY'
ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- NOTES
-- =====================================================
-- Default login credentials:
-- Super Admin: admin@mediqueue.com / password123
-- OPD Staff: opd@mediqueue.com / password123
-- X-Ray Staff: xray@mediqueue.com / password123
--
-- IMPORTANT: Change these passwords in production!
