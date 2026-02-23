-- MediQueue Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- DEPARTMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    description TEXT,
    avg_service_time_minutes INTEGER DEFAULT 15 
        CHECK (avg_service_time_minutes > 0 AND avg_service_time_minutes <= 120),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- COUNTERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS counters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    counter_number INTEGER NOT NULL CHECK (counter_number > 0),
    counter_code VARCHAR(5) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(department_id, counter_number),
    UNIQUE(department_id, counter_code)
);

-- =====================================================
-- QUEUES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS queues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    current_token_number INTEGER DEFAULT 0 CHECK (current_token_number >= 0),
    is_paused BOOLEAN DEFAULT false,
    pause_message TEXT,
    resume_time TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(department_id, date)
);

-- =====================================================
-- STAFF TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'operator' 
        CHECK (role IN ('super_admin', 'admin', 'operator', 'viewer')),
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TOKENS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    queue_id UUID NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
    counter_id UUID REFERENCES counters(id) ON DELETE SET NULL,
    token_number VARCHAR(20) NOT NULL UNIQUE,
    token_sequence INTEGER NOT NULL CHECK (token_sequence > 0),
    
    -- Patient Info
    patient_name VARCHAR(100) NOT NULL,
    patient_phone VARCHAR(15) NOT NULL,
    patient_age INTEGER CHECK (patient_age >= 0 AND patient_age <= 120),
    visit_reason TEXT,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'waiting' 
        CHECK (status IN ('waiting', 'called', 'serving', 'served', 'no_show', 'cancelled')),
    is_priority BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    called_at TIMESTAMP WITH TIME ZONE,
    serving_at TIMESTAMP WITH TIME ZONE,
    served_at TIMESTAMP WITH TIME ZONE,
    
    -- SMS tracking
    sms_sent BOOLEAN DEFAULT false,
    sms_reminder_sent BOOLEAN DEFAULT false,
    sms_turn_sent BOOLEAN DEFAULT false,
    
    -- Staff reference
    served_by_staff_id UUID REFERENCES staff(id) ON DELETE SET NULL,
    
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- SMS_LOGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS sms_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    token_id UUID REFERENCES tokens(id) ON DELETE SET NULL,
    phone VARCHAR(15) NOT NULL,
    message TEXT NOT NULL,
    sms_type VARCHAR(30) NOT NULL 
        CHECK (sms_type IN ('token_generated', 'reminder', 'your_turn', 'queue_paused', 'queue_resumed')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'sent', 'failed', 'delivered')),
    message_id VARCHAR(100),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- DAILY_STATISTICS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS daily_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_tokens INTEGER DEFAULT 0,
    total_served INTEGER DEFAULT 0,
    total_no_show INTEGER DEFAULT 0,
    avg_wait_time_minutes DECIMAL(10,2),
    peak_hour INTEGER CHECK (peak_hour >= 0 AND peak_hour <= 23),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(department_id, date)
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Token table indexes (most queried)
CREATE INDEX IF NOT EXISTS idx_tokens_queue_status ON tokens(queue_id, status);
CREATE INDEX IF NOT EXISTS idx_tokens_status_sequence ON tokens(status, token_sequence);
CREATE INDEX IF NOT EXISTS idx_tokens_phone ON tokens(patient_phone);
CREATE INDEX IF NOT EXISTS idx_tokens_created_at ON tokens(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tokens_token_number ON tokens(token_number);

-- Queue table indexes
CREATE INDEX IF NOT EXISTS idx_queues_dept_date ON queues(department_id, date);
CREATE INDEX IF NOT EXISTS idx_queues_date ON queues(date DESC);

-- Counter table indexes
CREATE INDEX IF NOT EXISTS idx_counters_dept ON counters(department_id);

-- Staff table indexes
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff(email);
CREATE INDEX IF NOT EXISTS idx_staff_dept ON staff(department_id);

-- SMS logs indexes  
CREATE INDEX IF NOT EXISTS idx_sms_logs_token ON sms_logs(token_id);
CREATE INDEX IF NOT EXISTS idx_sms_logs_created ON sms_logs(created_at DESC);

-- Statistics indexes
CREATE INDEX IF NOT EXISTS idx_daily_stats_dept_date ON daily_statistics(department_id, date);

-- Partial index for waiting tokens (frequent query)
CREATE INDEX IF NOT EXISTS idx_tokens_queue_waiting 
    ON tokens(queue_id, token_sequence) 
    WHERE status = 'waiting';
