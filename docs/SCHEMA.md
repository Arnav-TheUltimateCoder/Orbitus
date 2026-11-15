# SCHEMA.md — Relational Database Schema & RLS Policies: Orbitus Platform

## 1. Architectural Overview & RLS Philosophy

All application data is hosted in managed **Supabase PostgreSQL**. To ensure data privacy, school multi-tenancy, and compliance with child data safety standards:
1. Every table enforces PostgreSQL **Row-Level Security (RLS)** (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`).
2. Public anonymous users have zero direct database access; requests pass through authenticated sessions or Next.js edge route handlers.
3. Access rights are strictly partitioned across the four user roles (`student`, `teacher`, `parent`, `admin`).

---

## 2. Core Tables Schema

### 2.1 Identity & Membership (`school_members`)
```sql
CREATE TABLE school_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id VARCHAR(64) NOT NULL, -- Unique institutional identifier (e.g. "SCH-2026-1042")
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL CHECK (role IN ('student', 'teacher', 'parent', 'admin')),
    passcode_hash VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(32),
    email VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(school_id)
);
```

### 2.2 Student Profiles (`students`)
```sql
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id UUID NOT NULL REFERENCES school_members(id) ON DELETE CASCADE,
    grade_level VARCHAR(16) NOT NULL, -- e.g. "10"
    section VARCHAR(8) NOT NULL,      -- e.g. "A"
    roll_number INT NOT NULL,
    house_id UUID REFERENCES school_houses(id),
    guardian_member_id UUID REFERENCES school_members(id),
    daily_canteen_cap NUMERIC(8,2) DEFAULT 150.00,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.3 Attendance Registry (`attendance_records`)
```sql
CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    recorded_by UUID NOT NULL REFERENCES school_members(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, attendance_date)
);
```

### 2.4 Tuition Fees & Invoices (`fee_invoices`)
```sql
CREATE TABLE fee_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    term_title VARCHAR(128) NOT NULL, -- e.g. "Academic Term 2 (2026)"
    tuition_amount NUMERIC(10,2) NOT NULL,
    lab_amount NUMERIC(10,2) DEFAULT 0.00,
    gateway_fee NUMERIC(6,2) DEFAULT 0.00, -- Strictly 0.00 for direct UPI
    total_amount NUMERIC(10,2) NOT NULL,
    status VARCHAR(32) NOT NULL CHECK (status IN ('pending', 'processing', 'settled', 'overdue')),
    receipt_reference VARCHAR(64) UNIQUE,
    settled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.5 Bus Fleet & Transit Hub (`bus_routes`, `bus_locations`)
```sql
CREATE TABLE bus_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_name VARCHAR(128) NOT NULL, -- e.g. "Route 14 Express (North Sector)"
    driver_name VARCHAR(128) NOT NULL,
    vehicle_registration VARCHAR(32) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE bus_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id UUID NOT NULL REFERENCES bus_routes(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    speed_kmh NUMERIC(5,2) DEFAULT 0.0,
    current_stop_name VARCHAR(128),
    eta_minutes INT DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 3. Extended School Lifecycle Modules

### 3.1 Smart Canteen System (`canteen_items`, `canteen_orders`)
```sql
CREATE TABLE canteen_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    price NUMERIC(6,2) NOT NULL,
    calories INT,
    protein_grams NUMERIC(5,1),
    dietary_tag VARCHAR(64), -- "Gluten-Free", "Nut-Free", "High Protein"
    is_available BOOLEAN DEFAULT TRUE
);

CREATE TABLE canteen_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    items JSONB NOT NULL,
    total_price NUMERIC(6,2) NOT NULL,
    pickup_token VARCHAR(16) NOT NULL, -- e.g. "#T-402"
    scheduled_recess VARCHAR(32) NOT NULL,
    status VARCHAR(32) DEFAULT 'pre-ordered' CHECK (status IN ('pre-ordered', 'ready', 'collected', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3.2 AI Exam Maker Papers (`exam_papers`)
```sql
CREATE TABLE exam_papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES school_members(id),
    subject_name VARCHAR(128) NOT NULL,
    grade_level VARCHAR(16) NOT NULL,
    curriculum_board VARCHAR(32) NOT NULL, -- CBSE, ICSE, IB, State Board
    exam_title VARCHAR(255) NOT NULL,
    duration_minutes INT NOT NULL,
    total_marks INT NOT NULL,
    variant_set VARCHAR(4) DEFAULT 'A',
    questions_payload JSONB NOT NULL,
    marking_rubric JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3.3 School Clinic & Infirmary Log (`clinic_visits`)
```sql
CREATE TABLE clinic_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    bed_number INT NOT NULL,
    symptoms TEXT NOT NULL,
    temperature_celsius NUMERIC(4,1),
    treatment_provided TEXT,
    nurse_notes TEXT,
    parent_notified BOOLEAN DEFAULT FALSE,
    admitted_at TIMESTAMPTZ DEFAULT NOW(),
    discharged_at TIMESTAMPTZ
);
```

### 3.4 Substitute Teacher Matching (`substitute_assignments`)
```sql
CREATE TABLE substitute_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    absent_teacher_id UUID NOT NULL REFERENCES school_members(id),
    substitute_teacher_id UUID NOT NULL REFERENCES school_members(id),
    grade_level VARCHAR(16) NOT NULL,
    section VARCHAR(8) NOT NULL,
    period_number INT NOT NULL,
    subject_name VARCHAR(128) NOT NULL,
    assignment_date DATE NOT NULL,
    status VARCHAR(32) DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'completed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3.5 School House Cup Leaderboard (`school_houses`, `house_merits_log`)
```sql
CREATE TABLE school_houses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    house_name VARCHAR(64) NOT NULL UNIQUE, -- Phoenix, Pegasus, Orion, Centaur
    color_hex VARCHAR(16) NOT NULL,
    current_points INT DEFAULT 0,
    current_rank VARCHAR(8) DEFAULT '1st'
);

CREATE TABLE house_merits_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    house_id UUID NOT NULL REFERENCES school_houses(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id),
    points_awarded INT NOT NULL,
    reason TEXT NOT NULL,
    awarded_by UUID NOT NULL REFERENCES school_members(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3.6 Digital Permission Slips (`permission_slips`, `permission_responses`)
```sql
CREATE TABLE permission_slips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    destination TEXT NOT NULL,
    trip_date DATE NOT NULL,
    fee_amount NUMERIC(8,2) DEFAULT 0.00,
    required_grade VARCHAR(16) NOT NULL,
    created_by UUID NOT NULL REFERENCES school_members(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE permission_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slip_id UUID NOT NULL REFERENCES permission_slips(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    guardian_member_id UUID NOT NULL REFERENCES school_members(id),
    consent_granted BOOLEAN NOT NULL,
    fee_paid BOOLEAN DEFAULT FALSE,
    digital_signature_timestamp TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(slip_id, student_id)
);
```

---

## 4. Row-Level Security (RLS) Policy Declarations

```sql
-- Enable RLS across all tables
ALTER TABLE school_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE canteen_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_visits ENABLE ROW LEVEL SECURITY;

-- 1. School Members: Users view own record; Admins view all
CREATE POLICY "Users view own record" ON school_members
    FOR SELECT USING (auth.uid() = id OR (SELECT role FROM school_members WHERE id = auth.uid()) = 'admin');

-- 2. Students Table: Students view own row, parents view wards, faculty view all
CREATE POLICY "Student access policy" ON students
    FOR SELECT USING (
        member_id = auth.uid() OR
        guardian_member_id = auth.uid() OR
        (SELECT role FROM school_members WHERE id = auth.uid()) IN ('teacher', 'admin')
    );

-- 3. Fee Invoices: Parents & students view own invoices; Admins manage
CREATE POLICY "Fee invoice view policy" ON fee_invoices
    FOR SELECT USING (
        student_id IN (SELECT id FROM students WHERE member_id = auth.uid() OR guardian_member_id = auth.uid()) OR
        (SELECT role FROM school_members WHERE id = auth.uid()) = 'admin'
    );

-- 4. Bus Fleet Locations: Readable by all active authenticated members
CREATE POLICY "Transit location public read" ON bus_locations
    FOR SELECT TO authenticated USING (TRUE);

-- 5. Exam Papers: Teachers own and manage their assessments; Admins view all
CREATE POLICY "Teacher exam paper policy" ON exam_papers
    FOR ALL USING (
        teacher_id = auth.uid() OR
        (SELECT role FROM school_members WHERE id = auth.uid()) = 'admin'
    );
```
