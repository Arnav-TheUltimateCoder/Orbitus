-- ========================================================================================
-- CAMPUS-OS SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql/new)
-- ========================================================================================

-- 1. BUS TELEMETRY TABLE (For Live Tracking)
CREATE TABLE IF NOT EXISTS bus_telemetry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bus_id TEXT NOT NULL UNIQUE,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    speed INT DEFAULT 0,
    heading INT DEFAULT 0,
    delay_minutes INT DEFAULT 0,
    is_offline BOOLEAN DEFAULT false,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Realtime for Bus Telemetry
ALTER PUBLICATION supabase_realtime ADD TABLE bus_telemetry;

-- Insert a default bus
INSERT INTO bus_telemetry (bus_id, lat, lng) 
VALUES ('BUS_01', 28.6139, 77.2090)
ON CONFLICT (bus_id) DO NOTHING;


-- 2. QUIZZES TABLE (For Teacher Studio AI Generation)
CREATE TABLE IF NOT EXISTS quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    questions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);


-- 3. FEES & INVOICES TABLE (For UPI Checkouts)
CREATE TABLE IF NOT EXISTS fee_ledgers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id TEXT NOT NULL,
    amount INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING',
    utr TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insert a mock fee
INSERT INTO fee_ledgers (student_id, amount, status)
VALUES ('STU_9B_042', 35500, 'PENDING');


-- 4. STORAGE BUCKETS (For PDF/Image Uploads in Teacher Studio)
-- Note: You can also create this manually via the Supabase Storage UI
INSERT INTO storage.buckets (id, name, public) 
VALUES ('curriculum_uploads', 'curriculum_uploads', true)
ON CONFLICT (id) DO NOTHING;
