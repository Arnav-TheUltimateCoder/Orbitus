
sql = """
-- ============================================================================
-- ORBITUS PHASE 1 EXPANSION: DATABASE & SECURITY FOUNDATION
-- Run this in your Supabase SQL Editor.
-- ============================================================================

-- 1. TENANT IDENTITY (School Code)
ALTER TABLE schools ADD COLUMN IF NOT EXISTS code TEXT UNIQUE;
-- Backfill codes for existing schools if needed (e.g. GVPS, MAD)
UPDATE schools SET code = upper(substring(slug from 1 for 4)) WHERE code IS NULL;

-- ============================================================================
-- 2. HR & PAYROLL MODULE
-- ============================================================================
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(school_id, name)
);

CREATE TABLE IF NOT EXISTS employee_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    department_id UUID REFERENCES departments(id),
    employee_code TEXT NOT NULL,
    designation TEXT NOT NULL,
    joining_date DATE NOT NULL,
    employment_status TEXT DEFAULT 'active' CHECK (employment_status IN ('active', 'on_leave', 'terminated', 'resigned')),
    basic_salary NUMERIC(10,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(school_id, employee_code),
    UNIQUE(school_id, user_id)
);

CREATE TABLE IF NOT EXISTS payroll_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE,
    month TEXT NOT NULL, -- e.g., "2026-09"
    basic_pay NUMERIC(10,2) NOT NULL,
    allowances NUMERIC(10,2) DEFAULT 0,
    deductions NUMERIC(10,2) DEFAULT 0,
    net_pay NUMERIC(10,2) NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(employee_id, month)
);

-- ============================================================================
-- 3. LIBRARY MANAGEMENT MODULE
-- ============================================================================
CREATE TABLE IF NOT EXISTS books (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    isbn TEXT,
    title TEXT NOT NULL,
    author TEXT,
    publisher TEXT,
    category TEXT,
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    location_rack TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS book_issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- Student or Staff
    issued_at TIMESTAMPTZ DEFAULT now(),
    due_date DATE NOT NULL,
    returned_at TIMESTAMPTZ,
    status TEXT DEFAULT 'issued' CHECK (status IN ('issued', 'returned', 'lost', 'overdue')),
    fine_amount NUMERIC(8,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 4. INVENTORY & ASSET MANAGEMENT
-- ============================================================================
CREATE TABLE IF NOT EXISTS vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    category TEXT NOT NULL, -- e.g. IT, Furniture, Transport
    name TEXT NOT NULL,
    asset_code TEXT NOT NULL,
    vendor_id UUID REFERENCES vendors(id),
    purchase_date DATE,
    purchase_cost NUMERIC(12,2),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'disposed', 'lost')),
    assigned_to UUID REFERENCES users(id), -- Nullable, if assigned to a specific person
    department_id UUID REFERENCES departments(id), -- Nullable, if assigned to a department
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(school_id, asset_code)
);

-- ============================================================================
-- 5. VISITOR & GATE MANAGEMENT
-- ============================================================================
CREATE TABLE IF NOT EXISTS visitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    purpose TEXT NOT NULL,
    host_user_id UUID REFERENCES users(id), -- Who are they meeting?
    check_in TIMESTAMPTZ DEFAULT now(),
    check_out TIMESTAMPTZ,
    gate_pass_no TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'denied')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 6. PTM (PARENT TEACHER MEETINGS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ptm_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    target_classes UUID[], -- Array of class IDs
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ptm_appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    ptm_event_id UUID NOT NULL REFERENCES ptm_events(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES users(id),
    parent_id UUID NOT NULL REFERENCES users(id),
    student_id UUID NOT NULL REFERENCES students(id),
    appointment_time TIME NOT NULL,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(ptm_event_id, teacher_id, appointment_time)
);

-- ============================================================================
-- 7. GRIEVANCE & COMPLAINTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    complaint_no TEXT NOT NULL,
    raised_by UUID NOT NULL REFERENCES users(id),
    category TEXT NOT NULL CHECK (category IN ('academic', 'transport', 'facilities', 'staff', 'other')),
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
    assigned_to UUID REFERENCES users(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(school_id, complaint_no)
);

-- ============================================================================
-- 8. SCHOOL WEBSITE CMS & PLATFORM
-- ============================================================================
CREATE TABLE IF NOT EXISTS school_website_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL UNIQUE REFERENCES schools(id) ON DELETE CASCADE,
    is_published BOOLEAN DEFAULT false,
    hero_title TEXT,
    hero_subtitle TEXT,
    about_text TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    social_links JSONB DEFAULT '{}',
    theme_colors JSONB DEFAULT '{"primary": "#059669", "secondary": "#10b981"}',
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL UNIQUE REFERENCES schools(id) ON DELETE CASCADE,
    plan_tier TEXT DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'enterprise')),
    valid_until TIMESTAMPTZ,
    max_students INT DEFAULT 500,
    features_enabled JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE ptm_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ptm_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptions ENABLE ROW LEVEL SECURITY;

-- Helper function: User's School ID (assumes verified session)
-- Using the same pattern as the original schema: 
-- school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid())

CREATE POLICY "tenant_isolation_departments" ON departments FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_employee_profiles" ON employee_profiles FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_payroll_records" ON payroll_records FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_books" ON books FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_book_issues" ON book_issues FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_vendors" ON vendors FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_assets" ON assets FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_visitors" ON visitors FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_ptm_events" ON ptm_events FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_ptm_appointments" ON ptm_appointments FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_complaints" ON complaints FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "tenant_isolation_school_website_settings" ON school_website_settings FOR ALL USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));

-- Platform subscriptions are strictly readable by the tenant, but editable only by superadmin (not implemented here to save space)
CREATE POLICY "tenant_isolation_platform_subscriptions" ON platform_subscriptions FOR SELECT USING (school_id IN (SELECT school_id FROM users WHERE auth_id = auth.uid()));

"""

with open("database/schema_expansion_phase1.sql", "w") as f:
    f.write(sql)
print("Schema file written successfully.")

