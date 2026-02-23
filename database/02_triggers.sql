-- Database Triggers for Auto-Update and Business Logic

-- =====================================================
-- AUTO-UPDATE TIMESTAMP TRIGGER
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables
CREATE TRIGGER update_departments_updated_at 
    BEFORE UPDATE ON departments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_counters_updated_at 
    BEFORE UPDATE ON counters 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_queues_updated_at 
    BEFORE UPDATE ON queues 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_updated_at 
    BEFORE UPDATE ON staff 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tokens_updated_at 
    BEFORE UPDATE ON tokens 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_statistics_updated_at 
    BEFORE UPDATE ON daily_statistics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TOKEN STATUS TIMESTAMP TRIGGERS
-- =====================================================

-- Auto-set serving_at timestamp
CREATE OR REPLACE FUNCTION update_serving_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'serving' AND (OLD.status IS NULL OR OLD.status != 'serving') THEN
        NEW.serving_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_serving_timestamp 
    BEFORE UPDATE ON tokens 
    FOR EACH ROW EXECUTE FUNCTION update_serving_timestamp();

-- Auto-set called_at timestamp
CREATE OR REPLACE FUNCTION update_called_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'called' AND (OLD.status IS NULL OR OLD.status != 'called') THEN
        NEW.called_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_called_timestamp 
    BEFORE UPDATE ON tokens 
    FOR EACH ROW EXECUTE FUNCTION update_called_timestamp();

-- Auto-set served_at timestamp
CREATE OR REPLACE FUNCTION update_served_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'served' AND (OLD.status IS NULL OR OLD.status != 'served') THEN
        NEW.served_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_served_timestamp 
    BEFORE UPDATE ON tokens 
    FOR EACH ROW EXECUTE FUNCTION update_served_timestamp();
