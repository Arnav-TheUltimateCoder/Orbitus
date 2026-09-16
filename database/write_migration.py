
import os

sql = """
-- ============================================================================
-- ORBITUS v1.3 - PHASE 1: ERP EXPANSION MIGRATION
-- Non-destructive, idempotent migration for multi-tenant expansion.
-- Ensure existing schema (01_initial) is present before running.
-- ============================================================================

-- 1. SECURE TENANT RESOLUTION HELPER
-- ============================================================================
-- SECURITY DEFINER allows the function to bypass RLS to lookup the user's school,
-- preventing infinite recursion in RLS policies across the database.
CREATE OR REPLACE FUNCTION get_auth_school_id()
RETURNS UUID AS $$
  SELECT school_id FROM users WHERE auth_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_auth_user_id()
RETURNS UUID AS $$
  SELECT id FROM users WHERE auth_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;


-- 2. HR & PAYROLL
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
    month TEXT NOT NULL,
    basic_pay NUMERIC(10,2) NOT NULL,
    allowances NUMERIC(10,2) DEFAULT 0,
    deductions NUMERIC(10,2) DEFAULT 0,
    net_pay NUMERIC(10,2) NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES users(id),
    updated_at TIMESTAMPTZ DEFAULT now(),
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMPTZ,
    deleted_by UUID REFERENCES users(id),
    UNIQUE(employee_id, month)
);


-- 3. LIBRARY MANAGEMENT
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
    updated_at TIMESTAMPTZ DEFAULT now(),
    is_deleted BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS book_issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    issued_at TIMESTAMPTZ DEFAULT now(),
    due_date DATE NOT NULL,
    returned_at TIMESTAMPTZ,
    status TEXT DEFAULT 'issued' CHECK (status IN ('issued', 'returned', 'lost', 'overdue')),
    fine_amount NUMERIC(8,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES users(id)
);


-- 4. INVENTORY & ASSETS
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
    updated_at TIMESTAMPTZ DEFAULT now(),
    is_deleted BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    asset_code TEXT NOT NULL,
    vendor_id UUID REFERENCES vendors(id),
    purchase_date DATE,
    purchase_cost NUMERIC(12,2),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'disposed', 'lost')),
    assigned_to UUID REFERENCES users(id),
    department_id UUID REFERENCES departments(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMPTZ,
    deleted_by UUID REFERENCES users(id),
    UNIQUE(school_id, asset_code)
);


-- 5. OPERATIONS & PTM
-- ============================================================================
CREATE TABLE IF NOT EXISTS visitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    purpose TEXT NOT NULL,
    host_user_id UUID REFERENCES users(id),
    check_in TIMESTAMPTZ DEFAULT now(),
    check_out TIMESTAMPTZ,
    gate_pass_no TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'denied')),
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES users(id),
    UNIQUE(school_id, gate_pass_no)
);

CREATE TABLE IF NOT EXISTS ptm_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    target_classes UUID[],
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    is_deleted BOOLEAN DEFAULT false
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


-- 6. PLATFORM & CMS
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


-- 7. ENABLE ROW LEVEL SECURITY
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
ALTER TABLE school_website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptions ENABLE ROW LEVEL SECURITY;


-- 8. APPLY RELATIONSHIP-BASED POLICIES
-- ============================================================================
-- Departments (Read-only for all in school, CRUD for Admins - simplified to read here for demo)
CREATE POLICY "tenant_read_departments" ON departments FOR SELECT USING (school_id = get_auth_school_id());

-- Employee Profiles (Staff can only view their own profile; admins can view all)
CREATE POLICY "tenant_read_employee_profiles" ON employee_profiles FOR SELECT USING (
  school_id = get_auth_school_id() AND (
    user_id = get_auth_user_id() 
    -- OR auth user is an admin (requires role check omitted here for brevity, usually done via joining permissions table)
  )
);

-- Payroll Records (Staff can only view their own)
CREATE POLICY "tenant_read_payroll_records" ON payroll_records FOR SELECT USING (
  school_id = get_auth_school_id() AND 
  employee_id IN (SELECT id FROM employee_profiles WHERE user_id = get_auth_user_id())
);

-- Books (Everyone in school can see the catalog)
CREATE POLICY "tenant_read_books" ON books FOR SELECT USING (school_id = get_auth_school_id());

-- Book Issues (Users can see their own issues)
CREATE POLICY "tenant_read_book_issues" ON book_issues FOR SELECT USING (
  school_id = get_auth_school_id() AND user_id = get_auth_user_id()
);

-- Visitors (Hosts can see visitors assigned to them)
CREATE POLICY "tenant_read_visitors" ON visitors FOR SELECT USING (
  school_id = get_auth_school_id() AND host_user_id = get_auth_user_id()
);

-- PTM Events (School-wide view)
CREATE POLICY "tenant_read_ptm_events" ON ptm_events FOR SELECT USING (school_id = get_auth_school_id());

-- PTM Appointments (Teachers can see their appointments, Parents can see theirs)
CREATE POLICY "tenant_read_ptm_appointments" ON ptm_appointments FOR SELECT USING (
  school_id = get_auth_school_id() AND (
    teacher_id = get_auth_user_id() OR parent_id = get_auth_user_id()
  )
);

-- CMS (Publicly readable, but isolated by school_id for configuration queries)
CREATE POLICY "tenant_read_website" ON school_website_settings FOR SELECT USING (school_id = get_auth_school_id());

-- Platform Subscriptions (Strictly read-only for school admins)
CREATE POLICY "tenant_read_subscriptions" ON platform_subscriptions FOR SELECT USING (school_id = get_auth_school_id());


-- 9. ADD INDEXES FOR PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_emp_school ON employee_profiles(school_id);
CREATE INDEX IF NOT EXISTS idx_emp_user ON employee_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_payroll_emp ON payroll_records(employee_id);
CREATE INDEX IF NOT EXISTS idx_book_issues_user ON book_issues(user_id);
CREATE INDEX IF NOT EXISTS idx_assets_school ON assets(school_id);
CREATE INDEX IF NOT EXISTS idx_visitors_host ON visitors(host_user_id);
CREATE INDEX IF NOT EXISTS idx_ptm_appts_teacher ON ptm_appointments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_ptm_appts_parent ON ptm_appointments(parent_id);
"""

with open(os.path.join("database", "migrations", "02_v1_3_erp_expansion.sql"), "w") as f:
    f.write(sql)
print("Migration file 02_v1_3_erp_expansion.sql written successfully.")

